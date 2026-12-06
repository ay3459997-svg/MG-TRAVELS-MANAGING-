import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { Booking, BusinessSettings, Driver, Transaction, Vehicle } from '../types';

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, (firebaseConfig as any).firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connectivity test per error-handling-and-sdk.md
export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

// Defensive payload sanitizers synchronized with firebase-blueprint.json bounds
const ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
const sanitizeId = (raw: string, fallbackPrefix: string): string => {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 64);
  return cleaned && ID_REGEX.test(cleaned) ? cleaned : `${fallbackPrefix}-${Date.now()}`;
};
const clip = (val: string | undefined, max: number): string => (val || '').slice(0, max);
const safeAssetUrl = (val: string | undefined, max = 500): string => {
  if (!val || val.startsWith('data:')) return '';
  return val.slice(0, max);
};

export async function ensureUserWorkspace(uid: string): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  const userPath = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        email: clip(auth.currentUser.email || '', 200),
        displayName: clip(auth.currentUser.displayName || '', 120),
        seeded: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export interface LoadedFirestoreWorkspace {
  bookings: Booking[];
  vehicles: Vehicle[];
  drivers: Driver[];
  transactions: Transaction[];
  settings?: BusinessSettings;
  hasAnyCloudData: boolean;
}

export async function loadWorkspaceFromFirestore(uid: string): Promise<LoadedFirestoreWorkspace | null> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return null;
  }

  await ensureUserWorkspace(uid);

  const loadList = async <T,>(sub: string): Promise<T[]> => {
    const path = `users/${uid}/${sub}`;
    try {
      const q = query(collection(db, 'users', uid, sub), where('ownerId', '==', uid), limit(100));
      const snap = await getDocs(q);
      return snap.docs.map((d) => {
        const data = { ...d.data() } as any;
        delete data.ownerId;
        delete data.createdAt;
        delete data.updatedAt;
        return data as T;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  };

  const [bookings, vehicles, drivers, transactions] = await Promise.all([
    loadList<Booking>('bookings'),
    loadList<Vehicle>('vehicles'),
    loadList<Driver>('drivers'),
    loadList<Transaction>('transactions'),
  ]);

  let settingsData: BusinessSettings | undefined;
  const settingsPath = `users/${uid}/settings/profile`;
  try {
    const settingsSnap = await getDoc(doc(db, 'users', uid, 'settings', 'profile'));
    if (settingsSnap.exists()) {
      const raw = { ...settingsSnap.data() } as any;
      delete raw.ownerId;
      delete raw.createdAt;
      delete raw.updatedAt;
      settingsData = raw as BusinessSettings;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, settingsPath);
  }

  const hasAnyCloudData =
    bookings.length > 0 ||
    vehicles.length > 0 ||
    drivers.length > 0 ||
    transactions.length > 0 ||
    Boolean(settingsData);

  return {
    bookings,
    vehicles,
    drivers,
    transactions,
    settings: settingsData,
    hasAnyCloudData,
  };
}

export async function upsertBookingInFirestore(uid: string, booking: Booking): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) return;
  const id = sanitizeId(booking.id, 'BK');
  const path = `users/${uid}/bookings/${id}`;
  const ref = doc(db, 'users', uid, 'bookings', id);

  const payload = {
    id,
    ownerId: uid,
    bookingDate: clip(booking.bookingDate || new Date().toISOString().split('T')[0], 32),
    travelDate: clip(booking.travelDate || new Date().toISOString().split('T')[0], 32),
    pickupTime: clip(booking.pickupTime || '09:00 AM', 32),
    driverId: clip(booking.driverId, 64),
    vehicleId: clip(booking.vehicleId, 64),
    pickupAddress: clip(booking.pickupAddress || '-', 240),
    dropAddress: clip(booking.dropAddress || '-', 240),
    multipleStops: clip(booking.multipleStops, 240),
    tripType: booking.tripType,
    totalKilometres: Math.max(0, Math.min(100000, Number(booking.totalKilometres) || 0)),
    bookingAmount: Math.max(0, Math.min(10000000, Number(booking.bookingAmount) || 0)),
    advancePayment: Math.max(0, Math.min(10000000, Number(booking.advancePayment) || 0)),
    remainingPayment: Math.max(0, Math.min(10000000, Number(booking.remainingPayment) || 0)),
    paymentStatus: booking.paymentStatus || (booking.remainingPayment === 0 ? 'Given' : 'Pending'),
    bookingStatus: booking.bookingStatus,
    carPhoto: safeAssetUrl(booking.carPhoto, 500),
    notes: clip(booking.notes, 400),
  };

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        ...payload,
        createdAt: existingSnap.data().createdAt,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBookingFromFirestore(uid: string, bookingId: string): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) return;
  const id = sanitizeId(bookingId, 'BK');
  const path = `users/${uid}/bookings/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bookings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertVehicleInFirestore(uid: string, vehicle: Vehicle): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) return;
  const id = sanitizeId(vehicle.id, 'VEH');
  const path = `users/${uid}/vehicles/${id}`;
  const ref = doc(db, 'users', uid, 'vehicles', id);

  const payload = {
    id,
    ownerId: uid,
    vehicleName: clip(vehicle.vehicleName || 'Car', 120),
    registrationNumber: clip(vehicle.registrationNumber || 'N/A', 32),
    model: clip(vehicle.model, 80),
    category: vehicle.category,
    vehicleImage: safeAssetUrl(vehicle.vehicleImage, 500),
    seatingCapacity: Math.max(1, Math.min(60, Number(vehicle.seatingCapacity) || 4)),
    fuelType: vehicle.fuelType,
    insuranceExpiry: clip(vehicle.insuranceExpiry, 32),
    fitnessExpiry: clip(vehicle.fitnessExpiry, 32),
    permitExpiry: clip(vehicle.permitExpiry, 32),
    availabilityStatus: vehicle.availabilityStatus,
  };

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        ...payload,
        createdAt: existingSnap.data().createdAt,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteVehicleFromFirestore(uid: string, vehicleId: string): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) return;
  const id = sanitizeId(vehicleId, 'VEH');
  const path = `users/${uid}/vehicles/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'vehicles', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertDriverInFirestore(uid: string, driver: Driver): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) return;
  const id = sanitizeId(driver.id, 'DRV');
  const path = `users/${uid}/drivers/${id}`;
  const ref = doc(db, 'users', uid, 'drivers', id);

  const payload = {
    id,
    ownerId: uid,
    driverName: clip(driver.driverName || 'Driver', 120),
    mobileNumber: clip(driver.mobileNumber || '-', 32),
    whatsappNumber: clip(driver.whatsappNumber, 32),
    address: clip(driver.address, 240),
    drivingLicenceNumber: clip(driver.drivingLicenceNumber || 'PENDING', 64),
    licenceExpiry: clip(driver.licenceExpiry, 32),
    salaryOrDailyPayment: Math.max(0, Math.min(1000000, Number(driver.salaryOrDailyPayment) || 0)),
    joiningDate: clip(driver.joiningDate, 32),
    availabilityStatus: driver.availabilityStatus,
    notes: clip(driver.notes, 300),
  };

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        ...payload,
        createdAt: existingSnap.data().createdAt,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteDriverFromFirestore(uid: string, driverId: string): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) return;
  const id = sanitizeId(driverId, 'DRV');
  const path = `users/${uid}/drivers/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'drivers', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertTransactionInFirestore(uid: string, trx: Transaction): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) return;
  const id = sanitizeId(trx.id, 'TRX');
  const path = `users/${uid}/transactions/${id}`;
  const ref = doc(db, 'users', uid, 'transactions', id);

  const payload = {
    id,
    ownerId: uid,
    date: clip(trx.date || new Date().toISOString().split('T')[0], 32),
    bookingId: clip(trx.bookingId, 64),
    type: trx.type,
    category: clip(trx.category || 'Other', 64),
    amount: Math.max(0, Math.min(10000000, Number(trx.amount) || 0)),
    paymentMethod: trx.paymentMethod,
    paymentStatus: trx.paymentStatus || 'Given',
    notes: clip(trx.notes, 300),
  };

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        ...payload,
        createdAt: existingSnap.data().createdAt,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTransactionFromFirestore(uid: string, trxId: string): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) return;
  const id = sanitizeId(trxId, 'TRX');
  const path = `users/${uid}/transactions/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'transactions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSettingsInFirestore(uid: string, settings: BusinessSettings): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) return;
  const path = `users/${uid}/settings/profile`;
  const ref = doc(db, 'users', uid, 'settings', 'profile');

  const payload = {
    ownerId: uid,
    businessName: clip(settings.businessName || 'MG TRAVELS', 120),
    businessLogo: safeAssetUrl(settings.businessLogo, 500),
    businessAddress: clip(settings.businessAddress, 300),
    phoneNumber: clip(settings.phoneNumber, 32),
    currency: clip(settings.currency || '₹', 8),
    dateFormat: clip(settings.dateFormat, 24),
    gstNumber: clip(settings.gstNumber, 32),
    receiptFooter: clip(settings.receiptFooter, 300),
    theme: settings.theme || 'light',
  };

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        ...payload,
        createdAt: existingSnap.data().createdAt,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Explicit user-triggered sync (never auto-seeds on mount)
export async function syncLocalWorkspaceToFirestore(
  uid: string,
  data: {
    bookings: Booking[];
    vehicles: Vehicle[];
    drivers: Driver[];
    transactions: Transaction[];
    settings: BusinessSettings;
  }
): Promise<number> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    throw new Error('Please sign in with a verified Google account to sync with Firebase Firestore.');
  }

  await ensureUserWorkspace(uid);

  const batch = writeBatch(db);
  let count = 0;

  for (const v of data.vehicles.slice(0, 50)) {
    const id = sanitizeId(v.id, 'VEH');
    batch.set(doc(db, 'users', uid, 'vehicles', id), {
      id,
      ownerId: uid,
      vehicleName: clip(v.vehicleName, 120),
      registrationNumber: clip(v.registrationNumber, 32),
      model: clip(v.model, 80),
      category: v.category,
      vehicleImage: safeAssetUrl(v.vehicleImage, 500),
      seatingCapacity: Math.max(1, Math.min(60, Number(v.seatingCapacity) || 4)),
      fuelType: v.fuelType,
      insuranceExpiry: clip(v.insuranceExpiry, 32),
      fitnessExpiry: clip(v.fitnessExpiry, 32),
      permitExpiry: clip(v.permitExpiry, 32),
      availabilityStatus: v.availabilityStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count++;
  }

  for (const d of data.drivers.slice(0, 50)) {
    const id = sanitizeId(d.id, 'DRV');
    batch.set(doc(db, 'users', uid, 'drivers', id), {
      id,
      ownerId: uid,
      driverName: clip(d.driverName, 120),
      mobileNumber: clip(d.mobileNumber, 32),
      whatsappNumber: clip(d.whatsappNumber, 32),
      address: clip(d.address, 240),
      drivingLicenceNumber: clip(d.drivingLicenceNumber, 64),
      licenceExpiry: clip(d.licenceExpiry, 32),
      salaryOrDailyPayment: Math.max(0, Math.min(1000000, Number(d.salaryOrDailyPayment) || 0)),
      joiningDate: clip(d.joiningDate, 32),
      availabilityStatus: d.availabilityStatus,
      notes: clip(d.notes, 300),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count++;
  }

  for (const b of data.bookings.slice(0, 100)) {
    const id = sanitizeId(b.id, 'BK');
    batch.set(doc(db, 'users', uid, 'bookings', id), {
      id,
      ownerId: uid,
      bookingDate: clip(b.bookingDate, 32),
      travelDate: clip(b.travelDate, 32),
      pickupTime: clip(b.pickupTime, 32),
      driverId: clip(b.driverId, 64),
      vehicleId: clip(b.vehicleId, 64),
      pickupAddress: clip(b.pickupAddress, 240),
      dropAddress: clip(b.dropAddress, 240),
      multipleStops: clip(b.multipleStops, 240),
      tripType: b.tripType,
      totalKilometres: Math.max(0, Math.min(100000, Number(b.totalKilometres) || 0)),
      bookingAmount: Math.max(0, Math.min(10000000, Number(b.bookingAmount) || 0)),
      advancePayment: Math.max(0, Math.min(10000000, Number(b.advancePayment) || 0)),
      remainingPayment: Math.max(0, Math.min(10000000, Number(b.remainingPayment) || 0)),
      paymentStatus: b.paymentStatus || (b.remainingPayment === 0 ? 'Given' : 'Pending'),
      bookingStatus: b.bookingStatus,
      carPhoto: safeAssetUrl(b.carPhoto, 500),
      notes: clip(b.notes, 400),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count++;
  }

  for (const t of data.transactions.slice(0, 100)) {
    const id = sanitizeId(t.id, 'TRX');
    batch.set(doc(db, 'users', uid, 'transactions', id), {
      id,
      ownerId: uid,
      date: clip(t.date, 32),
      bookingId: clip(t.bookingId, 64),
      type: t.type,
      category: clip(t.category, 64),
      amount: Math.max(0, Math.min(10000000, Number(t.amount) || 0)),
      paymentMethod: t.paymentMethod,
      paymentStatus: t.paymentStatus || 'Given',
      notes: clip(t.notes, 300),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count++;
  }

  try {
    await batch.commit();
    await saveSettingsInFirestore(uid, data.settings);
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/batchSync`);
  }
}
