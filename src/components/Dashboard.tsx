import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { VehicleVisual } from './VehicleVisual';
import {
  Calendar,
  Shield,
  Car,
  IndianRupee,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Plus,
  CheckCircle2,
  XCircle,
  Navigation,
  Radio,
  CheckSquare,
  Square,
  Sparkles,
  FileText,
  Receipt,
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const {
    bookings,
    drivers,
    vehicles,
    transactions,
    settings,
    platformMode,
    setActiveTab,
    openMapModal,
    openWhatsAppModal,
    addBooking,
    addTransaction,
  } = useApp();

  const [showNewBookingModal, setShowNewBookingModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [bookingError, setBookingError] = useState('');

  const [newBookingData, setNewBookingData] = useState({
    travelDate: new Date().toISOString().split('T')[0],
    pickupTime: '09:00 AM',
    driverId: drivers[0]?.id || '',
    vehicleId: vehicles[0]?.id || '',
    pickupAddress: '',
    dropAddress: '',
    multipleStops: '',
    tripType: 'Outstation' as const,
    totalKilometres: 150,
    bookingAmount: 3500,
    advancePayment: 1000,
    paymentStatus: 'Pending' as 'Pending' | 'Given',
    bookingStatus: 'Confirmed' as 'Pending' | 'Confirmed' | 'Driver Assigned' | 'Ongoing' | 'Completed' | 'Cancelled',
    notes: '',
  });

  const [paymentData, setPaymentData] = useState({
    bookingId: bookings[0]?.id || '',
    amount: 1000,
    paymentMethod: 'UPI' as const,
    notes: 'Remaining payment collection',
  });

  const [expenseData, setExpenseData] = useState({
    amount: 1200,
    category: 'Fuel' as const,
    paymentMethod: 'Cash' as const,
    notes: 'Diesel refill for vehicle',
  });

  const totalBookings = bookings.length;
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysBookings = bookings.filter(b => b.travelDate === todayStr).length;
  const ongoingBookings = bookings.filter(b => b.bookingStatus === 'Ongoing').length;
  const completedBookings = bookings.filter(b => b.bookingStatus === 'Completed').length;

  const totalEarnings = transactions.filter(t => t.type === 'Income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'Expense').reduce((acc, t) => acc + t.amount, 0);
  const pendingPayments = bookings.reduce((acc, b) => acc + b.remainingPayment, 0);
  const netProfit = totalEarnings - totalExpenses;

  const monthsList = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentMonthIdx = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlySeries = Array.from({ length: 6 }, (_, i) => {
    const monthNum = (currentMonthIdx - 5 + i + 12) % 12;
    const yearOffset = currentMonthIdx - 5 + i < 0 ? currentYear - 1 : currentYear;
    const prefix = `${yearOffset}-${String(monthNum + 1).padStart(2, '0')}`;
    const income = transactions
      .filter(t => t.type === 'Income' && t.date?.startsWith(prefix))
      .reduce((acc, t) => acc + t.amount, 0);
    const expense = transactions
      .filter(t => t.type === 'Expense' && t.date?.startsWith(prefix))
      .reduce((acc, t) => acc + t.amount, 0);
    return { label: monthsList[monthNum], income, expense };
  });
  const maxChartVal = Math.max(...monthlySeries.flatMap(m => [m.income, m.expense]), 1000);

  // Live expense breakdown for Donut Chart
  const fuelExp = transactions.filter(t => t.type === 'Expense' && t.category === 'Fuel').reduce((a, t) => a + t.amount, 0);
  const maintExp = transactions
    .filter(t => t.type === 'Expense' && (t.category === 'Maintenance' || t.category === 'Repair'))
    .reduce((a, t) => a + t.amount, 0);
  const otherExp = Math.max(0, totalExpenses - fuelExp - maintExp);
  const expSum = Math.max(totalExpenses, 1);
  const fuelPct = Math.round((fuelExp / expSum) * 100);
  const maintPct = Math.round((maintExp / expSum) * 100);
  const otherPct = Math.max(0, 100 - fuelPct - maintPct);

  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const conflict = bookings.find(
      b =>
        b.travelDate === newBookingData.travelDate &&
        b.bookingStatus !== 'Cancelled' &&
        b.bookingStatus !== 'Completed' &&
        ((newBookingData.driverId && b.driverId === newBookingData.driverId) ||
          (newBookingData.vehicleId && b.vehicleId === newBookingData.vehicleId))
    );
    if (conflict) {
      setBookingError(
        `Double booking prevented: Selected driver or vehicle is already assigned to ${conflict.id} on ${newBookingData.travelDate}.`
      );
      return;
    }

    setBookingError('');
    addBooking({
      bookingDate: new Date().toISOString().split('T')[0],
      travelDate: newBookingData.travelDate,
      pickupTime: newBookingData.pickupTime,
      driverId: newBookingData.driverId,
      vehicleId: newBookingData.vehicleId,
      pickupAddress: newBookingData.pickupAddress || 'City Center',
      dropAddress: newBookingData.dropAddress || 'Destination',
      multipleStops: newBookingData.multipleStops,
      tripType: newBookingData.tripType,
      totalKilometres: Number(newBookingData.totalKilometres),
      bookingAmount: Number(newBookingData.bookingAmount),
      advancePayment: newBookingData.paymentStatus === 'Given' ? Number(newBookingData.bookingAmount) : Number(newBookingData.advancePayment),
      paymentStatus: newBookingData.paymentStatus,
      bookingStatus: newBookingData.bookingStatus,
      notes: newBookingData.notes,
    });
    setShowNewBookingModal(false);
  };

  const handleReceivePayment = (e: React.FormEvent) => {
    e.preventDefault();
    addTransaction({
      date: new Date().toISOString().split('T')[0],
      bookingId: paymentData.bookingId,
      type: 'Income',
      category: 'Remaining Payment',
      amount: Number(paymentData.amount),
      paymentMethod: paymentData.paymentMethod,
      notes: paymentData.notes,
    });
    setShowPaymentModal(false);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    addTransaction({
      date: new Date().toISOString().split('T')[0],
      type: 'Expense',
      category: expenseData.category,
      amount: Number(expenseData.amount),
      paymentMethod: expenseData.paymentMethod,
      notes: expenseData.notes,
    });
    setShowExpenseModal(false);
  };

  function renderModals() {
    return (
      <>
        {showNewBookingModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="bg-[#1D63ED] text-white px-6 py-4 flex items-center justify-between">
                <h3 className="font-bold text-lg">Create New Car Booking</h3>
                <button onClick={() => setShowNewBookingModal(false)} className="p-1 hover:bg-white/20 rounded-lg">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleCreateBooking} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                {bookingError && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-700 dark:text-rose-300 font-medium">
                    {bookingError}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Travel Date</label>
                    <input
                      type="date"
                      required
                      value={newBookingData.travelDate}
                      onChange={e => setNewBookingData({ ...newBookingData, travelDate: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Pickup Time</label>
                    <input
                      type="text"
                      required
                      value={newBookingData.pickupTime}
                      onChange={e => setNewBookingData({ ...newBookingData, pickupTime: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Car (Vehicle)</label>
                    <select
                      value={newBookingData.vehicleId}
                      onChange={e => setNewBookingData({ ...newBookingData, vehicleId: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                    >
                      {vehicles.map(v => (
                        <option key={v.id} value={v.id}>
                          {v.vehicleName} ({v.registrationNumber})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Driver</label>
                    <select
                      value={newBookingData.driverId}
                      onChange={e => setNewBookingData({ ...newBookingData, driverId: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                    >
                      {drivers.map(d => (
                        <option key={d.id} value={d.id}>
                          {d.driverName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {(() => {
                  const selectedCar = vehicles.find(v => v.id === newBookingData.vehicleId);
                  if (!selectedCar) return null;
                  return (
                    <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-16 h-10 rounded-lg overflow-hidden border border-blue-200 dark:border-blue-800 shrink-0 bg-white">
                          <VehicleVisual imageUrl={selectedCar.vehicleImage} category={selectedCar.category} name={selectedCar.vehicleName} />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {selectedCar.vehicleName} · <span className="font-mono text-[#1D63ED]">{selectedCar.registrationNumber}</span>
                          </div>
                          <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                            {selectedCar.model} · {selectedCar.seatingCapacity} Seater · {selectedCar.fuelType}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                          selectedCar.availabilityStatus === 'Available'
                            ? 'bg-emerald-100 text-[#16A34A]'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {selectedCar.availabilityStatus}
                      </span>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Pickup Address</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Andheri West, Mumbai"
                      value={newBookingData.pickupAddress}
                      onChange={e => setNewBookingData({ ...newBookingData, pickupAddress: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Drop Address</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Pune City Center"
                      value={newBookingData.dropAddress}
                      onChange={e => setNewBookingData({ ...newBookingData, dropAddress: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Trip Type</label>
                    <select
                      value={newBookingData.tripType}
                      onChange={e => setNewBookingData({ ...newBookingData, tripType: e.target.value as any })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                    >
                      <option value="Local (8hrs/80km)">Local (8hrs/80km)</option>
                      <option value="Outstation">Outstation</option>
                      <option value="Airport Transfer">Airport Transfer</option>
                      <option value="Round Trip">Round Trip</option>
                      <option value="One Way Drop">One Way Drop</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Total KM</label>
                    <input
                      type="number"
                      value={newBookingData.totalKilometres}
                      onChange={e => setNewBookingData({ ...newBookingData, totalKilometres: Number(e.target.value) })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Amount (₹)</label>
                    <input
                      type="number"
                      value={newBookingData.bookingAmount}
                      onChange={e => setNewBookingData({ ...newBookingData, bookingAmount: Number(e.target.value) })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Advance Payment (₹)</label>
                    <input
                      type="number"
                      value={newBookingData.advancePayment}
                      onChange={e => {
                        const adv = Number(e.target.value);
                        setNewBookingData({
                          ...newBookingData,
                          advancePayment: adv,
                          paymentStatus: adv >= newBookingData.bookingAmount ? 'Given' : 'Pending',
                        });
                      }}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Booking Status</label>
                    <select
                      value={newBookingData.bookingStatus}
                      onChange={e => setNewBookingData({ ...newBookingData, bookingStatus: e.target.value as any })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Driver Assigned">Driver Assigned</option>
                      <option value="Ongoing">Ongoing</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Payment Status</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setNewBookingData({
                          ...newBookingData,
                          paymentStatus: 'Pending',
                          advancePayment:
                            newBookingData.advancePayment >= newBookingData.bookingAmount ? 0 : newBookingData.advancePayment,
                        })
                      }
                      className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                        newBookingData.paymentStatus === 'Pending'
                          ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {newBookingData.paymentStatus === 'Pending' ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                      <span>Payment Pending</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setNewBookingData({
                          ...newBookingData,
                          paymentStatus: 'Given',
                          advancePayment: newBookingData.bookingAmount,
                        })
                      }
                      className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                        newBookingData.paymentStatus === 'Given'
                          ? 'bg-[#16A34A] text-white border-[#16A34A] shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {newBookingData.paymentStatus === 'Given' ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                      <span>Payment Given</span>
                    </button>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowNewBookingModal(false)}
                    className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#1D63ED] hover:bg-[#1552CC] text-white rounded-xl font-medium text-sm shadow-md"
                  >
                    Save Booking
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showPaymentModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="bg-[#16A34A] text-white px-6 py-4 flex items-center justify-between">
                <h3 className="font-bold text-lg">Receive Payment</h3>
                <button onClick={() => setShowPaymentModal(false)} className="p-1 hover:bg-white/20 rounded-lg">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleReceivePayment} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Select Booking</label>
                  <select
                    value={paymentData.bookingId}
                    onChange={e => setPaymentData({ ...paymentData, bookingId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  >
                    {bookings.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.id} - Rem: ₹{b.remainingPayment}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={paymentData.amount}
                    onChange={e => setPaymentData({ ...paymentData, amount: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Payment Method</label>
                  <select
                    value={paymentData.paymentMethod}
                    onChange={e => setPaymentData({ ...paymentData, paymentMethod: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Card">Card</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Notes</label>
                  <input
                    type="text"
                    value={paymentData.notes}
                    onChange={e => setPaymentData({ ...paymentData, notes: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowPaymentModal(false)}
                    className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#16A34A] hover:bg-[#15803D] text-white rounded-xl font-medium text-sm shadow-md"
                  >
                    Record Payment
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showExpenseModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="bg-rose-600 text-white px-6 py-4 flex items-center justify-between">
                <h3 className="font-bold text-lg">Add Business Expense</h3>
                <button onClick={() => setShowExpenseModal(false)} className="p-1 hover:bg-white/20 rounded-lg">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddExpense} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Expense Category</label>
                  <select
                    value={expenseData.category}
                    onChange={e => setExpenseData({ ...expenseData, category: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  >
                    <option value="Fuel">Fuel</option>
                    <option value="Driver Payment">Driver Payment</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Repair">Repair</option>
                    <option value="Toll">Toll</option>
                    <option value="Parking">Parking</option>
                    <option value="Insurance">Insurance</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={expenseData.amount}
                    onChange={e => setExpenseData({ ...expenseData, amount: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Payment Method</label>
                  <select
                    value={expenseData.paymentMethod}
                    onChange={e => setExpenseData({ ...expenseData, paymentMethod: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Card">Card</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Notes</label>
                  <input
                    type="text"
                    value={expenseData.notes}
                    onChange={e => setExpenseData({ ...expenseData, notes: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowExpenseModal(false)}
                    className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-medium text-sm shadow-md"
                  >
                    Save Expense
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </>
    );
  }

  // Android Mobile Dashboard Layout matching attached reference Phone screen 2
  if (platformMode === 'android') {
    const bars = [48, 72, 62, 86, 100];
    return (
      <div className="flex-1 overflow-y-auto bg-[#F1F5FA] dark:bg-slate-950 p-4 space-y-3.5 pb-24 relative">
        {/* Top Full-Width Blue Hero Card */}
        <div className="bg-gradient-to-br from-[#1D63ED] to-[#1552CC] text-white p-4 rounded-2xl shadow-md shadow-blue-600/20 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-xs font-medium text-blue-100">Total Bookings</div>
              <div className="text-3xl font-extrabold leading-tight tabular-nums">{totalBookings}</div>
            </div>
          </div>
          <div className="text-right text-xs text-blue-100 space-y-0.5 tabular-nums">
            <div className="font-semibold text-white">{ongoingBookings} Ongoing</div>
            <div>{completedBookings} Completed</div>
          </div>
        </div>

        {/* 2x2 White Metric Cards */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setActiveTab('bookings')}
            className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs text-left flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#1D63ED] flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Today&apos;s Bookings</div>
              <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">{todaysBookings}</div>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('vehicles')}
            className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs text-left flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#1D63ED] flex items-center justify-center shrink-0">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Total Cars</div>
              <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">{vehicles.length}</div>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('drivers')}
            className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs text-left flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#1D63ED] flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Active Drivers</div>
              <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">{drivers.length}</div>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('money')}
            className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs text-left flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-[#16A34A] flex items-center justify-center shrink-0">
              <IndianRupee className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-slate-500">Total Income</div>
              <div className="text-base font-extrabold text-slate-900 dark:text-slate-100 tabular-nums truncate">
                {settings.currency}{totalEarnings.toLocaleString('en-IN')}
              </div>
            </div>
          </button>
        </div>

        {/* Monthly Revenue Card with Mini Blue Bars */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Monthly Revenue</div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
                {settings.currency}{totalEarnings.toLocaleString('en-IN')}
              </span>
              <span className="text-xs font-bold text-[#16A34A] tabular-nums">
                Net {settings.currency}{netProfit.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex items-end gap-1.5 h-11 shrink-0" aria-hidden="true">
            {bars.map((h, i) => (
              <span
                key={i}
                style={{ height: `${Math.round((h / 100) * 40)}px` }}
                className="w-2.5 rounded-t-sm bg-[#1D63ED]"
              />
            ))}
          </div>
        </div>

        {/* Quick Actions Strip */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => openWhatsAppModal('welcome_customer')}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-[#16A34A] text-[11px] font-bold flex items-center justify-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Welcome</span>
          </button>
          <button
            onClick={() => setShowPaymentModal(true)}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-[#1D63ED] text-[11px] font-bold flex items-center justify-center gap-1"
          >
            <IndianRupee className="w-3.5 h-3.5" />
            <span>Payment</span>
          </button>
          <button
            onClick={() => setShowExpenseModal(true)}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-rose-600 text-[11px] font-bold flex items-center justify-center gap-1"
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Expense</span>
          </button>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Recent Bookings</h3>
            <button onClick={() => setActiveTab('bookings')} className="text-xs font-semibold text-[#1D63ED] flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2.5">
            {bookings.slice(0, 3).map(b => {
              const vehicle = vehicles.find(v => v.id === b.vehicleId);
              return (
                <div
                  key={b.id}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-2"
                >
                  <button onClick={() => setActiveTab('bookings')} className="flex items-center gap-2.5 flex-1 min-w-0 text-left">
                    <div className="w-12 h-9 rounded-lg overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 bg-white">
                      <VehicleVisual
                        imageUrl={b.carPhoto || vehicle?.vehicleImage}
                        category={vehicle?.category || 'Sedan'}
                        name={vehicle?.vehicleName || 'Car'}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">{b.id}</span>
                        <span className="text-[11px] font-semibold text-[#16A34A]">{b.bookingStatus}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {vehicle?.vehicleName || 'Car'} · {b.travelDate}, {b.pickupTime}
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openWhatsAppModal('booking_details', b)}
                      className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#1D63ED]"
                      title="Send Booking Details"
                    >
                      <FileText className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openWhatsAppModal('receipt', b)}
                      className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-[#16A34A]"
                      title="Send Receipt"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Floating + FAB */}
        <button
          onClick={() => {
            setBookingError('');
            setShowNewBookingModal(true);
          }}
          className="fixed bottom-20 right-5 md:absolute md:bottom-20 md:right-4 z-30 w-12 h-12 rounded-full bg-[#1D63ED] hover:bg-[#1552CC] text-white shadow-lg shadow-blue-600/35 flex items-center justify-center"
          title="New Booking"
        >
          <Plus className="w-6 h-6" />
        </button>

        {renderModals()}
      </div>
    );
  }

  // Windows Desktop Dashboard Layout matching attached reference bottom-left screen
  const windowsKpis = [
    { label: 'Total Bookings', value: totalBookings, icon: Calendar, badgeBg: 'bg-[#1D63ED] text-white' },
    { label: 'Total Cars', value: vehicles.length, icon: Car, badgeBg: 'bg-[#16A34A] text-white' },
    { label: 'Ongoing Trips', value: ongoingBookings, icon: Radio, badgeBg: 'bg-sky-600 text-white' },
    { label: 'Active Drivers', value: drivers.length, icon: Shield, badgeBg: 'bg-cyan-600 text-white' },
    { label: 'Total Income', value: `${settings.currency}${totalEarnings.toLocaleString('en-IN')}`, icon: IndianRupee, badgeBg: 'bg-amber-500 text-white' },
    { label: 'Net Profit', value: `${settings.currency}${netProfit.toLocaleString('en-IN')}`, icon: TrendingUp, badgeBg: 'bg-[#16A34A] text-white' },
  ];

  // SVG Line Chart coordinates for Revenue Overview
  const chartW = 420;
  const chartH = 165;
  const linePts = monthlySeries.map((m, idx) => ({
    x: 24 + (idx * (chartW - 48)) / (monthlySeries.length - 1),
    y: chartH - 22 - (m.income / maxChartVal) * (chartH - 42),
    ...m,
  }));
  const linePath = linePts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${linePts[linePts.length - 1].x} ${chartH - 18} L ${linePts[0].x} ${chartH - 18} Z`;

  // Donut Ring SVG math (radius = 44, circumference = ~276.46)
  const r = 44;
  const circ = 2 * Math.PI * r;
  const fuelLen = (fuelPct / 100) * circ;
  const maintLen = (maintPct / 100) * circ;
  const otherLen = (otherPct / 100) * circ;

  return (
    <div className="flex-1 overflow-y-auto bg-[#F1F5FA] dark:bg-slate-950 p-5 md:p-7 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Dashboard</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Welcome to {settings.businessName} · Today&apos;s bookings: {todaysBookings} · Pending payments:{' '}
            <span className="font-semibold text-amber-600 tabular-nums">
              {settings.currency}{pendingPayments.toLocaleString('en-IN')}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => openWhatsAppModal('welcome_customer')}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold rounded-xl shadow-xs transition-all text-xs whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            <span>Welcome Customer</span>
          </button>
          <button
            onClick={() => {
              setBookingError('');
              setShowNewBookingModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#1D63ED] hover:bg-[#1552CC] text-white font-semibold rounded-xl shadow-sm transition-all text-xs whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Booking</span>
          </button>
        </div>
      </div>

      {/* Single Horizontal Strip of 6 KPI Cards matching reference */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {windowsKpis.map(card => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5"
            >
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${card.badgeBg}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{card.label}</div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100 tabular-nums truncate mt-0.5">
                  {card.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3-Panel Analytics & Upcoming Bookings Row matching bottom-left Windows reference */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Revenue Overview Line Chart (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">Revenue Overview</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Completed trips: <span className="font-semibold text-[#16A34A] tabular-nums">{completedBookings}</span>
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
              6 Months
            </span>
          </div>

          <div className="relative">
            {hoveredMonth !== null && (
              <div className="mb-2 px-3 py-1.5 rounded-xl bg-[#0B2A6F] text-white text-[11px] flex items-center justify-between">
                <span className="font-semibold">{monthlySeries[hoveredMonth].label} 2026</span>
                <span className="tabular-nums">
                  Income: {settings.currency}{monthlySeries[hoveredMonth].income.toLocaleString('en-IN')} · Expense: {settings.currency}
                  {monthlySeries[hoveredMonth].expense.toLocaleString('en-IN')}
                </span>
              </div>
            )}

            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-44 overflow-visible">
              <defs>
                <linearGradient id="winAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1D63ED" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#1D63ED" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              {[0.25, 0.5, 0.75, 1].map((g, i) => (
                <line
                  key={i}
                  x1="16"
                  x2={chartW - 12}
                  y1={chartH - 18 - g * (chartH - 42)}
                  y2={chartH - 18 - g * (chartH - 42)}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeDasharray="3 3"
                />
              ))}
              <path d={areaPath} fill="url(#winAreaGrad)" />
              <path d={linePath} fill="none" stroke="#1D63ED" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              {linePts.map((p, idx) => (
                <g key={p.label} onMouseEnter={() => setHoveredMonth(idx)} onMouseLeave={() => setHoveredMonth(null)} className="cursor-pointer">
                  <circle cx={p.x} cy={p.y} r="4.5" fill="#FFFFFF" stroke="#1D63ED" strokeWidth="2.5" />
                  <text x={p.x} y={chartH - 2} textAnchor="middle" className="fill-slate-400 text-[11px]">
                    {p.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Expense Breakdown Donut Chart (3 cols) */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-5 flex flex-col justify-between">
          <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">Expense Breakdown</h3>

          <div className="flex items-center justify-center my-3 relative">
            <svg viewBox="0 0 120 120" className="w-36 h-36 -rotate-90">
              <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="14" className="text-slate-100 dark:text-slate-800" />
              <circle
                cx="60"
                cy="60"
                r={r}
                fill="none"
                stroke="#1D63ED"
                strokeWidth="14"
                strokeDasharray={`${fuelLen} ${circ}`}
                strokeDashoffset={0}
              />
              <circle
                cx="60"
                cy="60"
                r={r}
                fill="none"
                stroke="#16A34A"
                strokeWidth="14"
                strokeDasharray={`${maintLen} ${circ}`}
                strokeDashoffset={-fuelLen}
              />
              <circle
                cx="60"
                cy="60"
                r={r}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="14"
                strokeDasharray={`${otherLen} ${circ}`}
                strokeDashoffset={-(fuelLen + maintLen)}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <div className="text-sm font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
                {settings.currency}{totalExpenses.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-400">Total</div>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1D63ED]" />
                Fuel
              </span>
              <span className="font-bold tabular-nums text-slate-900 dark:text-slate-100">{fuelPct}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" />
                Maintenance
              </span>
              <span className="font-bold tabular-nums text-slate-900 dark:text-slate-100">{maintPct}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Others
              </span>
              <span className="font-bold tabular-nums text-slate-900 dark:text-slate-100">{otherPct}%</span>
            </div>
          </div>
        </div>

        {/* Upcoming & Recent Bookings Panel (4 cols) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">Upcoming Bookings</h3>
              <button
                onClick={() => setActiveTab('bookings')}
                className="text-xs font-semibold text-[#1D63ED] hover:underline flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3">
              {bookings.slice(0, 4).map(b => {
                const vehicle = vehicles.find(v => v.id === b.vehicleId);
                return (
                  <div
                    key={b.id}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50/50 dark:hover:bg-slate-800 transition-colors flex items-center justify-between gap-2.5"
                  >
                    <button onClick={() => setActiveTab('bookings')} className="flex items-center gap-2.5 min-w-0 flex-1 text-left">
                      <div className="w-12 h-9 rounded-lg overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 bg-white">
                        <VehicleVisual
                          imageUrl={b.carPhoto || vehicle?.vehicleImage}
                          category={vehicle?.category || 'Sedan'}
                          name={vehicle?.vehicleName || 'Car'}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
                          {vehicle?.vehicleName || b.id}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate tabular-nums">
                          {b.travelDate} · {b.pickupTime}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                          b.bookingStatus === 'Completed'
                            ? 'bg-emerald-50 text-[#16A34A]'
                            : b.bookingStatus === 'Ongoing'
                              ? 'bg-[#1D63ED] text-white'
                              : 'bg-blue-50 text-[#1D63ED]'
                        }`}
                      >
                        {b.bookingStatus}
                      </span>
                      <button
                        type="button"
                        onClick={() => openWhatsAppModal('booking_details', b)}
                        className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#1D63ED] hover:bg-blue-100"
                        title="Send Booking Details"
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openWhatsAppModal('receipt', b)}
                        className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-[#16A34A] hover:bg-emerald-100"
                        title="Send Receipt"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Operations Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              setBookingError('');
              setShowNewBookingModal(true);
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-[#1D63ED] text-xs font-semibold hover:bg-blue-100 transition-colors"
          >
            <Calendar className="w-4 h-4" />
            <span>New Booking</span>
          </button>
          <button
            onClick={() => setActiveTab('vehicles')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-[#16A34A] text-xs font-semibold hover:bg-emerald-100 transition-colors"
          >
            <Car className="w-4 h-4" />
            <span>Car Details</span>
          </button>
          <button
            onClick={() => setActiveTab('drivers')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-700 text-xs font-semibold hover:bg-purple-100 transition-colors"
          >
            <Shield className="w-4 h-4" />
            <span>Drivers</span>
          </button>
          <button
            onClick={() => setShowPaymentModal(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-700 text-xs font-semibold hover:bg-teal-100 transition-colors"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Receive Payment</span>
          </button>
          <button
            onClick={() => setShowExpenseModal(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 text-xs font-semibold hover:bg-rose-100 transition-colors"
          >
            <TrendingDown className="w-4 h-4" />
            <span>Add Expense</span>
          </button>
        </div>

        {vehicles[0] && (
          <button
            onClick={() => openMapModal(vehicles[0], drivers[0])}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D63ED] hover:underline"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Live Fleet Map ({vehicles.filter(v => v.availabilityStatus === 'Available').length}/{vehicles.length} ready)</span>
          </button>
        )}
      </div>

      {renderModals()}
    </div>
  );
};
