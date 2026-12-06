export type PlatformMode = 'android' | 'windows';

export type BookingStatus = 'Pending' | 'Confirmed' | 'Driver Assigned' | 'Ongoing' | 'Completed' | 'Cancelled';

export type PaymentStatus = 'Pending' | 'Given';

export type TripType = 'Local (8hrs/80km)' | 'Outstation' | 'Airport Transfer' | 'Round Trip' | 'One Way Drop';

export interface Customer {
  id: string;
  fullName: string;
  mobileNumber: string;
  whatsappNumber: string;
  address: string;
  idProofDetails?: string;
  notes?: string;
  createdAt: string;
}

export interface Driver {
  id: string;
  driverName: string;
  mobileNumber: string;
  whatsappNumber: string;
  address: string;
  drivingLicenceNumber: string;
  licenceExpiry: string;
  salaryOrDailyPayment: number;
  joiningDate: string;
  availabilityStatus: 'Available' | 'On Trip' | 'Off Duty';
  notes?: string;
}

export interface Vehicle {
  id: string;
  vehicleName: string;
  registrationNumber: string;
  model: string;
  category: 'SUV' | 'Sedan' | 'Hatchback' | 'Luxury' | 'Tempo Traveller';
  vehicleImage: string;
  seatingCapacity: number;
  fuelType: 'Diesel' | 'Petrol' | 'CNG' | 'EV';
  insuranceExpiry: string;
  fitnessExpiry: string;
  permitExpiry: string;
  availabilityStatus: 'Available' | 'On Trip' | 'In Maintenance';
  currentLat?: number;
  currentLng?: number;
}

export interface Booking {
  id: string; // e.g. BK-2026-001
  bookingDate: string;
  travelDate: string;
  pickupTime: string;
  customerId?: string;
  driverId?: string;
  vehicleId?: string;
  pickupAddress: string;
  dropAddress: string;
  multipleStops?: string;
  tripType: TripType;
  totalKilometres: number;
  bookingAmount: number;
  advancePayment: number;
  remainingPayment: number;
  paymentStatus?: PaymentStatus;
  bookingStatus: BookingStatus;
  carPhoto?: string;
  notes?: string;
}

export interface Transaction {
  id: string;
  date: string;
  bookingId?: string;
  type: 'Income' | 'Expense';
  category: 'Booking Income' | 'Advance Payment' | 'Remaining Payment' | 'Additional Income' | 'Driver Payment' | 'Fuel' | 'Maintenance' | 'Repair' | 'Toll' | 'Parking' | 'Insurance' | 'Other';
  amount: number;
  paymentMethod: 'Cash' | 'UPI' | 'Bank Transfer' | 'Card' | 'Other';
  paymentStatus?: PaymentStatus;
  notes: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'booking' | 'payment' | 'expiry' | 'maintenance' | 'system';
  read: boolean;
}

export interface BusinessSettings {
  businessName: string;
  businessLogo: string;
  businessAddress: string;
  phoneNumber: string;
  currency: string;
  dateFormat: string;
  gstNumber: string;
  receiptFooter: string;
  theme: 'light' | 'dark' | 'system';
}

export interface GoogleAccount {
  isConnected: boolean;
  email?: string;
  name?: string;
  picture?: string;
  lastBackupDate?: string;
  autoBackup: boolean;
  autoExcelSync?: boolean;
  driveExcelFileId?: string;
  driveExcelFileName?: string;
  driveExcelWebLink?: string;
  googleSheetId?: string;
  googleSheetUrl?: string;
  lastExcelSyncAt?: string;
  lastSyncedBookingsCount?: number;
}

export interface AuthUser {
  name: string;
  email: string;
  role: 'Administrator' | 'Fleet Manager' | 'Dispatch Operator';
  method: 'email' | 'google';
}
