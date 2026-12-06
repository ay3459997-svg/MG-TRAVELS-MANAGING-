import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { 
  PlatformMode, Booking, Customer, Driver, Vehicle, Transaction, AppNotification, BusinessSettings, GoogleAccount, AuthUser 
} from '../types';
import { 
  initialBookings, initialCustomers, initialDrivers, initialVehicles, initialTransactions, initialNotifications, defaultSettings, defaultGoogleAccount 
} from '../mockData';
import { onAuthStateChanged } from 'firebase/auth';
import {
  ExcelWorkbookPayload,
  buildBookingsExcelWorkbook,
  downloadExcelLocally,
  getWorkspaceAccessToken,
  googleWorkspaceSignIn,
  googleWorkspaceSignOut,
  initGoogleAuth,
  saveExcelToGoogleDrive,
  syncBookingsToGoogleSheet,
} from '../services/googleWorkspace';
import {
  auth,
  deleteBookingFromFirestore,
  deleteDriverFromFirestore,
  deleteTransactionFromFirestore,
  deleteVehicleFromFirestore,
  loadWorkspaceFromFirestore,
  saveSettingsInFirestore,
  syncLocalWorkspaceToFirestore,
  upsertBookingInFirestore,
  upsertDriverInFirestore,
  upsertTransactionInFirestore,
  upsertVehicleInFirestore,
} from '../services/firebaseDb';

interface WhatsAppPayload {
  isOpen: boolean;
  type: 'driver_to_customer' | 'customer_to_driver' | 'welcome_customer' | 'receipt' | 'booking_details' | null;
  booking?: Booking;
  transaction?: Transaction;
}

interface MapPayload {
  isOpen: boolean;
  vehicle?: Vehicle;
  driver?: Driver;
}

interface ExcelSyncState {
  isModalOpen: boolean;
  reason: string;
  hasUnsavedChanges: boolean;
  isSyncing: boolean;
  error: string;
  lastSuccessMessage: string;
}

interface AppContextType {
  authUser: AuthUser | null;
  login: (user: AuthUser, remember?: boolean) => void;
  logout: () => void;

  platformMode: PlatformMode;
  setPlatformMode: (mode: PlatformMode) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  
  bookings: Booking[];
  customers: Customer[];
  drivers: Driver[];
  vehicles: Vehicle[];
  transactions: Transaction[];
  notifications: AppNotification[];
  settings: BusinessSettings;
  googleAccount: GoogleAccount;

  // Google Workspace, Firebase Firestore & Auto-Excel Sync
  hasDriveAccessToken: boolean;
  firebaseAuthReady: boolean;
  firebaseUid: string | null;
  firebaseSyncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  firebaseSyncError: string;
  syncWorkspaceToFirestore: () => Promise<boolean>;
  autoPreparedExcel: ExcelWorkbookPayload;
  excelSyncState: ExcelSyncState;
  connectGoogleDrive: () => Promise<boolean>;
  disconnectGoogleDrive: () => Promise<void>;
  openExcelSyncModal: (reason?: string) => void;
  closeExcelSyncModal: () => void;
  downloadBookingsExcel: () => void;
  confirmSaveExcelToGoogleDrive: (options?: {
    saveExcelFile?: boolean;
    saveGoogleSheet?: boolean;
  }) => Promise<boolean>;

  // WhatsApp & Map Modals
  whatsAppPayload: WhatsAppPayload;
  openWhatsAppModal: (
    type: 'driver_to_customer' | 'customer_to_driver' | 'welcome_customer' | 'receipt' | 'booking_details',
    booking?: Booking,
    transaction?: Transaction
  ) => void;
  closeWhatsAppModal: () => void;

  mapPayload: MapPayload;
  openMapModal: (vehicle: Vehicle, driver?: Driver) => void;
  closeMapModal: () => void;

  // CRUD actions
  addBooking: (booking: Omit<Booking, 'id' | 'remainingPayment'>) => void;
  updateBooking: (id: string, updated: Partial<Booking>) => void;
  deleteBooking: (id: string) => void;
  duplicateBooking: (id: string) => void;

  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt'>) => void;
  updateCustomer: (id: string, updated: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;

  addDriver: (driver: Omit<Driver, 'id'>) => void;
  updateDriver: (id: string, updated: Partial<Driver>) => void;
  deleteDriver: (id: string) => void;

  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  updateVehicle: (id: string, updated: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;

  addTransaction: (trx: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, updated: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  updateSettings: (newSettings: Partial<BusinessSettings>) => void;
  updateGoogleAccount: (newGoogle: Partial<GoogleAccount>) => void;
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;
  clearAllData: () => void;
}

const DEMO_BOOKING_IDS = new Set(['BK-2026-001', 'BK-2026-002', 'BK-2026-003', 'BK-2026-004']);
const DEMO_CUSTOMER_IDS = new Set(['CUST-101', 'CUST-102', 'CUST-103', 'CUST-104']);
const DEMO_DRIVER_IDS = new Set(['DRV-201', 'DRV-202', 'DRV-203']);
const DEMO_VEHICLE_IDS = new Set(['VEH-301', 'VEH-302', 'VEH-303', 'VEH-304']);
const DEMO_TRANSACTION_IDS = new Set(['TRX-501', 'TRX-502', 'TRX-503', 'TRX-504', 'TRX-505']);
const DEMO_NOTIF_IDS = new Set(['NOTIF-1', 'NOTIF-2', 'NOTIF-3', 'NOTIF-4']);

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem('mgtravels_auth');
    return saved ? JSON.parse(saved) : null;
  });

  const [platformMode, setPlatformMode] = useState<PlatformMode>(() => {
    return (localStorage.getItem('fleetpro_platform') as PlatformMode) || 'windows';
  });
  
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('fleetpro_bookings');
    if (!saved) return initialBookings;
    try {
      const list = JSON.parse(saved) as Booking[];
      return list.filter(b => !DEMO_BOOKING_IDS.has(b.id));
    } catch {
      return [];
    }
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('fleetpro_customers');
    if (!saved) return initialCustomers;
    try {
      const list = JSON.parse(saved) as Customer[];
      return list.filter(c => !DEMO_CUSTOMER_IDS.has(c.id));
    } catch {
      return [];
    }
  });

  const [drivers, setDrivers] = useState<Driver[]>(() => {
    const saved = localStorage.getItem('fleetpro_drivers');
    if (!saved) return initialDrivers;
    try {
      const list = JSON.parse(saved) as Driver[];
      return list.filter(d => !DEMO_DRIVER_IDS.has(d.id));
    } catch {
      return [];
    }
  });

  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const saved = localStorage.getItem('fleetpro_vehicles');
    if (!saved) return initialVehicles;
    try {
      const list = JSON.parse(saved) as Vehicle[];
      return list.filter(v => !DEMO_VEHICLE_IDS.has(v.id));
    } catch {
      return [];
    }
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('fleetpro_transactions');
    if (!saved) return initialTransactions;
    try {
      const list = JSON.parse(saved) as Transaction[];
      return list.filter(t => !DEMO_TRANSACTION_IDS.has(t.id));
    } catch {
      return [];
    }
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('fleetpro_notifications');
    if (!saved) return initialNotifications;
    try {
      const list = JSON.parse(saved) as AppNotification[];
      return list.filter(n => !DEMO_NOTIF_IDS.has(n.id));
    } catch {
      return [];
    }
  });

  const [settings, setSettings] = useState<BusinessSettings>(() => {
    const saved = localStorage.getItem('fleetpro_settings');
    if (saved) {
      const parsed = JSON.parse(saved) as BusinessSettings;
      if (parsed.businessName === 'FleetPro Travels & Cab Services India') {
        parsed.businessName = defaultSettings.businessName;
      }
      if (parsed.businessAddress === '104, Corporate Park, MG Road, Mumbai - 400001') {
        parsed.businessAddress = '';
      }
      if (parsed.phoneNumber === '+91 98989 89898') {
        parsed.phoneNumber = '';
      }
      if (parsed.gstNumber === '27AABCF1234K1Z8') {
        parsed.gstNumber = '';
      }
      if (parsed.businessLogo === '🚗' || !parsed.businessLogo) {
        parsed.businessLogo = defaultSettings.businessLogo;
      }
      if (parsed.receiptFooter === 'Thank you for travelling with FleetPro! Safe journeys ahead.') {
        parsed.receiptFooter = defaultSettings.receiptFooter;
      }
      return parsed;
    }
    return defaultSettings;
  });

  const [googleAccount, setGoogleAccount] = useState<GoogleAccount>(() => {
    const saved = localStorage.getItem('fleetpro_google');
    if (saved) {
      const parsed = JSON.parse(saved) as GoogleAccount;
      if (parsed.picture && parsed.picture.includes('unsplash.com')) {
        parsed.picture = '';
      }
      return {
        ...defaultGoogleAccount,
        ...parsed,
        // Never treat persisted storage alone as an active Google OAuth token session
        isConnected: Boolean(getWorkspaceAccessToken()),
      };
    }
    return defaultGoogleAccount;
  });

  const [hasDriveAccessToken, setHasDriveAccessToken] = useState<boolean>(() => Boolean(getWorkspaceAccessToken()));
  const [firebaseAuthReady, setFirebaseAuthReady] = useState<boolean>(false);
  const [firebaseUid, setFirebaseUid] = useState<string | null>(null);
  const [firebaseSyncStatus, setFirebaseSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [firebaseSyncError, setFirebaseSyncError] = useState<string>('');

  const [excelSyncState, setExcelSyncState] = useState<ExcelSyncState>({
    isModalOpen: false,
    reason: 'Manual Excel Sync',
    hasUnsavedChanges: false,
    isSyncing: false,
    error: '',
    lastSuccessMessage: '',
  });

  // Automatically generate & fill the Excel sheet whenever booking details change
  const autoPreparedExcel = useMemo(
    () => buildBookingsExcelWorkbook(bookings, vehicles, drivers, settings),
    [bookings, vehicles, drivers, settings]
  );

  // Listen to Firebase Auth state (gates Firestore reads/writes and clears OAuth token on sign-out)
  useEffect(() => {
    const unsubscribeWorkspace = initGoogleAuth(
      (user) => {
        setHasDriveAccessToken(true);
        setGoogleAccount(prev => ({
          ...prev,
          isConnected: true,
          email: user.email || prev.email,
          name: user.displayName || prev.name,
          picture: user.photoURL || prev.picture,
        }));
      },
      () => {
        setHasDriveAccessToken(false);
        setGoogleAccount(prev => ({ ...prev, isConnected: false }));
      }
    );

    const unsubscribeFirebase = onAuthStateChanged(auth, async (user) => {
      setFirebaseAuthReady(true);
      if (user && user.emailVerified) {
        setFirebaseUid(user.uid);
        setFirebaseSyncStatus('syncing');
        setFirebaseSyncError('');
        try {
          const loaded = await loadWorkspaceFromFirestore(user.uid);
          if (loaded && loaded.hasAnyCloudData) {
            if (loaded.vehicles.length > 0) setVehicles(loaded.vehicles);
            if (loaded.drivers.length > 0) setDrivers(loaded.drivers);
            if (loaded.bookings.length > 0) setBookings(loaded.bookings);
            if (loaded.transactions.length > 0) setTransactions(loaded.transactions);
            if (loaded.settings) setSettings(prev => ({ ...prev, ...loaded.settings }));
          }
          setFirebaseSyncStatus('synced');
        } catch (err: any) {
          setFirebaseSyncStatus('error');
          setFirebaseSyncError(err?.message || 'Unable to load workspace from Firestore.');
        }
      } else {
        setFirebaseUid(null);
        setFirebaseSyncStatus('idle');
      }
    });

    return () => {
      unsubscribeWorkspace();
      unsubscribeFirebase();
    };
  }, []);

  const [whatsAppPayload, setWhatsAppPayload] = useState<WhatsAppPayload>({
    isOpen: false,
    type: null,
  });

  const [mapPayload, setMapPayload] = useState<MapPayload>({
    isOpen: false,
  });

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('fleetpro_platform', platformMode);
  }, [platformMode]);

  useEffect(() => {
    localStorage.setItem('fleetpro_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('fleetpro_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('fleetpro_drivers', JSON.stringify(drivers));
  }, [drivers]);

  useEffect(() => {
    localStorage.setItem('fleetpro_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem('fleetpro_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('fleetpro_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('fleetpro_settings', JSON.stringify(settings));
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else if (settings.theme === 'light') {
      root.classList.remove('dark');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', prefersDark);
    }
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('fleetpro_google', JSON.stringify(googleAccount));
  }, [googleAccount]);

  // WhatsApp Modal handlers
  const openWhatsAppModal = (
    type: 'driver_to_customer' | 'customer_to_driver' | 'welcome_customer' | 'receipt' | 'booking_details',
    booking?: Booking,
    transaction?: Transaction
  ) => {
    setWhatsAppPayload({ isOpen: true, type, booking, transaction });
  };

  const closeWhatsAppModal = () => {
    setWhatsAppPayload({ isOpen: false, type: null });
  };

  // Map Modal handlers
  const openMapModal = (vehicle: Vehicle, driver?: Driver) => {
    setMapPayload({ isOpen: true, vehicle, driver });
  };

  const closeMapModal = () => {
    setMapPayload({ isOpen: false });
  };

  // Google Drive & Auto-Excel handlers
  const connectGoogleDrive = async (): Promise<boolean> => {
    try {
      setExcelSyncState(prev => ({ ...prev, error: '' }));
      const { user } = await googleWorkspaceSignIn();
      setHasDriveAccessToken(true);
      setGoogleAccount(prev => ({
        ...prev,
        isConnected: true,
        email: user.email || prev.email,
        name: user.displayName || prev.name,
        picture: user.photoURL || prev.picture,
      }));
      return true;
    } catch (err: any) {
      setExcelSyncState(prev => ({
        ...prev,
        error: err?.message || 'Google Sign-In was cancelled or failed.',
      }));
      return false;
    }
  };

  const disconnectGoogleDrive = async (): Promise<void> => {
    await googleWorkspaceSignOut();
    setHasDriveAccessToken(false);
    setGoogleAccount(prev => ({ ...prev, isConnected: false }));
  };

  const openExcelSyncModal = (reason = 'Save Booking Excel Sheet to Google Drive') => {
    setExcelSyncState(prev => ({
      ...prev,
      isModalOpen: true,
      reason,
      error: '',
    }));
  };

  const closeExcelSyncModal = () => {
    setExcelSyncState(prev => ({
      ...prev,
      isModalOpen: false,
      error: '',
    }));
  };

  const downloadBookingsExcel = () => {
    downloadExcelLocally(autoPreparedExcel);
  };

  const confirmSaveExcelToGoogleDrive = async (options?: {
    saveExcelFile?: boolean;
    saveGoogleSheet?: boolean;
  }): Promise<boolean> => {
    const saveExcelFile = options?.saveExcelFile ?? true;
    const saveGoogleSheet = options?.saveGoogleSheet ?? true;

    let token = getWorkspaceAccessToken();
    if (!token) {
      const ok = await connectGoogleDrive();
      if (!ok) return false;
      token = getWorkspaceAccessToken();
    }
    if (!token) return false;

    setExcelSyncState(prev => ({ ...prev, isSyncing: true, error: '', lastSuccessMessage: '' }));

    try {
      let driveResult: { id: string; name: string; webViewLink?: string } | null = null;
      let sheetResult: { spreadsheetId: string; spreadsheetUrl: string } | null = null;

      if (saveExcelFile) {
        driveResult = await saveExcelToGoogleDrive(
          token,
          autoPreparedExcel,
          googleAccount.driveExcelFileId
        );
      }

      if (saveGoogleSheet) {
        sheetResult = await syncBookingsToGoogleSheet(
          token,
          autoPreparedExcel,
          settings,
          googleAccount.googleSheetId
        );
      }

      const nowStr = new Date().toLocaleString();
      setGoogleAccount(prev => ({
        ...prev,
        isConnected: true,
        driveExcelFileId: driveResult?.id || prev.driveExcelFileId,
        driveExcelFileName: driveResult?.name || autoPreparedExcel.fileName,
        driveExcelWebLink: driveResult?.webViewLink || prev.driveExcelWebLink,
        googleSheetId: sheetResult?.spreadsheetId || prev.googleSheetId,
        googleSheetUrl: sheetResult?.spreadsheetUrl || prev.googleSheetUrl,
        lastExcelSyncAt: nowStr,
        lastBackupDate: nowStr,
        lastSyncedBookingsCount: bookings.length,
      }));

      const savedMsg = `Saved ${bookings.length} booking rows to Google Drive (${autoPreparedExcel.fileName})${sheetResult ? ' & Google Sheet' : ''}.`;
      setExcelSyncState(prev => ({
        ...prev,
        isSyncing: false,
        hasUnsavedChanges: false,
        isModalOpen: false,
        lastSuccessMessage: savedMsg,
      }));

      setNotifications(prev => [
        {
          id: `NOTIF-${Date.now()}`,
          title: 'Excel Sheet Saved to Google Drive',
          message: savedMsg,
          timestamp: 'Just now',
          type: 'system',
          read: false,
        },
        ...prev,
      ]);

      return true;
    } catch (err: any) {
      const message = err?.message || 'Failed to save Excel sheet to Google Drive.';
      setExcelSyncState(prev => ({
        ...prev,
        isSyncing: false,
        error: message,
      }));
      return false;
    }
  };

  const triggerAutoExcelPrepare = (reason: string) => {
    setExcelSyncState(prev => ({
      ...prev,
      hasUnsavedChanges: true,
      reason,
      error: '',
      // Open confirmation dialog automatically when auto-sync is enabled & Google session is active
      isModalOpen: Boolean(googleAccount.autoExcelSync !== false && getWorkspaceAccessToken()),
    }));
  };

  const syncWorkspaceToFirestore = async (): Promise<boolean> => {
    let uid = firebaseUid;
    if (!uid) {
      const ok = await connectGoogleDrive();
      if (!ok || !auth.currentUser) return false;
      uid = auth.currentUser.uid;
      setFirebaseUid(uid);
    }

    setFirebaseSyncStatus('syncing');
    setFirebaseSyncError('');
    try {
      const count = await syncLocalWorkspaceToFirestore(uid, {
        bookings,
        vehicles,
        drivers,
        transactions,
        settings,
      });
      setFirebaseSyncStatus('synced');
      setNotifications(prev => [
        {
          id: `NOTIF-${Date.now()}`,
          title: 'Synced to Firebase Firestore',
          message: `${count} fleet records synced securely to Cloud Firestore.`,
          timestamp: 'Just now',
          type: 'system',
          read: false,
        },
        ...prev,
      ]);
      return true;
    } catch (err: any) {
      setFirebaseSyncStatus('error');
      setFirebaseSyncError(err?.message || 'Failed to sync with Firebase Firestore.');
      return false;
    }
  };

  // Booking CRUD
  const addBooking = (data: Omit<Booking, 'id' | 'remainingPayment'>) => {
    const count = bookings.length + 1;
    const id = `BK-2026-${String(count).padStart(3, '0')}`;
    const isGiven = data.paymentStatus === 'Given';
    const advancePayment = isGiven ? data.bookingAmount : data.advancePayment;
    const remainingPayment = isGiven ? 0 : Math.max(0, data.bookingAmount - advancePayment);
    const paymentStatus = data.paymentStatus ?? (remainingPayment === 0 ? 'Given' : 'Pending');
    const newBooking: Booking = { ...data, id, advancePayment, remainingPayment, paymentStatus };

    setBookings([newBooking, ...bookings]);

    // Add initial transaction for advance payment if > 0
    if (advancePayment > 0) {
      const newTrx: Transaction = {
        id: `TRX-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        bookingId: id,
        type: 'Income',
        category: isGiven ? 'Booking Income' : 'Advance Payment',
        amount: advancePayment,
        paymentMethod: 'UPI',
        paymentStatus: 'Given',
        notes: `${isGiven ? 'Full payment' : 'Advance payment'} for booking ${id}`
      };
      setTransactions(prev => [newTrx, ...prev]);
      if (firebaseUid) void upsertTransactionInFirestore(firebaseUid, newTrx).catch(err => setFirebaseSyncError(err?.message || ''));
    }

    if (firebaseUid) {
      void upsertBookingInFirestore(firebaseUid, newBooking).catch(err => setFirebaseSyncError(err?.message || ''));
    }

    // Add notification
    const newNotif: AppNotification = {
      id: `NOTIF-${Date.now()}`,
      title: 'New Booking Created',
      message: `Booking ${id} registered and Excel sheet updated.`,
      timestamp: 'Just now',
      type: 'booking',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);

    triggerAutoExcelPrepare(`New booking ${id} added — Excel sheet updated`);
  };

  const updateBooking = (id: string, updated: Partial<Booking>) => {
    let nextMerged: Booking | null = null;
    setBookings(prev => prev.map(b => {
      if (b.id === id) {
        const merged = { ...b, ...updated };
        if (updated.paymentStatus === 'Given' && updated.advancePayment === undefined) {
          merged.advancePayment = merged.bookingAmount;
          merged.remainingPayment = 0;
          merged.paymentStatus = 'Given';
        } else if (updated.paymentStatus === 'Pending' && updated.advancePayment === undefined) {
          if (merged.advancePayment >= merged.bookingAmount) {
            merged.advancePayment = 0;
          }
          merged.remainingPayment = Math.max(0, merged.bookingAmount - merged.advancePayment);
          merged.paymentStatus = 'Pending';
        } else {
          merged.remainingPayment = Math.max(0, merged.bookingAmount - merged.advancePayment);
          if (!updated.paymentStatus) {
            merged.paymentStatus = merged.remainingPayment === 0 ? 'Given' : 'Pending';
          }
        }
        nextMerged = merged;
        return merged;
      }
      return b;
    }));
    if (firebaseUid && nextMerged) {
      void upsertBookingInFirestore(firebaseUid, nextMerged).catch(err => setFirebaseSyncError(err?.message || ''));
    }
    triggerAutoExcelPrepare(`Booking ${id} updated — Excel sheet updated`);
  };

  const deleteBooking = (id: string) => {
    setBookings(prev => prev.filter(b => b.id !== id));
    if (firebaseUid) {
      void deleteBookingFromFirestore(firebaseUid, id).catch(err => setFirebaseSyncError(err?.message || ''));
    }
    triggerAutoExcelPrepare(`Booking ${id} removed — Excel sheet updated`);
  };

  const duplicateBooking = (id: string) => {
    const target = bookings.find(b => b.id === id);
    if (!target) return;
    const count = bookings.length + 1;
    const newId = `BK-2026-${String(count).padStart(3, '0')}`;
    const duplicated: Booking = {
      ...target,
      id: newId,
      bookingDate: new Date().toISOString().split('T')[0],
      bookingStatus: 'Pending'
    };
    setBookings([duplicated, ...bookings]);
    if (firebaseUid) {
      void upsertBookingInFirestore(firebaseUid, duplicated).catch(err => setFirebaseSyncError(err?.message || ''));
    }
    triggerAutoExcelPrepare(`Booking ${newId} created — Excel sheet updated`);
  };

  // Customer CRUD
  const addCustomer = (data: Omit<Customer, 'id' | 'createdAt'>) => {
    const id = `CUST-${100 + customers.length + 1}`;
    const createdAt = new Date().toISOString().split('T')[0];
    const newCust: Customer = { ...data, id, createdAt };
    setCustomers([newCust, ...customers]);
  };

  const updateCustomer = (id: string, updated: Partial<Customer>) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...updated } : c));
  };

  const deleteCustomer = (id: string) => {
    setCustomers(prev => prev.filter(c => c.id !== id));
  };

  // Driver CRUD
  const addDriver = (data: Omit<Driver, 'id'>) => {
    const id = `DRV-${200 + drivers.length + 1}`;
    const newDrv: Driver = { ...data, id };
    setDrivers([newDrv, ...drivers]);
    if (firebaseUid) void upsertDriverInFirestore(firebaseUid, newDrv).catch(err => setFirebaseSyncError(err?.message || ''));
  };

  const updateDriver = (id: string, updated: Partial<Driver>) => {
    let nextDriver: Driver | null = null;
    setDrivers(prev => prev.map(d => {
      if (d.id === id) {
        nextDriver = { ...d, ...updated };
        return nextDriver;
      }
      return d;
    }));
    if (firebaseUid && nextDriver) void upsertDriverInFirestore(firebaseUid, nextDriver).catch(err => setFirebaseSyncError(err?.message || ''));
  };

  const deleteDriver = (id: string) => {
    setDrivers(prev => prev.filter(d => d.id !== id));
    if (firebaseUid) void deleteDriverFromFirestore(firebaseUid, id).catch(err => setFirebaseSyncError(err?.message || ''));
  };

  // Vehicle CRUD
  const addVehicle = (data: Omit<Vehicle, 'id'>) => {
    const id = `VEH-${300 + vehicles.length + 1}`;
    const newVeh: Vehicle = { ...data, id };
    setVehicles([newVeh, ...vehicles]);
    if (firebaseUid) void upsertVehicleInFirestore(firebaseUid, newVeh).catch(err => setFirebaseSyncError(err?.message || ''));
  };

  const updateVehicle = (id: string, updated: Partial<Vehicle>) => {
    let nextVehicle: Vehicle | null = null;
    setVehicles(prev => prev.map(v => {
      if (v.id === id) {
        nextVehicle = { ...v, ...updated };
        return nextVehicle;
      }
      return v;
    }));
    if (firebaseUid && nextVehicle) void upsertVehicleInFirestore(firebaseUid, nextVehicle).catch(err => setFirebaseSyncError(err?.message || ''));
  };

  const deleteVehicle = (id: string) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
    if (firebaseUid) void deleteVehicleFromFirestore(firebaseUid, id).catch(err => setFirebaseSyncError(err?.message || ''));
  };

  // Transactions CRUD
  const addTransaction = (data: Omit<Transaction, 'id'>) => {
    const id = `TRX-${500 + transactions.length + 1}`;
    const newTrx: Transaction = { paymentStatus: 'Given', ...data, id };
    setTransactions([newTrx, ...transactions]);
    if (firebaseUid) void upsertTransactionInFirestore(firebaseUid, newTrx).catch(err => setFirebaseSyncError(err?.message || ''));
  };

  const updateTransaction = (id: string, updated: Partial<Transaction>) => {
    let nextTrx: Transaction | null = null;
    setTransactions(prev => prev.map(t => {
      if (t.id === id) {
        nextTrx = { ...t, ...updated };
        return nextTrx;
      }
      return t;
    }));
    if (firebaseUid && nextTrx) void upsertTransactionInFirestore(firebaseUid, nextTrx).catch(err => setFirebaseSyncError(err?.message || ''));
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    if (firebaseUid) void deleteTransactionFromFirestore(firebaseUid, id).catch(err => setFirebaseSyncError(err?.message || ''));
  };

  const updateSettings = (newSettings: Partial<BusinessSettings>) => {
    setSettings(prev => {
      const merged = { ...prev, ...newSettings };
      if (firebaseUid) void saveSettingsInFirestore(firebaseUid, merged).catch(err => setFirebaseSyncError(err?.message || ''));
      return merged;
    });
  };

  const updateGoogleAccount = (newGoogle: Partial<GoogleAccount>) => {
    setGoogleAccount(prev => ({ ...prev, ...newGoogle }));
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const clearAllData = () => {
    setBookings([]);
    setCustomers([]);
    setDrivers([]);
    setVehicles([]);
    setTransactions([]);
    setNotifications([]);
    localStorage.removeItem('fleetpro_bookings');
    localStorage.removeItem('fleetpro_customers');
    localStorage.removeItem('fleetpro_drivers');
    localStorage.removeItem('fleetpro_vehicles');
    localStorage.removeItem('fleetpro_transactions');
    localStorage.removeItem('fleetpro_notifications');
  };

  const login = (user: AuthUser, remember = true) => {
    setAuthUser(user);
    setActiveTab('dashboard');
    if (user.method === 'google') {
      setGoogleAccount(prev => ({
        ...prev,
        isConnected: true,
        email: user.email,
        name: user.name,
      }));
    }
    if (remember) {
      localStorage.setItem('mgtravels_auth', JSON.stringify(user));
    } else {
      localStorage.removeItem('mgtravels_auth');
    }
  };

  const logout = () => {
    setAuthUser(null);
    localStorage.removeItem('mgtravels_auth');
  };

  return (
    <AppContext.Provider value={{
      authUser, login, logout,
      platformMode, setPlatformMode,
      activeTab, setActiveTab,
      bookings, customers, drivers, vehicles, transactions, notifications, settings, googleAccount,
      hasDriveAccessToken, firebaseAuthReady, firebaseUid, firebaseSyncStatus, firebaseSyncError,
      syncWorkspaceToFirestore, autoPreparedExcel, excelSyncState,
      connectGoogleDrive, disconnectGoogleDrive, openExcelSyncModal, closeExcelSyncModal,
      downloadBookingsExcel, confirmSaveExcelToGoogleDrive,
      whatsAppPayload, openWhatsAppModal, closeWhatsAppModal,
      mapPayload, openMapModal, closeMapModal,
      addBooking, updateBooking, deleteBooking, duplicateBooking,
      addCustomer, updateCustomer, deleteCustomer,
      addDriver, updateDriver, deleteDriver,
      addVehicle, updateVehicle, deleteVehicle,
      addTransaction, updateTransaction, deleteTransaction,
      updateSettings, updateGoogleAccount,
      markNotificationRead, clearAllNotifications, clearAllData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
