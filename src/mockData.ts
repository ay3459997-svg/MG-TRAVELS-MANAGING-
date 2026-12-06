import { Customer, Driver, Vehicle, Booking, Transaction, AppNotification, BusinessSettings, GoogleAccount } from './types';

export const initialCustomers: Customer[] = [];

export const initialDrivers: Driver[] = [];

export const initialVehicles: Vehicle[] = [];

export const initialBookings: Booking[] = [];

export const initialTransactions: Transaction[] = [];

export const initialNotifications: AppNotification[] = [];

export const defaultSettings: BusinessSettings = {
  businessName: 'MG TRAVELS',
  businessLogo: '/assets/mg_travels_logo.png',
  businessAddress: '',
  phoneNumber: '',
  currency: '₹',
  dateFormat: 'DD/MM/YYYY',
  gstNumber: '',
  receiptFooter: 'Thank you for travelling with MG TRAVELS! Safe journeys ahead.',
  theme: 'light'
};

export const defaultGoogleAccount: GoogleAccount = {
  isConnected: false,
  email: 'ayush897976y@gmail.com',
  name: 'Ayush Sharma',
  picture: '',
  lastBackupDate: '',
  autoBackup: true,
  autoExcelSync: true,
};
