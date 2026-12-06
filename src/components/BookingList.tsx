import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Booking, BookingStatus, PaymentStatus } from '../types';
import { VehicleVisual } from './VehicleVisual';
import {
  Calendar,
  Search,
  Plus,
  Edit3,
  Trash2,
  Copy,
  MessageSquare,
  XCircle,
  MapPin,
  Phone,
  Car,
  Shield,
  IndianRupee,
  Route,
  CheckCircle2,
  Radio,
  Clock,
  CheckSquare,
  Square,
  Sparkles,
  Receipt,
  FileText,
  Eye,
  ImagePlus,
  SlidersHorizontal,
  FileSpreadsheet,
  ArrowLeft,
  ArrowRight,
  HardDrive,
} from 'lucide-react';

export const BookingList: React.FC = () => {
  const {
    bookings,
    drivers,
    vehicles,
    addBooking,
    updateBooking,
    deleteBooking,
    duplicateBooking,
    openWhatsAppModal,
    openExcelSyncModal,
    excelSyncState,
    settings,
    platformMode,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [paymentFilter, setPaymentFilter] = useState<'All' | PaymentStatus>('All');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    travelDate: new Date().toISOString().split('T')[0],
    pickupTime: '09:00 AM',
    driverId: drivers[0]?.id || '',
    vehicleId: vehicles[0]?.id || '',
    pickupAddress: '',
    dropAddress: '',
    multipleStops: '',
    tripType: 'Outstation' as any,
    totalKilometres: 150,
    bookingAmount: 4500,
    advancePayment: 1500,
    paymentStatus: 'Pending' as PaymentStatus,
    bookingStatus: 'Confirmed' as BookingStatus,
    carPhoto: vehicles[0]?.vehicleImage || '',
    notes: '',
  });

  const handleOpenCreate = () => {
    setEditingBooking(null);
    setFormError('');
    setFormData({
      travelDate: new Date().toISOString().split('T')[0],
      pickupTime: '09:00 AM',
      driverId: drivers[0]?.id || '',
      vehicleId: vehicles[0]?.id || '',
      pickupAddress: '',
      dropAddress: '',
      multipleStops: '',
      tripType: 'Outstation',
      totalKilometres: 150,
      bookingAmount: 4500,
      advancePayment: 1500,
      paymentStatus: 'Pending',
      bookingStatus: 'Confirmed',
      carPhoto: vehicles[0]?.vehicleImage || '',
      notes: '',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (b: Booking) => {
    setEditingBooking(b);
    setFormError('');
    const matchedVeh = vehicles.find(v => v.id === b.vehicleId);
    setFormData({
      travelDate: b.travelDate,
      pickupTime: b.pickupTime,
      driverId: b.driverId || '',
      vehicleId: b.vehicleId || '',
      pickupAddress: b.pickupAddress,
      dropAddress: b.dropAddress,
      multipleStops: b.multipleStops || '',
      tripType: b.tripType,
      totalKilometres: b.totalKilometres,
      bookingAmount: b.bookingAmount,
      advancePayment: b.advancePayment,
      paymentStatus: b.paymentStatus ?? (b.remainingPayment === 0 ? 'Given' : 'Pending'),
      bookingStatus: b.bookingStatus,
      carPhoto: b.carPhoto || matchedVeh?.vehicleImage || '',
      notes: b.notes || '',
    });
    setShowModal(true);
  };

  const handleCarPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData(prev => ({ ...prev, carPhoto: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.bookingStatus !== 'Cancelled' && formData.bookingStatus !== 'Completed') {
      const conflict = bookings.find(
        b =>
          b.id !== editingBooking?.id &&
          b.travelDate === formData.travelDate &&
          b.bookingStatus !== 'Cancelled' &&
          b.bookingStatus !== 'Completed' &&
          ((formData.driverId && b.driverId === formData.driverId) ||
            (formData.vehicleId && b.vehicleId === formData.vehicleId))
      );
      if (conflict) {
        setFormError(
          `Double booking prevented: Selected driver or vehicle is already assigned to ${conflict.id} on ${formData.travelDate}.`
        );
        return;
      }
    }

    setFormError('');
    if (editingBooking) {
      updateBooking(editingBooking.id, {
        travelDate: formData.travelDate,
        pickupTime: formData.pickupTime,
        driverId: formData.driverId,
        vehicleId: formData.vehicleId,
        pickupAddress: formData.pickupAddress,
        dropAddress: formData.dropAddress,
        multipleStops: formData.multipleStops,
        tripType: formData.tripType,
        totalKilometres: Number(formData.totalKilometres),
        bookingAmount: Number(formData.bookingAmount),
        advancePayment: formData.paymentStatus === 'Given' ? Number(formData.bookingAmount) : Number(formData.advancePayment),
        paymentStatus: formData.paymentStatus,
        bookingStatus: formData.bookingStatus,
        carPhoto: formData.carPhoto,
        notes: formData.notes,
      });
    } else {
      addBooking({
        bookingDate: new Date().toISOString().split('T')[0],
        travelDate: formData.travelDate,
        pickupTime: formData.pickupTime,
        driverId: formData.driverId,
        vehicleId: formData.vehicleId,
        pickupAddress: formData.pickupAddress,
        dropAddress: formData.dropAddress,
        multipleStops: formData.multipleStops,
        tripType: formData.tripType,
        totalKilometres: Number(formData.totalKilometres),
        bookingAmount: Number(formData.bookingAmount),
        advancePayment: formData.paymentStatus === 'Given' ? Number(formData.bookingAmount) : Number(formData.advancePayment),
        paymentStatus: formData.paymentStatus,
        bookingStatus: formData.bookingStatus,
        carPhoto: formData.carPhoto,
        notes: formData.notes,
      });
    }
    setShowModal(false);
  };

  const filteredBookings = bookings.filter(b => {
    const vehicle = vehicles.find(v => v.id === b.vehicleId);
    const driver = drivers.find(d => d.id === b.driverId);
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      b.id.toLowerCase().includes(q) ||
      b.pickupAddress.toLowerCase().includes(q) ||
      b.dropAddress.toLowerCase().includes(q) ||
      (vehicle && (vehicle.vehicleName.toLowerCase().includes(q) || vehicle.registrationNumber.toLowerCase().includes(q))) ||
      (driver && driver.driverName.toLowerCase().includes(q));

    const effectivePayment: PaymentStatus = b.paymentStatus ?? (b.remainingPayment === 0 ? 'Given' : 'Pending');
    const matchesStatus = statusFilter === 'All' || b.bookingStatus === statusFilter;
    const matchesPayment = paymentFilter === 'All' || effectivePayment === paymentFilter;
    const matchesDate = !dateFilter || b.travelDate === dateFilter;
    return matchesSearch && matchesStatus && matchesPayment && matchesDate;
  });

  const ongoingCount = bookings.filter(b => b.bookingStatus === 'Ongoing').length;
  const completedCount = bookings.filter(b => b.bookingStatus === 'Completed').length;
  const upcomingCount = bookings.filter(
    b => b.bookingStatus === 'Pending' || b.bookingStatus === 'Confirmed' || b.bookingStatus === 'Driver Assigned'
  ).length;
  const payPendingCount = bookings.filter(b => (b.paymentStatus ?? (b.remainingPayment === 0 ? 'Given' : 'Pending')) === 'Pending').length;
  const payGivenCount = bookings.filter(b => (b.paymentStatus ?? (b.remainingPayment === 0 ? 'Given' : 'Pending')) === 'Given').length;

  const renderBookingFormModal = () => {
    if (!showModal) return null;

    if (platformMode === 'android') {
      const selectedCar = vehicles.find(v => v.id === formData.vehicleId);
      return (
        <div className="absolute inset-0 z-40 bg-[#F1F5FA] dark:bg-slate-950 flex flex-col overflow-hidden">
          {/* Android Screen 4 Blue Header */}
          <div className="bg-[#1D63ED] text-white px-4 h-14 flex items-center justify-between shrink-0 shadow-xs">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 -ml-1.5 rounded-xl hover:bg-white/15"
                aria-label="Back to Bookings"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h3 className="font-bold text-base">
                {editingBooking ? `Edit ${editingBooking.id}` : 'New Booking'}
              </h3>
            </div>
            <span className="text-[11px] font-semibold bg-white/15 px-2.5 py-1 rounded-lg">
              {formData.bookingStatus}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 pb-6">
              {formError && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-700 dark:text-rose-300 font-medium">
                  {formError}
                </div>
              )}

              {/* Section 1: Car Details & Photo (replacing Customer Details per user request) */}
              <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                  <Car className="w-4 h-4 text-[#1D63ED]" />
                  <span>Car Details &amp; Photo</span>
                </div>
                <select
                  value={formData.vehicleId}
                  onChange={e => {
                    const nextVeh = vehicles.find(v => v.id === e.target.value);
                    setFormData({
                      ...formData,
                      vehicleId: e.target.value,
                      carPhoto: nextVeh?.vehicleImage || formData.carPhoto,
                    });
                  }}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-100"
                >
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.vehicleName} ({v.registrationNumber})
                    </option>
                  ))}
                </select>
                {selectedCar && (
                  <div className="flex items-center justify-between gap-2.5 p-2 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-16 h-11 rounded-lg overflow-hidden border border-blue-200 shrink-0 bg-white">
                        <VehicleVisual
                          imageUrl={formData.carPhoto || selectedCar.vehicleImage}
                          category={selectedCar.category}
                          name={selectedCar.vehicleName}
                        />
                      </div>
                      <div className="text-[11px] min-w-0">
                        <div className="font-bold text-slate-900 dark:text-slate-100 truncate">
                          {selectedCar.vehicleName}
                        </div>
                        <div className="text-[#1D63ED] font-mono truncate">{selectedCar.registrationNumber}</div>
                      </div>
                    </div>
                    <label className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-blue-200 text-[#1D63ED] text-[11px] font-semibold cursor-pointer shrink-0">
                      Photo
                      <input type="file" accept="image/*" onChange={handleCarPhotoUpload} className="hidden" />
                    </label>
                  </div>
                )}
              </div>

              {/* Section 2: Trip Details */}
              <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                  <MapPin className="w-4 h-4 text-[#1D63ED]" />
                  <span>Trip Details</span>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Pickup Address *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter pickup location"
                    value={formData.pickupAddress}
                    onChange={e => setFormData({ ...formData, pickupAddress: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Drop Address *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter drop location"
                    value={formData.dropAddress}
                    onChange={e => setFormData({ ...formData, dropAddress: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">Travel Date *</label>
                    <input
                      type="date"
                      required
                      value={formData.travelDate}
                      onChange={e => setFormData({ ...formData, travelDate: e.target.value })}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">Pickup Time *</label>
                    <input
                      type="text"
                      required
                      value={formData.pickupTime}
                      onChange={e => setFormData({ ...formData, pickupTime: e.target.value })}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={formData.tripType}
                    onChange={e => setFormData({ ...formData, tripType: e.target.value as any })}
                    className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  >
                    <option value="Local (8hrs/80km)">Local (8hrs/80km)</option>
                    <option value="Outstation">Outstation</option>
                    <option value="Airport Transfer">Airport Transfer</option>
                    <option value="Round Trip">Round Trip</option>
                    <option value="One Way Drop">One Way Drop</option>
                  </select>
                  <select
                    value={formData.bookingStatus}
                    onChange={e => setFormData({ ...formData, bookingStatus: e.target.value as BookingStatus })}
                    className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Driver Assigned">Driver Assigned</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              {/* Section 3: Driver & Fare */}
              <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                  <Shield className="w-4 h-4 text-[#1D63ED]" />
                  <span>Driver &amp; Payment</span>
                </div>
                <select
                  value={formData.driverId}
                  onChange={e => setFormData({ ...formData, driverId: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                >
                  {drivers.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.driverName} ({d.mobileNumber})
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">Booking Fare (₹)</label>
                    <input
                      type="number"
                      value={formData.bookingAmount}
                      onChange={e => setFormData({ ...formData, bookingAmount: Number(e.target.value) })}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">Advance Paid (₹)</label>
                    <input
                      type="number"
                      value={formData.advancePayment}
                      onChange={e => {
                        const adv = Number(e.target.value);
                        setFormData({
                          ...formData,
                          advancePayment: adv,
                          paymentStatus: adv >= formData.bookingAmount ? 'Given' : 'Pending',
                        });
                      }}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        paymentStatus: 'Pending',
                        advancePayment: formData.advancePayment >= formData.bookingAmount ? 0 : formData.advancePayment,
                      })
                    }
                    className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border ${
                      formData.paymentStatus === 'Pending'
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600'
                    }`}
                  >
                    {formData.paymentStatus === 'Pending' ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                    <span>Pay Pending</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        paymentStatus: 'Given',
                        advancePayment: formData.bookingAmount,
                      })
                    }
                    className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border ${
                      formData.paymentStatus === 'Given'
                        ? 'bg-[#16A34A] text-white border-[#16A34A]'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600'
                    }`}
                  >
                    {formData.paymentStatus === 'Given' ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                    <span>Pay Given</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Android Sticky Bottom Fare + Save Bar matching Screen 4 */}
            <div className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between gap-3 shrink-0">
              <div>
                <div className="text-[11px] text-slate-500">Total Fare</div>
                <div className="text-lg font-extrabold text-[#1D63ED] tabular-nums">
                  {settings.currency}{Number(formData.bookingAmount || 0).toLocaleString('en-IN')}
                </div>
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-[#1D63ED] hover:bg-[#1552CC] text-white font-bold rounded-2xl text-xs shadow-md shadow-blue-600/25 flex items-center gap-2"
              >
                <span>{editingBooking ? 'Update Booking' : 'Save Booking'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      );
    }

    return (
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="bg-[#1D63ED] text-white px-6 py-4 flex items-center justify-between">
            <h3 className="font-bold text-lg">{editingBooking ? `Edit Booking (${editingBooking.id})` : 'New Booking Registration'}</h3>
            <button onClick={() => setShowModal(false)} className="p-1 hover:bg-white/20 rounded-lg">
              <XCircle className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            {formError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-700 dark:text-rose-300 font-medium">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Travel Date</label>
                <input
                  type="date"
                  required
                  value={formData.travelDate}
                  onChange={e => setFormData({ ...formData, travelDate: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Pickup Time</label>
                <input
                  type="text"
                  required
                  value={formData.pickupTime}
                  onChange={e => setFormData({ ...formData, pickupTime: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Car (Vehicle)</label>
                <select
                  value={formData.vehicleId}
                  onChange={e => {
                    const nextVeh = vehicles.find(v => v.id === e.target.value);
                    setFormData({
                      ...formData,
                      vehicleId: e.target.value,
                      carPhoto: nextVeh?.vehicleImage || formData.carPhoto,
                    });
                  }}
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
                  value={formData.driverId}
                  onChange={e => setFormData({ ...formData, driverId: e.target.value })}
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
              const selectedCar = vehicles.find(v => v.id === formData.vehicleId);
              if (!selectedCar) return null;
              return (
                <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-20 h-12 rounded-lg overflow-hidden border border-blue-200 dark:border-blue-800 shrink-0 bg-white">
                      <VehicleVisual
                        imageUrl={formData.carPhoto || selectedCar.vehicleImage}
                        category={selectedCar.category}
                        name={selectedCar.vehicleName}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {selectedCar.vehicleName} ·{' '}
                        <span className="font-mono text-[#1D63ED] dark:text-blue-400">{selectedCar.registrationNumber}</span>
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                        {selectedCar.model} · {selectedCar.category} · {selectedCar.seatingCapacity} Seater · {selectedCar.fuelType}
                      </div>
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 text-[#1D63ED] dark:text-blue-400 font-semibold cursor-pointer hover:bg-blue-50 shrink-0">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Photo</span>
                    <input type="file" accept="image/*" onChange={handleCarPhotoUpload} className="hidden" />
                  </label>
                </div>
              );
            })()}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Pickup Address</label>
                <input
                  type="text"
                  required
                  value={formData.pickupAddress}
                  onChange={e => setFormData({ ...formData, pickupAddress: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Drop Address</label>
                <input
                  type="text"
                  required
                  value={formData.dropAddress}
                  onChange={e => setFormData({ ...formData, dropAddress: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Multiple Stops (Optional)</label>
              <input
                type="text"
                value={formData.multipleStops}
                onChange={e => setFormData({ ...formData, multipleStops: e.target.value })}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Trip Type</label>
                <select
                  value={formData.tripType}
                  onChange={e => setFormData({ ...formData, tripType: e.target.value as any })}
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
                  value={formData.totalKilometres}
                  onChange={e => setFormData({ ...formData, totalKilometres: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Status</label>
                <select
                  value={formData.bookingStatus}
                  onChange={e => setFormData({ ...formData, bookingStatus: e.target.value as any })}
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Amount (₹)</label>
                <input
                  type="number"
                  value={formData.bookingAmount}
                  onChange={e => setFormData({ ...formData, bookingAmount: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Advance Payment (₹)</label>
                <input
                  type="number"
                  value={formData.advancePayment}
                  onChange={e => {
                    const adv = Number(e.target.value);
                    setFormData({
                      ...formData,
                      advancePayment: adv,
                      paymentStatus: adv >= formData.bookingAmount ? 'Given' : 'Pending',
                    });
                  }}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Payment Status</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      paymentStatus: 'Pending',
                      advancePayment: formData.advancePayment >= formData.bookingAmount ? 0 : formData.advancePayment,
                    })
                  }
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                    formData.paymentStatus === 'Pending'
                      ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {formData.paymentStatus === 'Pending' ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                  <span>Payment Pending</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      paymentStatus: 'Given',
                      advancePayment: formData.bookingAmount,
                    })
                  }
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                    formData.paymentStatus === 'Given'
                      ? 'bg-[#16A34A] text-white border-[#16A34A] shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {formData.paymentStatus === 'Given' ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                  <span>Payment Given</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Notes</label>
              <textarea
                rows={2}
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#1D63ED] hover:bg-[#1552CC] text-white rounded-xl font-semibold text-sm shadow-md"
              >
                {editingBooking ? 'Update Booking' : 'Save Booking'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // 3-Column Structured Booking Details & Car Photo Modal (matching bottom-right Windows reference)
  const renderBookingDetailsModal = () => {
    if (!detailBooking) return null;
    const liveBooking = bookings.find(b => b.id === detailBooking.id) || detailBooking;
    const veh = vehicles.find(v => v.id === liveBooking.vehicleId);
    const drv = drivers.find(d => d.id === liveBooking.driverId);
    const payStatus: PaymentStatus = liveBooking.paymentStatus ?? (liveBooking.remainingPayment === 0 ? 'Given' : 'Pending');
    const isPayGiven = payStatus === 'Given';

    return (
      <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden max-h-[92vh] flex flex-col">
          {/* Top Bar */}
          <div className="bg-[#1D63ED] text-white px-6 py-4 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono font-bold text-base bg-white/15 px-3 py-1 rounded-lg">{liveBooking.id}</span>
              <div className="min-w-0">
                <h3 className="font-bold text-base truncate">Booking &amp; Car Details</h3>
                <p className="text-xs text-blue-100 truncate">
                  {liveBooking.travelDate} · {liveBooking.pickupTime} · {liveBooking.tripType}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <select
                value={liveBooking.bookingStatus}
                onChange={e => updateBooking(liveBooking.id, { bookingStatus: e.target.value as BookingStatus })}
                className="px-3 py-1.5 rounded-xl bg-white text-slate-900 text-xs font-bold focus:outline-none"
              >
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Driver Assigned">Driver Assigned</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              <button onClick={() => setDetailBooking(null)} className="p-1.5 hover:bg-white/20 rounded-lg">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 3-Column Body matching reference bottom-right panel */}
          <div className="p-5 sm:p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Column 1: Pickup, Drop, Travel Date & Time + Notes */}
            <div className="lg:col-span-4 space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-3 text-xs">
                <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">Pickup &amp; Drop</div>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-slate-400">Pickup</div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{liveBooking.pickupAddress}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-slate-400">Drop</div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{liveBooking.dropAddress}</div>
                    </div>
                  </div>
                  {liveBooking.multipleStops && (
                    <div className="pt-1 text-slate-500">Stops: {liveBooking.multipleStops}</div>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-2.5 text-xs">
                <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">Travel Date &amp; Time</div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 font-semibold tabular-nums">
                    {liveBooking.travelDate}
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 font-semibold tabular-nums">
                    {liveBooking.pickupTime}
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => updateBooking(liveBooking.id, { bookingStatus: 'Ongoing' })}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
                      liveBooking.bookingStatus === 'Ongoing'
                        ? 'bg-[#1D63ED] text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>Ongoing</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateBooking(liveBooking.id, { bookingStatus: 'Completed' })}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
                      liveBooking.bookingStatus === 'Completed'
                        ? 'bg-[#16A34A] text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Completed</span>
                  </button>
                </div>
              </div>

              {liveBooking.notes && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/40 text-xs text-slate-700 dark:text-slate-300">
                  <span className="font-bold">Notes:</span> {liveBooking.notes}
                </div>
              )}
            </div>

            {/* Column 2: Car Photo, Vehicle & Driver, Booking Charges */}
            <div className="lg:col-span-4 space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">Car &amp; Driver</span>
                  <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D63ED] cursor-pointer hover:underline">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Change Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            updateBooking(liveBooking.id, { carPhoto: reader.result });
                            setDetailBooking({ ...liveBooking, carPhoto: reader.result });
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                </div>

                <div className="h-36 w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white">
                  <VehicleVisual
                    imageUrl={liveBooking.carPhoto || veh?.vehicleImage}
                    category={veh?.category || 'Sedan'}
                    name={veh?.vehicleName || 'Assigned Car'}
                  />
                </div>

                <div className="text-xs space-y-1">
                  <div className="font-bold text-slate-900 dark:text-slate-100">{veh?.vehicleName || 'Assigned Car'}</div>
                  <div className="font-mono text-[#1D63ED] dark:text-blue-400 font-semibold">
                    {veh?.registrationNumber || 'N/A'} · {veh?.seatingCapacity || 4} Seater · {veh?.fuelType || 'Diesel'}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center gap-3 text-xs">
                  <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-950 text-[#1D63ED] font-bold flex items-center justify-center shrink-0">
                    {(drv?.driverName || 'DR').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 dark:text-slate-100 truncate">{drv?.driverName || 'Unassigned'}</div>
                    <div className="text-slate-500 truncate">{drv?.mobileNumber || 'No number'}</div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-2.5 text-xs">
                <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">Booking Charges</div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Fare:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {settings.currency}{liveBooking.bookingAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Advance Paid:</span>
                  <span className="font-bold text-[#16A34A] tabular-nums">
                    {settings.currency}{liveBooking.advancePayment.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Remaining:</span>
                  <span className={`font-bold tabular-nums ${liveBooking.remainingPayment > 0 ? 'text-rose-600' : 'text-[#16A34A]'}`}>
                    {settings.currency}{liveBooking.remainingPayment.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => updateBooking(liveBooking.id, { paymentStatus: 'Pending' })}
                    className={`py-2 rounded-xl font-semibold flex items-center justify-center gap-1 ${
                      !isPayGiven
                        ? 'bg-amber-500 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {!isPayGiven ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                    <span>Pay Pending</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateBooking(liveBooking.id, { paymentStatus: 'Given' })}
                    className={`py-2 rounded-xl font-semibold flex items-center justify-center gap-1 ${
                      isPayGiven
                        ? 'bg-[#16A34A] text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isPayGiven ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                    <span>Pay Given</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Column 3: Prominent WhatsApp & Document Actions matching reference */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-3">
              <div className="space-y-3">
                <button
                  onClick={() => {
                    setDetailBooking(null);
                    openWhatsAppModal('customer_to_driver', liveBooking);
                  }}
                  className="w-full py-3.5 px-4 bg-[#16A34A] hover:bg-[#15803D] text-white rounded-2xl text-xs font-bold flex items-center gap-3 shadow-md shadow-emerald-600/20 transition-all text-left"
                >
                  <MessageSquare className="w-5 h-5 shrink-0" />
                  <span>Send Customer Details to Driver</span>
                </button>

                <button
                  onClick={() => {
                    setDetailBooking(null);
                    openWhatsAppModal('driver_to_customer', liveBooking);
                  }}
                  className="w-full py-3.5 px-4 bg-[#16A34A] hover:bg-[#15803D] text-white rounded-2xl text-xs font-bold flex items-center gap-3 shadow-md shadow-emerald-600/20 transition-all text-left"
                >
                  <MessageSquare className="w-5 h-5 shrink-0" />
                  <span>Send Driver Details to Customer</span>
                </button>

                <button
                  onClick={() => {
                    setDetailBooking(null);
                    openWhatsAppModal('booking_details', liveBooking);
                  }}
                  className="w-full py-3 px-4 bg-[#1D63ED] hover:bg-[#1552CC] text-white rounded-2xl text-xs font-bold flex items-center gap-3 shadow-sm transition-all text-left"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>Send Booking Details</span>
                </button>

                <button
                  onClick={() => {
                    setDetailBooking(null);
                    openWhatsAppModal('receipt', liveBooking);
                  }}
                  className="w-full py-3 px-4 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 text-[#1D63ED] dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-2xl text-xs font-bold flex items-center gap-3 transition-all text-left"
                >
                  <Receipt className="w-4 h-4 shrink-0" />
                  <span>Send &amp; Print Receipt</span>
                </button>

                <button
                  onClick={() => {
                    setDetailBooking(null);
                    openWhatsAppModal('welcome_customer', liveBooking);
                  }}
                  className="w-full py-3 px-4 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-[#16A34A] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-3 transition-all text-left"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Send Welcome Message</span>
                </button>
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  onClick={() => {
                    setDetailBooking(null);
                    handleOpenEdit(liveBooking);
                  }}
                  className="flex-1 py-2.5 px-4 bg-[#1D63ED] hover:bg-[#1552CC] text-white rounded-xl text-xs font-semibold"
                >
                  Edit Booking
                </button>
                <button
                  onClick={() => setDetailBooking(null)}
                  className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Android Mobile Layout matching reference Bookings screen (screen 3)
  if (platformMode === 'android') {
    return (
      <div className="flex-1 overflow-y-auto bg-[#F1F5FA] dark:bg-slate-950 p-4 space-y-3.5 pb-24 relative">
        {/* Search & Filter Row */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search bookings..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
          <button
            type="button"
            onClick={() => openExcelSyncModal('Save Auto-Filled Excel Sheet to Google Drive')}
            className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-[#16A34A]"
            title="Save Auto-Filled Excel Sheet to Google Drive"
          >
            <FileSpreadsheet className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowFiltersMobile(!showFiltersMobile)}
            className={`p-2.5 rounded-xl border transition-colors ${
              showFiltersMobile
                ? 'bg-[#1D63ED] text-white border-[#1D63ED]'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-800'
            }`}
            title="More filters"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {excelSyncState.hasUnsavedChanges && (
          <button
            type="button"
            onClick={() => openExcelSyncModal('Bookings changed — Save updated Excel sheet to Google Drive')}
            className="w-full px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-[#16A34A] text-[11px] font-bold flex items-center justify-between"
          >
            <span>Excel Sheet auto-updated ({bookings.length} rows)</span>
            <span className="underline">Save to Drive →</span>
          </button>
        )}

        {/* Status Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {['All', 'Pending', 'Ongoing', 'Completed', 'Confirmed'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === st
                  ? 'bg-[#1D63ED] text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {showFiltersMobile && (
          <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPaymentFilter(paymentFilter === 'Pending' ? 'All' : 'Pending')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border ${
                  paymentFilter === 'Pending' ? 'bg-amber-500 text-white border-amber-500' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                Pay Pending ({payPendingCount})
              </button>
              <button
                onClick={() => setPaymentFilter(paymentFilter === 'Given' ? 'All' : 'Given')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border ${
                  paymentFilter === 'Given' ? 'bg-[#16A34A] text-white border-[#16A34A]' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                Pay Given ({payGivenCount})
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={dateFilter}
                onChange={e => setDateFilter(e.target.value)}
                className="flex-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
              />
              <button
                onClick={() => openWhatsAppModal('welcome_customer')}
                className="px-3 py-1.5 bg-[#16A34A] text-white rounded-lg text-xs font-semibold"
              >
                Welcome Msg
              </button>
            </div>
          </div>
        )}

        {/* Mobile Booking Cards matching screen 3 */}
        <div className="space-y-3">
          {filteredBookings.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-10 rounded-2xl border border-slate-200/80 dark:border-slate-800 text-center">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">No bookings match your filters</p>
            </div>
          ) : (
            filteredBookings.map(booking => {
              const vehicle = vehicles.find(v => v.id === booking.vehicleId);
              const isOngoing = booking.bookingStatus === 'Ongoing';
              const isCompleted = booking.bookingStatus === 'Completed';
              const payStatus: PaymentStatus = booking.paymentStatus ?? (booking.remainingPayment === 0 ? 'Given' : 'Pending');
              const isPayGiven = payStatus === 'Given';

              return (
                <div
                  key={booking.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-3.5 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => setDetailBooking(booking)}
                      className="w-20 h-14 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100"
                    >
                      <VehicleVisual
                        imageUrl={booking.carPhoto || vehicle?.vehicleImage}
                        category={vehicle?.category || 'Sedan'}
                        name={vehicle?.vehicleName || 'Car'}
                      />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-xs text-slate-900 dark:text-slate-100">{booking.id}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isCompleted
                              ? 'bg-emerald-100 text-[#16A34A]'
                              : isOngoing
                                ? 'bg-[#1D63ED] text-white'
                                : booking.bookingStatus === 'Cancelled'
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {booking.bookingStatus}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate mt-0.5">
                        {vehicle?.vehicleName || 'Car'} · {vehicle?.registrationNumber || ''}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {booking.travelDate} · {booking.pickupTime} ·{' '}
                        <strong className="text-slate-900 dark:text-slate-100 tabular-nums">
                          {settings.currency}{booking.bookingAmount.toLocaleString('en-IN')}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Quick Status & Payment Ticks */}
                  <div className="flex items-center justify-between gap-1.5 text-[11px]">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateBooking(booking.id, { bookingStatus: isOngoing ? 'Completed' : 'Ongoing' })}
                        className={`px-2 py-1 rounded-lg font-semibold ${
                          isOngoing
                            ? 'bg-[#1D63ED] text-white'
                            : isCompleted
                              ? 'bg-emerald-50 text-[#16A34A]'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isOngoing ? 'Ongoing' : isCompleted ? 'Completed' : 'Mark Ongoing'}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBooking(booking.id, { paymentStatus: isPayGiven ? 'Pending' : 'Given' })}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg font-semibold ${
                          isPayGiven ? 'bg-emerald-50 text-[#16A34A]' : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {isPayGiven ? <CheckSquare className="w-3 h-3" /> : <Square className="w-3 h-3" />}
                        <span>Pay {payStatus}</span>
                      </button>
                    </div>
                  </div>

                  {/* Action Buttons Row */}
                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      onClick={() => setDetailBooking(booking)}
                      className="py-2 bg-[#1D63ED] text-white rounded-xl text-[11px] font-bold"
                    >
                      View
                    </button>
                    <button
                      onClick={() => openWhatsAppModal('customer_to_driver', booking)}
                      className="py-2 bg-[#16A34A] text-white rounded-xl text-[11px] font-bold truncate px-1"
                      title="Send Customer Details to Driver"
                    >
                      To Driver
                    </button>
                    <button
                      onClick={() => openWhatsAppModal('driver_to_customer', booking)}
                      className="py-2 bg-emerald-50 dark:bg-emerald-950/40 text-[#16A34A] border border-emerald-200 dark:border-emerald-800 rounded-xl text-[11px] font-bold truncate px-1"
                      title="Send Driver Details to Customer"
                    >
                      To Guest
                    </button>
                    <button
                      onClick={() => openWhatsAppModal('receipt', booking)}
                      className="py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-[11px] font-bold"
                    >
                      Receipt
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Floating + FAB */}
        <button
          onClick={handleOpenCreate}
          className="fixed bottom-20 right-5 md:absolute md:bottom-20 md:right-4 z-30 w-12 h-12 rounded-full bg-[#1D63ED] hover:bg-[#1552CC] text-white shadow-lg shadow-blue-600/35 flex items-center justify-center"
          title="New Booking"
        >
          <Plus className="w-6 h-6" />
        </button>

        {renderBookingFormModal()}
        {renderBookingDetailsModal()}
      </div>
    );
  }

  // Windows Desktop View
  return (
    <div className="flex-1 overflow-y-auto bg-[#F1F5FA] dark:bg-slate-950 p-5 md:p-7 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Booking Management</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {bookings.length} total · {ongoingCount} ongoing · {completedCount} completed · {upcomingCount} upcoming
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setStatusFilter(statusFilter === 'Ongoing' ? 'All' : 'Ongoing')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
              statusFilter === 'Ongoing'
                ? 'bg-[#1D63ED] text-white border-[#1D63ED]'
                : 'bg-blue-50 dark:bg-blue-950/40 text-[#1D63ED] dark:text-blue-300 border-blue-200 dark:border-blue-900'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Ongoing ({ongoingCount})</span>
          </button>
          <button
            onClick={() => setStatusFilter(statusFilter === 'Completed' ? 'All' : 'Completed')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
              statusFilter === 'Completed'
                ? 'bg-[#16A34A] text-white border-[#16A34A]'
                : 'bg-emerald-50 dark:bg-emerald-950/40 text-[#16A34A] dark:text-emerald-300 border-emerald-200 dark:border-emerald-900'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Completed ({completedCount})</span>
          </button>
          <button
            onClick={() => openExcelSyncModal('Save Auto-Filled Booking Excel Sheet to Google Drive')}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-[#16A34A] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 font-semibold rounded-xl shadow-xs transition-all text-xs whitespace-nowrap"
          >
            <HardDrive className="w-3.5 h-3.5" />
            <span>Excel → Google Drive</span>
          </button>
          <button
            onClick={() => openWhatsAppModal('welcome_customer')}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold rounded-xl shadow-xs transition-all text-xs whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Welcome Customer</span>
          </button>
          <button
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1D63ED] hover:bg-[#1552CC] text-white font-semibold rounded-xl shadow-sm transition-all text-xs whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Booking</span>
          </button>
        </div>
      </div>

      {excelSyncState.hasUnsavedChanges && (
        <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200 font-semibold">
            <FileSpreadsheet className="w-4 h-4 text-[#16A34A]" />
            <span>
              Auto Excel Sheet updated with all {bookings.length} booking details ({excelSyncState.reason}).
            </span>
          </div>
          <button
            type="button"
            onClick={() => openExcelSyncModal('Save Updated Booking Excel Sheet to Google Drive')}
            className="px-3 py-1.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs"
          >
            Confirm &amp; Save to Google Drive
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by ID, car name, reg no, driver, pickup or drop..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-200"
            />
            {dateFilter && (
              <button
                onClick={() => setDateFilter('')}
                className="px-2.5 py-2 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {['All', 'Pending', 'Confirmed', 'Driver Assigned', 'Ongoing', 'Completed', 'Cancelled'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  statusFilter === status
                    ? 'bg-[#1D63ED] text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPaymentFilter(paymentFilter === 'Pending' ? 'All' : 'Pending')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                paymentFilter === 'Pending'
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900'
              }`}
            >
              {paymentFilter === 'Pending' ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
              <span>Pay Pending ({payPendingCount})</span>
            </button>
            <button
              onClick={() => setPaymentFilter(paymentFilter === 'Given' ? 'All' : 'Given')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                paymentFilter === 'Given'
                  ? 'bg-[#16A34A] text-white border-[#16A34A]'
                  : 'bg-emerald-50 dark:bg-emerald-950/30 text-[#16A34A] dark:text-emerald-300 border-emerald-200 dark:border-emerald-900'
              }`}
            >
              {paymentFilter === 'Given' ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
              <span>Pay Given ({payGivenCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Booking Cards */}
      <div className="space-y-4">
        {filteredBookings.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200/80 dark:border-slate-800 text-center">
            <Calendar className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">No bookings found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Try adjusting your search query, date or status filter.</p>
          </div>
        ) : (
          filteredBookings.map(booking => {
            const driver = drivers.find(d => d.id === booking.driverId);
            const vehicle = vehicles.find(v => v.id === booking.vehicleId);
            const isOngoing = booking.bookingStatus === 'Ongoing';
            const isCompleted = booking.bookingStatus === 'Completed';
            const payStatus: PaymentStatus = booking.paymentStatus ?? (booking.remainingPayment === 0 ? 'Given' : 'Pending');
            const isPayGiven = payStatus === 'Given';

            return (
              <div
                key={booking.id}
                className={`bg-white dark:bg-slate-900 rounded-2xl border shadow-xs p-5 space-y-4 transition-colors ${
                  isOngoing
                    ? 'border-blue-300 dark:border-blue-800 ring-1 ring-blue-500/15'
                    : isCompleted
                      ? 'border-emerald-200/90 dark:border-emerald-900/60'
                      : 'border-slate-200/80 dark:border-slate-800'
                }`}
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => setDetailBooking(booking)}
                      className="w-24 h-16 sm:w-28 sm:h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 group relative shadow-xs bg-slate-100 dark:bg-slate-800"
                      title="View Car Photo & Full Booking Details"
                    >
                      <VehicleVisual
                        imageUrl={booking.carPhoto || vehicle?.vehicleImage}
                        category={vehicle?.category || 'Sedan'}
                        name={vehicle?.vehicleName || 'Car'}
                      />
                      <span className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/25 transition-colors flex items-center justify-center">
                        <Eye className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </span>
                    </button>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-base text-slate-900 dark:text-slate-100">{booking.id}</span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            isCompleted
                              ? 'bg-emerald-50 text-[#16A34A] dark:bg-emerald-950/50 dark:text-emerald-400'
                              : isOngoing
                                ? 'bg-[#1D63ED] text-white'
                                : booking.bookingStatus === 'Driver Assigned'
                                  ? 'bg-blue-50 text-[#1D63ED] dark:bg-blue-950/50 dark:text-blue-400'
                                  : booking.bookingStatus === 'Cancelled'
                                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400'
                                    : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                          }`}
                        >
                          {isOngoing && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                          {isCompleted && <CheckCircle2 className="w-3 h-3" />}
                          {!isOngoing && !isCompleted && <Clock className="w-3 h-3" />}
                          <span>{isOngoing ? 'Ongoing Trip' : isCompleted ? 'Completed' : booking.bookingStatus}</span>
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            isPayGiven
                              ? 'bg-emerald-50 text-[#16A34A] dark:bg-emerald-950/50 dark:text-emerald-400'
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                          }`}
                        >
                          {isPayGiven ? <CheckSquare className="w-3 h-3" /> : <Square className="w-3 h-3" />}
                          <span>Payment {payStatus}</span>
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        Travel: {booking.travelDate} · {booking.pickupTime} · {booking.totalKilometres} km
                      </p>
                    </div>
                  </div>

                  {/* CRUD Icons */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setDetailBooking(booking)}
                      className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 text-[#1D63ED] dark:text-blue-400 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      title="Open 3-Column Booking & Car Details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>
                    <button
                      onClick={() => duplicateBooking(booking.id)}
                      className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl transition-colors"
                      title="Duplicate Booking"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleOpenEdit(booking)}
                      className="p-2 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 text-[#1D63ED] dark:text-blue-400 rounded-xl transition-colors"
                      title="Edit Booking"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete booking ${booking.id}?`)) {
                          deleteBooking(booking.id);
                        }
                      }}
                      className="p-2 bg-rose-50 dark:bg-rose-900/30 hover:bg-rose-100 text-rose-600 dark:text-rose-400 rounded-xl transition-colors"
                      title="Delete Booking"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 4-Column Structured Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <Car className="w-4 h-4 text-[#1D63ED] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-slate-400">Car Details</div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {vehicle?.vehicleName || 'Unassigned'}
                      </div>
                      <div className="text-slate-500 font-mono mt-0.5 truncate">
                        {vehicle ? `${vehicle.registrationNumber} · ${vehicle.seatingCapacity}S ${vehicle.fuelType}` : 'Select car'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <Shield className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-slate-400">Driver</div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">{driver?.driverName || 'Unassigned'}</div>
                      <div className="text-slate-500 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3" />
                        <span>{driver?.mobileNumber || 'Assign driver'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <Route className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-slate-400">Trip &amp; Category</div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">{booking.tripType}</div>
                      <div className="text-slate-500 mt-0.5 truncate">
                        {vehicle?.category || 'Car'} · {booking.totalKilometres} km
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <IndianRupee className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-slate-400">Fare &amp; Balance</div>
                      <div className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                        Total: {settings.currency}{booking.bookingAmount.toLocaleString('en-IN')}
                      </div>
                      <div className="text-slate-500 tabular-nums mt-0.5">
                        Adv: {settings.currency}{booking.advancePayment.toLocaleString('en-IN')} · Rem:{' '}
                        <span className={booking.remainingPayment > 0 ? 'text-amber-600 font-semibold' : 'text-[#16A34A] font-semibold'}>
                          {settings.currency}{booking.remainingPayment.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pickup / Drop Route */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs px-3 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                    <span className="text-slate-400">Pickup:</span>
                    <span className="font-medium truncate">{booking.pickupAddress}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 truncate">
                    <MapPin className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span className="text-slate-400">Drop:</span>
                    <span className="font-medium truncate">{booking.dropAddress}</span>
                  </div>
                </div>

                {/* Trip & Payment Status Quick Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">Trip:</span>
                    <button
                      type="button"
                      onClick={() => updateBooking(booking.id, { bookingStatus: 'Ongoing' })}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                        isOngoing
                          ? 'bg-[#1D63ED] text-white shadow-xs'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600'
                      }`}
                    >
                      <Radio className="w-3 h-3" />
                      <span>Ongoing</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBooking(booking.id, { bookingStatus: 'Completed' })}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                        isCompleted
                          ? 'bg-[#16A34A] text-white shadow-xs'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400 hover:text-emerald-600'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Completed</span>
                    </button>

                    <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">|</span>

                    <span className="font-semibold text-slate-600 dark:text-slate-300">Payment:</span>
                    <button
                      type="button"
                      onClick={() => updateBooking(booking.id, { paymentStatus: 'Pending' })}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                        !isPayGiven
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400 hover:text-amber-600'
                      }`}
                    >
                      {!isPayGiven ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                      <span>Pending</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBooking(booking.id, { paymentStatus: 'Given' })}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                        isPayGiven
                          ? 'bg-[#16A34A] text-white shadow-xs'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400 hover:text-emerald-600'
                      }`}
                    >
                      {isPayGiven ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                      <span>Given</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <label className="text-slate-400">Status:</label>
                    <select
                      value={booking.bookingStatus}
                      onChange={e => updateBooking(booking.id, { bookingStatus: e.target.value as BookingStatus })}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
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

                {/* WhatsApp, Driver/Customer & Receipt Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-1">
                  <button
                    onClick={() => openWhatsAppModal('customer_to_driver', booking)}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#16A34A] hover:bg-[#15803D] text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" />
                    <span className="truncate">Customer to Driver</span>
                  </button>
                  <button
                    onClick={() => openWhatsAppModal('driver_to_customer', booking)}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#16A34A] hover:bg-[#15803D] text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" />
                    <span className="truncate">Driver to Customer</span>
                  </button>
                  <button
                    onClick={() => openWhatsAppModal('booking_details', booking)}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#1D63ED] hover:bg-[#1552CC] text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span className="truncate">Booking Details</span>
                  </button>
                  <button
                    onClick={() => openWhatsAppModal('receipt', booking)}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 text-[#1D63ED] dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-xl text-xs font-semibold shadow-xs transition-all"
                  >
                    <Receipt className="w-4 h-4 shrink-0" />
                    <span className="truncate">Send Receipt</span>
                  </button>
                  <button
                    onClick={() => openWhatsAppModal('welcome_customer', booking)}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-[#16A34A] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-semibold shadow-xs transition-all"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span className="truncate">Welcome Msg</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {renderBookingFormModal()}
      {renderBookingDetailsModal()}
    </div>
  );
};
