import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  BarChart3, Download, FileSpreadsheet, FileText, Calendar, TrendingUp, DollarSign, Shield, Car, HardDrive 
} from 'lucide-react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';

export const ReportsView: React.FC = () => {
  const { bookings, drivers, vehicles, transactions, settings, openExcelSyncModal } = useApp();
  const [reportType, setReportType] = useState<'bookings' | 'income_expense' | 'driver' | 'vehicle'>('bookings');

  const totalIncome = transactions.filter(t => t.type === 'Income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'Expense').reduce((acc, t) => acc + t.amount, 0);
  const netProfit = totalIncome - totalExpenses;

  // Export CSV
  const handleExportCSV = () => {
    let dataToExport: any[] = [];
    let filename = 'MG_TRAVELS_Report.csv';

    if (reportType === 'bookings') {
      dataToExport = bookings.map(b => {
        const car = vehicles.find(v => v.id === b.vehicleId);
        return {
          BookingID: b.id,
          Date: b.travelDate,
          CarDetails: car ? `${car.vehicleName} (${car.registrationNumber})` : 'Unassigned',
          TripType: b.tripType,
          Pickup: b.pickupAddress,
          Drop: b.dropAddress,
          Status: b.bookingStatus,
          Amount: b.bookingAmount,
          Remaining: b.remainingPayment
        };
      });
      filename = 'MG_TRAVELS_Bookings_Report.csv';
    } else if (reportType === 'income_expense') {
      dataToExport = transactions.map(t => ({
        TransactionID: t.id,
        Date: t.date,
        Type: t.type,
        Category: t.category,
        Method: t.paymentMethod,
        Amount: t.amount,
        Notes: t.notes
      }));
      filename = 'MG_TRAVELS_Accounting_Ledger.csv';
    } else if (reportType === 'driver') {
      dataToExport = drivers.map(d => ({
        DriverID: d.id,
        Name: d.driverName,
        Mobile: d.mobileNumber,
        Licence: d.drivingLicenceNumber,
        DailySalary: d.salaryOrDailyPayment,
        Status: d.availabilityStatus
      }));
      filename = 'MG_TRAVELS_Drivers_Report.csv';
    } else if (reportType === 'vehicle') {
      dataToExport = vehicles.map(v => ({
        VehicleID: v.id,
        Name: v.vehicleName,
        Registration: v.registrationNumber,
        Category: v.category,
        Fuel: v.fuelType,
        Status: v.availabilityStatus
      }));
      filename = 'MG_TRAVELS_Vehicles_Report.csv';
    }

    const csv = Papa.unparse(dataToExport);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export Excel
  const handleExportExcel = () => {
    let sheetData: any[] = [];
    let sheetName = 'Report';

    if (reportType === 'bookings') {
      sheetData = bookings.map(b => {
        const car = vehicles.find(v => v.id === b.vehicleId);
        return {
          'Booking ID': b.id,
          'Travel Date': b.travelDate,
          'Car Details': car ? `${car.vehicleName} (${car.registrationNumber})` : 'Unassigned',
          'Trip Type': b.tripType,
          'Pickup': b.pickupAddress,
          'Drop': b.dropAddress,
          'Status': b.bookingStatus,
          'Amount (₹)': b.bookingAmount,
          'Remaining (₹)': b.remainingPayment
        };
      });
      sheetName = 'Bookings';
    } else {
      sheetData = transactions.map(t => ({
        'Transaction ID': t.id,
        'Date': t.date,
        'Type': t.type,
        'Category': t.category,
        'Payment Method': t.paymentMethod,
        'Amount (₹)': t.amount,
        'Notes': t.notes
      }));
      sheetName = 'Accounting';
    }

    const worksheet = XLSX.utils.json_to_sheet(sheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(workbook, `MG_TRAVELS_${sheetName}_Report.xlsx`);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Reports & Analytics</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Generate daily, monthly, driver & vehicle reports with CSV, Excel & PDF export options</p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => openExcelSyncModal('Save Bookings Excel Sheet to Google Drive')}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold rounded-xl text-xs shadow-sm transition-all"
          >
            <HardDrive className="w-4 h-4" />
            <span>Save to Google Drive</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium rounded-xl text-xs transition-all"
          >
            <Download className="w-4 h-4 text-blue-600" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 font-medium rounded-xl text-xs transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl text-xs shadow-sm shadow-blue-600/20 transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Report Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {[
          { id: 'bookings', label: 'Bookings Report', icon: Calendar },
          { id: 'income_expense', label: 'Profit & Loss Report', icon: DollarSign },
          { id: 'vehicle', label: 'Car Details Report', icon: Car },
          { id: 'driver', label: 'Driver-wise Report', icon: Shield },
        ].map(item => {
          const Icon = item.icon;
          const isActive = reportType === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setReportType(item.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' 
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Report Content Preview Box */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 capitalize">
              {reportType.replace('_', ' & ')} Overview Summary
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Generated on {new Date().toLocaleDateString()} for {settings.businessName}</p>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-400">Net Balance / Profit</div>
            <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {settings.currency}{netProfit.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Visual Earnings & Profit Summary Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500">Total Earnings</span>
              <span className="text-xs font-semibold text-emerald-600">+12%</span>
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mb-3">
              {settings.currency}{totalIncome.toLocaleString('en-IN')}
            </div>
            <svg viewBox="0 0 260 56" className="w-full h-14 overflow-visible">
              <defs>
                <linearGradient id="reportArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d="M 4 44 L 46 36 L 88 38 L 130 24 L 172 28 L 214 14 L 256 10 L 256 54 L 4 54 Z" fill="url(#reportArea)" />
              <path d="M 4 44 L 46 36 L 88 38 L 130 24 L 172 28 L 214 14 L 256 10" fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-slate-500">Profit Summary</div>
                <div className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                  {settings.currency}{netProfit.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="text-right text-xs text-slate-500 tabular-nums">
                Expenses: {settings.currency}{totalExpenses.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="flex items-end gap-2 h-14 pt-2">
              {[38, 52, 45, 68, 76, 62, 88, 94].map((h, i) => (
                <div
                  key={i}
                  style={{ height: `${h}%` }}
                  className="flex-1 bg-emerald-500/85 hover:bg-emerald-600 rounded-t-sm transition-all"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Table Preview */}
        {reportType === 'bookings' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase">
                  <th className="p-3">ID</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Car Details</th>
                  <th className="p-3">Trip Type</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {bookings.map(b => {
                  const car = vehicles.find(v => v.id === b.vehicleId);
                  return (
                    <tr key={b.id}>
                      <td className="p-3 font-mono font-semibold text-blue-600">{b.id}</td>
                      <td className="p-3 text-slate-600 dark:text-slate-400">{b.travelDate}</td>
                      <td className="p-3 text-slate-800 dark:text-slate-200">
                        {car ? `${car.vehicleName} (${car.registrationNumber})` : 'Unassigned'}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-400">{b.tripType}</td>
                      <td className="p-3"><span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs">{b.bookingStatus}</span></td>
                      <td className="p-3 text-right font-bold text-slate-800 dark:text-slate-100">{settings.currency}{b.bookingAmount}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'income_expense' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase">
                  <th className="p-3">ID</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Method</th>
                  <th className="p-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {transactions.map(t => (
                  <tr key={t.id}>
                    <td className="p-3 font-mono font-semibold text-blue-600">{t.id}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">{t.date}</td>
                    <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${t.type === 'Income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{t.type}</span></td>
                    <td className="p-3 text-slate-800 dark:text-slate-200">{t.category}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">{t.paymentMethod}</td>
                    <td className={`p-3 text-right font-bold ${t.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {t.type === 'Income' ? '+' : '-'}{settings.currency}{t.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'driver' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase">
                  <th className="p-3">Driver ID</th>
                  <th className="p-3">Driver Name</th>
                  <th className="p-3">Mobile</th>
                  <th className="p-3">Licence Number</th>
                  <th className="p-3">Daily Wage</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {drivers.map(d => (
                  <tr key={d.id}>
                    <td className="p-3 font-mono font-semibold text-blue-600">{d.id}</td>
                    <td className="p-3 font-medium text-slate-800 dark:text-slate-200">{d.driverName}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">{d.mobileNumber}</td>
                    <td className="p-3 font-mono text-slate-600 dark:text-slate-400">{d.drivingLicenceNumber}</td>
                    <td className="p-3 text-slate-800 dark:text-slate-200">{settings.currency}{d.salaryOrDailyPayment}</td>
                    <td className="p-3 text-right"><span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full text-xs">{d.availabilityStatus}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'vehicle' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase">
                  <th className="p-3">Vehicle ID</th>
                  <th className="p-3">Vehicle Name</th>
                  <th className="p-3">Registration</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Fuel</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {vehicles.map(v => (
                  <tr key={v.id}>
                    <td className="p-3 font-mono font-semibold text-blue-600">{v.id}</td>
                    <td className="p-3 font-medium text-slate-800 dark:text-slate-200">{v.vehicleName}</td>
                    <td className="p-3 font-mono text-slate-600 dark:text-slate-400">{v.registrationNumber}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">{v.category}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">{v.fuelType}</td>
                    <td className="p-3 text-right"><span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs">{v.availabilityStatus}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
