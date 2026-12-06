import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { VehicleVisual } from './VehicleVisual';
import { MessageSquare, Send, X, Copy, Check, Sparkles, Receipt, Printer, CheckCircle2, Clock, FileText } from 'lucide-react';

export const WhatsAppModal: React.FC = () => {
  const { whatsAppPayload, closeWhatsAppModal, drivers, vehicles, settings } = useApp();
  const [message, setMessage] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [copied, setCopied] = useState(false);

  const { isOpen, type, booking, transaction } = whatsAppPayload;

  const buildWelcomeMessage = (guestName: string) => {
    const vehicle = booking ? vehicles.find(v => v.id === booking.vehicleId) : undefined;
    const greetingName = guestName.trim() ? guestName.trim() : 'Valued Guest';
    const business = settings.businessName || 'MG TRAVELS';

    if (booking) {
      return `Namaste ${greetingName}! 🙏\n\nWelcome to *${business}*! Thank you for choosing us for your upcoming journey.\n\n` +
        `📋 *Booking ID:* ${booking.id}\n` +
        `🚗 *Car:* ${vehicle?.vehicleName || 'Confirmed Car'} (${vehicle?.registrationNumber || 'Assigned'})\n` +
        `📍 *Route:* ${booking.pickupAddress} → ${booking.dropAddress}\n` +
        `📅 *Pickup:* ${booking.travelDate} at ${booking.pickupTime}\n\n` +
        `For any assistance before or during your trip, feel free to reply here or call ${settings.phoneNumber}.\n\nWishing you a safe, comfortable, and memorable journey! ✨`;
    }

    return `Namaste ${greetingName}! 🙏\n\nWelcome to *${business}*! Thank you for connecting with us for your travel & car booking needs.\n\n` +
      `We offer clean, well-maintained SUVs, Sedans, Luxury cars, and Tempo Travellers with experienced drivers for:\n` +
      `✅ Local & City Rides\n` +
      `✅ Outstation & Round Trips\n` +
      `✅ Airport Transfers\n\n` +
      `📞 Call / WhatsApp us anytime at ${settings.phoneNumber} to book your ride.\n\nWe look forward to serving you! 🚗✨`;
  };

  const buildBookingDetailsMessage = (guestName: string) => {
    if (!booking) return '';
    const business = settings.businessName || 'MG TRAVELS';
    const currency = settings.currency || '₹';
    const greetingName = guestName.trim() ? guestName.trim() : 'Valued Guest';
    const driver = drivers.find(d => d.id === booking.driverId);
    const vehicle = vehicles.find(v => v.id === booking.vehicleId);
    const payStatus = booking.paymentStatus ?? (booking.remainingPayment === 0 ? 'Given' : 'Pending');

    return `📋 *BOOKING DETAILS - ${business}*\n` +
      `────────────────────────\n` +
      `Namaste *${greetingName}*,\n` +
      `Here are your complete car booking details:\n\n` +
      `🆔 *Booking ID:* ${booking.id}\n` +
      `📌 *Trip Status:* ${booking.bookingStatus}\n` +
      `📅 *Travel Date & Time:* ${booking.travelDate} at ${booking.pickupTime}\n\n` +
      `🚗 *Car:* ${vehicle?.vehicleName || 'Confirmed Car'} (${vehicle?.registrationNumber || 'Assigned'})\n` +
      `🚙 *Car Specs:* ${vehicle?.model || 'Standard'} · ${vehicle?.category || 'Car'} · ${vehicle?.seatingCapacity || 4} Seater · ${vehicle?.fuelType || 'Diesel'}\n` +
      `👤 *Driver:* ${driver?.driverName || 'Assigned Driver'} (${driver?.mobileNumber || 'N/A'})\n\n` +
      `📍 *Pickup:* ${booking.pickupAddress}\n` +
      `🏁 *Drop:* ${booking.dropAddress}\n` +
      (booking.multipleStops ? `🛑 *Stops:* ${booking.multipleStops}\n` : '') +
      `🛣️ *Trip Type:* ${booking.tripType} (${booking.totalKilometres} km)\n\n` +
      `💰 *Total Fare:* ${currency}${booking.bookingAmount.toLocaleString('en-IN')}\n` +
      `✅ *Advance Paid:* ${currency}${booking.advancePayment.toLocaleString('en-IN')}\n` +
      `⏳ *Balance Due:* ${currency}${booking.remainingPayment.toLocaleString('en-IN')} (${payStatus})\n` +
      (booking.notes ? `📝 *Notes:* ${booking.notes}\n` : '') +
      `────────────────────────\n` +
      `📞 Support: ${settings.phoneNumber}\n` +
      `Thank you for booking with *${business}*!`;
  };

  const buildCustomerToDriverMessage = (guestName: string, guestPhone: string) => {
    if (!booking) return '';
    const driver = drivers.find(d => d.id === booking.driverId);
    const vehicle = vehicles.find(v => v.id === booking.vehicleId);
    const business = settings.businessName || 'MG TRAVELS';
    const currency = settings.currency || '₹';
    const payStatus = booking.paymentStatus ?? (booking.remainingPayment === 0 ? 'Given' : 'Pending');

    return `🚕 *CUSTOMER & TRIP DETAILS (${booking.id}) - ${business}*\n` +
      `────────────────────────\n` +
      `Hello *${driver?.driverName || 'Driver'}*,\n` +
      `Please find the customer & trip details for your assigned ride:\n\n` +
      (guestName.trim() ? `👤 *Customer Name:* ${guestName.trim()}\n` : '') +
      (guestPhone.trim() ? `📞 *Customer Contact:* ${guestPhone.trim()}\n` : '') +
      `📍 *Pickup Location:* ${booking.pickupAddress}\n` +
      `🏁 *Drop Location:* ${booking.dropAddress}\n` +
      (booking.multipleStops ? `🛑 *Stops:* ${booking.multipleStops}\n` : '') +
      `📅 *Pickup Date & Time:* ${booking.travelDate} at ${booking.pickupTime}\n` +
      `🚗 *Assigned Car:* ${vehicle?.vehicleName || 'N/A'} (${vehicle?.registrationNumber || 'N/A'})\n` +
      `🛣️ *Trip Type:* ${booking.tripType} (${booking.totalKilometres} km)\n` +
      `💰 *Balance to Collect:* ${payStatus === 'Given' ? `${currency}0 (Paid)` : `${currency}${booking.remainingPayment.toLocaleString('en-IN')} (Pending)`}\n` +
      `📝 *Notes:* ${booking.notes || 'Ensure car is clean and arrive 15 mins early.'}`;
  };

  const buildDriverToCustomerMessage = (guestName: string) => {
    if (!booking) return '';
    const driver = drivers.find(d => d.id === booking.driverId);
    const vehicle = vehicles.find(v => v.id === booking.vehicleId);
    const business = settings.businessName || 'MG TRAVELS';
    const greetingName = guestName.trim() ? guestName.trim() : 'Valued Guest';

    return `🚗 *DRIVER & CAR DETAILS (${booking.id}) - ${business}*\n` +
      `────────────────────────\n` +
      `Namaste *${greetingName}*,\n` +
      `Your driver and car details for your upcoming trip are confirmed:\n\n` +
      `👤 *Driver Name:* ${driver?.driverName || 'Assigned Driver'}\n` +
      `📞 *Driver Mobile:* ${driver?.mobileNumber || 'N/A'}\n` +
      (driver?.drivingLicenceNumber ? `🪪 *Licence No:* ${driver.drivingLicenceNumber}\n` : '') +
      `🚗 *Car:* ${vehicle?.vehicleName || 'Standard Car'} (${vehicle?.registrationNumber || 'N/A'})\n` +
      `🚙 *Car Details:* ${vehicle?.model || ''} · ${vehicle?.category || 'Car'} · ${vehicle?.seatingCapacity || 4} Seater (${vehicle?.fuelType || 'Diesel'})\n` +
      `📍 *Pickup:* ${booking.pickupAddress}\n` +
      `🏁 *Drop:* ${booking.dropAddress}\n` +
      `📅 *Date & Time:* ${booking.travelDate} at ${booking.pickupTime}\n\n` +
      `📞 *${business} Support:* ${settings.phoneNumber}\n` +
      `Have a safe and pleasant journey! ✨`;
  };

  const buildReceiptMessage = (guestName: string) => {
    const business = settings.businessName || 'MG TRAVELS';
    const currency = settings.currency || '₹';
    const greetingName = guestName.trim() ? guestName.trim() : 'Valued Guest';
    const driver = booking ? drivers.find(d => d.id === booking.driverId) : undefined;
    const vehicle = booking ? vehicles.find(v => v.id === booking.vehicleId) : undefined;

    if (booking) {
      const payStatus = booking.paymentStatus ?? (booking.remainingPayment === 0 ? 'Given' : 'Pending');
      const amountPaid = payStatus === 'Given' ? booking.bookingAmount : booking.advancePayment;
      const balanceDue = payStatus === 'Given' ? 0 : booking.remainingPayment;

      return `🧾 *PAYMENT RECEIPT - ${business}*\n` +
        `${settings.gstNumber ? `GSTIN: ${settings.gstNumber}\n` : ''}` +
        `📞 ${settings.phoneNumber}\n` +
        `────────────────────────\n` +
        `Dear *${greetingName}*,\n` +
        `Thank you for travelling with us. Here is your official trip receipt:\n\n` +
        `📋 *Receipt / Booking ID:* ${booking.id}\n` +
        `📅 *Travel Date:* ${booking.travelDate} at ${booking.pickupTime}\n` +
        `🚗 *Car:* ${vehicle?.vehicleName || 'Standard Car'} (${vehicle?.registrationNumber || 'Assigned'})\n` +
        `👤 *Driver:* ${driver?.driverName || 'Assigned Driver'}\n` +
        `📍 *Route:* ${booking.pickupAddress} → ${booking.dropAddress}\n` +
        `🛣️ *Trip:* ${booking.tripType} (${booking.totalKilometres} km)\n` +
        (transaction ? `💳 *Transaction ID:* ${transaction.id} (${transaction.paymentMethod})\n` : '') +
        `────────────────────────\n` +
        `💰 *Total Fare:* ${currency}${booking.bookingAmount.toLocaleString('en-IN')}\n` +
        `✅ *Amount Paid:* ${currency}${amountPaid.toLocaleString('en-IN')}\n` +
        `⏳ *Balance Due:* ${currency}${balanceDue.toLocaleString('en-IN')}\n` +
        `📌 *Payment Status:* ${payStatus === 'Given' ? 'GIVEN (Paid)' : 'PENDING'}\n` +
        `────────────────────────\n` +
        `${settings.receiptFooter || 'Thank you for choosing MG TRAVELS! Safe journeys ahead.'}`;
    }

    if (transaction) {
      const payStatus = transaction.paymentStatus ?? 'Given';
      return `🧾 *PAYMENT RECEIPT - ${business}*\n` +
        `${settings.gstNumber ? `GSTIN: ${settings.gstNumber}\n` : ''}` +
        `📞 ${settings.phoneNumber}\n` +
        `────────────────────────\n` +
        `Dear *${greetingName}*,\n` +
        `Here are your payment receipt details:\n\n` +
        `📋 *Receipt ID:* ${transaction.id}\n` +
        `📅 *Date:* ${transaction.date}\n` +
        `🏷️ *Category:* ${transaction.category} (${transaction.type})\n` +
        `💳 *Method:* ${transaction.paymentMethod}\n` +
        `📝 *Notes:* ${transaction.notes || 'Payment record'}\n` +
        `────────────────────────\n` +
        `💰 *Amount:* ${currency}${transaction.amount.toLocaleString('en-IN')}\n` +
        `📌 *Payment Status:* ${payStatus === 'Given' ? 'GIVEN (Paid)' : 'PENDING'}\n` +
        `────────────────────────\n` +
        `${settings.receiptFooter || 'Thank you for choosing MG TRAVELS! Safe journeys ahead.'}`;
    }

    return '';
  };

  useEffect(() => {
    if (!isOpen) return;
    setCustomerName('');
    setCustomerPhone('');

    if (type === 'welcome_customer') {
      setRecipientPhone('');
      setMessage(buildWelcomeMessage(''));
      return;
    }

    if (type === 'receipt') {
      setRecipientPhone('');
      setMessage(buildReceiptMessage(''));
      return;
    }

    if (type === 'booking_details') {
      setRecipientPhone('');
      setMessage(buildBookingDetailsMessage(''));
      return;
    }

    if (!booking) return;
    const driver = drivers.find(d => d.id === booking.driverId);

    if (type === 'customer_to_driver') {
      setRecipientPhone(driver?.whatsappNumber || driver?.mobileNumber || '');
      setMessage(buildCustomerToDriverMessage('', ''));
    } else if (type === 'driver_to_customer') {
      setRecipientPhone('');
      setMessage(buildDriverToCustomerMessage(''));
    }
  }, [isOpen, type, booking, transaction, drivers, vehicles, settings.businessName, settings.phoneNumber, settings.gstNumber, settings.receiptFooter, settings.currency]);

  if (!isOpen) return null;
  if ((type === 'customer_to_driver' || type === 'driver_to_customer' || type === 'booking_details') && !booking) return null;
  if (type === 'receipt' && !booking && !transaction) return null;

  const driver = booking ? drivers.find(d => d.id === booking.driverId) : undefined;
  const vehicle = booking ? vehicles.find(v => v.id === booking.vehicleId) : undefined;

  const handleCopy = () => {
    navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendWhatsApp = () => {
    const cleanPhone = recipientPhone.replace(/[^0-9+]/g, '');
    const encoded = encodeURIComponent(message);
    const url = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
    window.open(url, '_blank');
    closeWhatsAppModal();
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCustomerFieldUpdate = (nextName: string, nextPhone: string) => {
    setCustomerName(nextName);
    setCustomerPhone(nextPhone);
    if (type === 'receipt') {
      setMessage(buildReceiptMessage(nextName));
    } else if (type === 'booking_details') {
      setMessage(buildBookingDetailsMessage(nextName));
    } else if (type === 'welcome_customer') {
      setMessage(buildWelcomeMessage(nextName));
    } else if (type === 'customer_to_driver') {
      setMessage(buildCustomerToDriverMessage(nextName, nextPhone));
    } else if (type === 'driver_to_customer') {
      setMessage(buildDriverToCustomerMessage(nextName));
      if (nextPhone.trim()) {
        setRecipientPhone(nextPhone);
      }
    }
  };

  const modalTitle =
    type === 'receipt'
      ? 'Send & Print Receipt'
      : type === 'booking_details'
        ? 'Send Booking Details'
        : type === 'welcome_customer'
          ? 'Send Welcome Message to Customer'
          : type === 'customer_to_driver'
            ? 'Send Customer Details to Driver'
            : 'Send Driver Details to Customer';

  const headerBg = type === 'receipt' || type === 'booking_details' ? 'bg-[#1D63ED]' : 'bg-[#16A34A]';

  const receiptPaymentStatus = booking
    ? (booking.paymentStatus ?? (booking.remainingPayment === 0 ? 'Given' : 'Pending'))
    : (transaction?.paymentStatus ?? 'Given');
  const receiptTotal = booking ? booking.bookingAmount : (transaction?.amount ?? 0);
  const receiptPaid = booking
    ? (receiptPaymentStatus === 'Given' ? booking.bookingAmount : booking.advancePayment)
    : (receiptPaymentStatus === 'Given' ? (transaction?.amount ?? 0) : 0);
  const receiptBalance = booking
    ? (receiptPaymentStatus === 'Given' ? 0 : booking.remainingPayment)
    : (receiptPaymentStatus === 'Given' ? 0 : (transaction?.amount ?? 0));

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className={`${headerBg} text-white px-6 py-4 flex items-center justify-between shrink-0 print:hidden`}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/15 rounded-lg">
              {type === 'receipt' ? (
                <Receipt className="w-5 h-5 text-white" />
              ) : type === 'booking_details' ? (
                <FileText className="w-5 h-5 text-white" />
              ) : type === 'welcome_customer' ? (
                <Sparkles className="w-5 h-5 text-white" />
              ) : (
                <MessageSquare className="w-5 h-5 text-white" />
              )}
            </div>
            <div>
              <h3 className="font-semibold text-base">{modalTitle}</h3>
              <p className="text-xs text-white/85">
                {booking
                  ? `${booking.id} · ${vehicle?.vehicleName || 'Car'} (${vehicle?.registrationNumber || 'N/A'})`
                  : transaction
                    ? `${transaction.id} · ${transaction.category}`
                    : `${settings.businessName || 'MG TRAVELS'} · Customer Greeting`}
              </p>
            </div>
          </div>
          <button onClick={closeWhatsAppModal} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 overflow-y-auto">
          {booking && (type === 'booking_details' || type === 'receipt' || type === 'customer_to_driver' || type === 'driver_to_customer') && (
            <div className="flex items-center gap-3.5 p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60">
              <div className="w-24 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 bg-white">
                <VehicleVisual
                  imageUrl={booking.carPhoto || vehicle?.vehicleImage}
                  category={vehicle?.category || 'Sedan'}
                  name={vehicle?.vehicleName || 'Assigned Car'}
                />
              </div>
              <div className="min-w-0 flex-1 text-xs">
                <div className="font-bold text-slate-900 dark:text-slate-100 truncate">
                  {vehicle?.vehicleName || 'Assigned Car'} · {vehicle?.registrationNumber || booking.id}
                </div>
                <div className="text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {booking.pickupAddress} → {booking.dropAddress}
                </div>
                <div className="text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {booking.travelDate} · {booking.pickupTime} · Driver: {driver?.driverName || 'Unassigned'}
                </div>
              </div>
            </div>
          )}

          {type === 'receipt' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-3">
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {settings.businessName || 'MG TRAVELS'}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {settings.businessAddress} · {settings.phoneNumber}
                  </div>
                  {settings.gstNumber && (
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      GSTIN: {settings.gstNumber}
                    </div>
                  )}
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                    receiptPaymentStatus === 'Given'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'
                  }`}
                >
                  {receiptPaymentStatus === 'Given' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  <span>Payment {receiptPaymentStatus}</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80">
                  <div className="text-[11px] text-slate-400">Total Amount</div>
                  <div className="font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                    {settings.currency}{receiptTotal.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80">
                  <div className="text-[11px] text-slate-400">Paid</div>
                  <div className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
                    {settings.currency}{receiptPaid.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80">
                  <div className="text-[11px] text-slate-400">Balance Due</div>
                  <div className={`font-bold tabular-nums mt-0.5 ${receiptBalance > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    {settings.currency}{receiptBalance.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
                <span>
                  ID: <strong className="font-mono text-slate-700 dark:text-slate-200">{booking?.id || transaction?.id}</strong>
                  {vehicle ? ` · ${vehicle.vehicleName} (${vehicle.registrationNumber})` : ''}
                  {driver ? ` · Driver: ${driver.driverName}` : ''}
                </span>
                <span className="tabular-nums">{booking?.travelDate || transaction?.date}</span>
              </div>
            </div>
          )}

          <div className={`grid grid-cols-1 ${type === 'customer_to_driver' ? 'sm:grid-cols-2' : ''} gap-3 print:hidden`}>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Customer Name (Optional)
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => handleCustomerFieldUpdate(e.target.value, customerPhone)}
                placeholder="e.g. Rohit Sharma"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {type === 'customer_to_driver' && (
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Customer Contact Number (Optional)
                </label>
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => handleCustomerFieldUpdate(customerName, e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          <div className="print:hidden">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              {type === 'customer_to_driver'
                ? 'Driver WhatsApp Number'
                : 'Customer WhatsApp Number (Optional — leave blank to pick in WhatsApp)'}
            </label>
            <input
              type="text"
              value={recipientPhone}
              onChange={(e) => setRecipientPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="print:hidden">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
              Preview &amp; Edit WhatsApp Message
            </label>
            <textarea
              rows={type === 'receipt' ? 7 : 8}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 print:hidden">
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy Text'}</span>
              </button>

              {type === 'receipt' && (
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-blue-200 dark:border-blue-800 rounded-xl transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / PDF</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={closeWhatsAppModal}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSendWhatsApp}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold rounded-xl shadow-sm transition-all text-xs"
              >
                <Send className="w-4 h-4" />
                <span>Open WhatsApp &amp; Send</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
