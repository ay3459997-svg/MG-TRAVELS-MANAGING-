import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { BookingStatus, PaymentStatus, Transaction, TripType } from '../types';
import {
  Sparkles,
  Send,
  Car,
  Radio,
  CheckCircle2,
  IndianRupee,
  ArrowRight,
  Trash2,
  AlertCircle,
  Loader2,
  Bot,
} from 'lucide-react';

interface AgentAction {
  type: 'update_booking_status' | 'update_booking_payment' | 'create_booking' | 'add_expense' | 'navigate_tab';
  payload: Record<string, unknown>;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  actions?: AgentAction[];
  error?: boolean;
}

const VALID_STATUSES: BookingStatus[] = [
  'Pending',
  'Confirmed',
  'Driver Assigned',
  'Ongoing',
  'Completed',
  'Cancelled',
];

const VALID_TRIP_TYPES: TripType[] = [
  'Local (8hrs/80km)',
  'Outstation',
  'Airport Transfer',
  'Round Trip',
  'One Way Drop',
];

const VALID_EXPENSE_CATS: Transaction['category'][] = [
  'Driver Payment',
  'Fuel',
  'Maintenance',
  'Repair',
  'Toll',
  'Parking',
  'Insurance',
  'Other',
];

const VALID_PAYMENT_METHODS: Transaction['paymentMethod'][] = [
  'Cash',
  'UPI',
  'Bank Transfer',
  'Card',
  'Other',
];

export const AIAgentView: React.FC = () => {
  const {
    bookings,
    vehicles,
    drivers,
    transactions,
    settings,
    platformMode,
    updateBooking,
    addBooking,
    addTransaction,
    setActiveTab,
  } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hello! I am your ${settings.businessName || 'MG TRAVELS'} AI Operations Agent. I can check ongoing or completed trips, recommend available cars & drivers, calculate revenue/profit, create bookings, or update booking statuses for you.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const ongoingCount = bookings.filter((b) => b.bookingStatus === 'Ongoing').length;
  const completedCount = bookings.filter((b) => b.bookingStatus === 'Completed').length;
  const availableCarsCount = vehicles.filter((v) => v.availabilityStatus === 'Available').length;
  const totalIncome = transactions.filter((t) => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);

  const quickPrompts = [
    'Show ongoing and completed bookings',
    'Which cars are available right now?',
    'Summarize revenue, expenses and net profit',
    bookings.find((b) => b.bookingStatus !== 'Completed')
      ? `Mark ${bookings.find((b) => b.bookingStatus !== 'Completed')?.id} as Ongoing`
      : 'Create a new booking for tomorrow',
  ];

  const executeActions = (actions: AgentAction[]) => {
    const today = new Date().toISOString().split('T')[0];

    for (const action of actions) {
      const p = action.payload || {};

      if (action.type === 'update_booking_status') {
        const bookingId = String(p.bookingId || '');
        const status = String(p.status || '') as BookingStatus;
        if (bookingId && VALID_STATUSES.includes(status)) {
          updateBooking(bookingId, { bookingStatus: status });
        }
      } else if (action.type === 'update_booking_payment') {
        const bookingId = String(p.bookingId || '');
        const paymentStatus = String(p.paymentStatus || '') as PaymentStatus;
        if (bookingId && (paymentStatus === 'Pending' || paymentStatus === 'Given')) {
          updateBooking(bookingId, { paymentStatus });
        }
      } else if (action.type === 'create_booking') {
        const rawTrip = String(p.tripType || 'Outstation');
        const tripType: TripType = VALID_TRIP_TYPES.includes(rawTrip as TripType)
          ? (rawTrip as TripType)
          : 'Outstation';
        const rawStatus = String(p.bookingStatus || 'Confirmed');
        const bookingStatus: BookingStatus = VALID_STATUSES.includes(rawStatus as BookingStatus)
          ? (rawStatus as BookingStatus)
          : 'Confirmed';

        addBooking({
          bookingDate: today,
          travelDate: String(p.travelDate || today),
          pickupTime: String(p.pickupTime || '09:00 AM'),
          vehicleId: String(p.vehicleId || vehicles[0]?.id || ''),
          driverId: String(p.driverId || drivers[0]?.id || ''),
          pickupAddress: String(p.pickupAddress || 'City Center'),
          dropAddress: String(p.dropAddress || 'Airport'),
          tripType,
          totalKilometres: Number(p.totalKilometres) || 120,
          bookingAmount: Number(p.bookingAmount) || 3000,
          advancePayment: Number(p.advancePayment) || 0,
          bookingStatus,
          notes: p.notes ? String(p.notes) : 'Created by MG TRAVELS AI Agent',
        });
      } else if (action.type === 'add_expense') {
        const rawCat = String(p.category || 'Other');
        const category: Transaction['category'] = VALID_EXPENSE_CATS.includes(rawCat as Transaction['category'])
          ? (rawCat as Transaction['category'])
          : 'Other';
        const rawMethod = String(p.paymentMethod || 'Cash');
        const paymentMethod: Transaction['paymentMethod'] = VALID_PAYMENT_METHODS.includes(rawMethod as Transaction['paymentMethod'])
          ? (rawMethod as Transaction['paymentMethod'])
          : 'Cash';

        addTransaction({
          date: today,
          type: 'Expense',
          category,
          amount: Number(p.amount) || 0,
          paymentMethod,
          notes: String(p.notes || 'Added by AI Agent'),
        });
      } else if (action.type === 'navigate_tab') {
        const tab = String(p.tab || '');
        if (tab) {
          setActiveTab(tab);
        }
      }
    }
  };

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const contextSnapshot = {
        businessName: settings.businessName,
        currency: settings.currency,
        summary: {
          totalBookings: bookings.length,
          ongoingBookings: ongoingCount,
          completedBookings: completedCount,
          availableCars: availableCarsCount,
          totalCars: vehicles.length,
          totalDrivers: drivers.length,
          totalIncome,
          totalExpense,
          netProfit: totalIncome - totalExpense,
          pendingPayments: bookings.reduce((s, b) => s + b.remainingPayment, 0),
        },
        bookings: bookings.map((b) => {
          const car = vehicles.find((v) => v.id === b.vehicleId);
          const drv = drivers.find((d) => d.id === b.driverId);
          return {
            id: b.id,
            travelDate: b.travelDate,
            pickupTime: b.pickupTime,
            status: b.bookingStatus,
            car: car ? `${car.vehicleName} (${car.registrationNumber})` : 'Unassigned',
            vehicleId: b.vehicleId,
            driver: drv?.driverName || 'Unassigned',
            driverId: b.driverId,
            pickupAddress: b.pickupAddress,
            dropAddress: b.dropAddress,
            tripType: b.tripType,
            totalKilometres: b.totalKilometres,
            bookingAmount: b.bookingAmount,
            advancePayment: b.advancePayment,
            remainingPayment: b.remainingPayment,
            paymentStatus: b.paymentStatus ?? (b.remainingPayment === 0 ? 'Given' : 'Pending'),
          };
        }),
        vehicles: vehicles.map((v) => ({
          id: v.id,
          vehicleName: v.vehicleName,
          registrationNumber: v.registrationNumber,
          model: v.model,
          category: v.category,
          seatingCapacity: v.seatingCapacity,
          fuelType: v.fuelType,
          availabilityStatus: v.availabilityStatus,
          insuranceExpiry: v.insuranceExpiry,
          fitnessExpiry: v.fitnessExpiry,
          permitExpiry: v.permitExpiry,
        })),
        drivers: drivers.map((d) => ({
          id: d.id,
          driverName: d.driverName,
          mobileNumber: d.mobileNumber,
          availabilityStatus: d.availabilityStatus,
        })),
      };

      const res = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages
            .filter((m) => m.id !== 'welcome' && !m.error)
            .map((m) => ({ role: m.role, text: m.text })),
          contextSnapshot,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Request failed with status ${res.status}`);
      }

      const actions: AgentAction[] = Array.isArray(data.actions) ? data.actions : [];
      if (actions.length > 0) {
        executeActions(actions);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'Done.',
          actions,
        },
      ]);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : 'Could not reach AI Agent service.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: errMsg,
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const formatActionLabel = (a: AgentAction) => {
    if (a.type === 'update_booking_status') {
      return `Status Updated: ${a.payload.bookingId} -> ${a.payload.status}`;
    }
    if (a.type === 'update_booking_payment') {
      return `Payment Updated: ${a.payload.bookingId} -> ${a.payload.paymentStatus}`;
    }
    if (a.type === 'create_booking') {
      return `Booking Created: ${a.payload.pickupAddress} → ${a.payload.dropAddress}`;
    }
    if (a.type === 'add_expense') {
      return `Expense Logged: ${a.payload.category} (${settings.currency}${a.payload.amount})`;
    }
    if (a.type === 'navigate_tab') {
      return `Opened ${a.payload.tab}`;
    }
    return a.type;
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 p-3 md:p-6 gap-4">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 md:p-5 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shadow-blue-600/25 shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                MG TRAVELS AI Agent
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-[10px] font-semibold">
                Live Fleet Actions
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ask questions, track ongoing &amp; completed trips, or execute bookings &amp; status updates
            </p>
          </div>
        </div>

        <button
          onClick={() =>
            setMessages([
              {
                id: 'welcome',
                role: 'assistant',
                text: `Chat cleared. Ready to assist with ${settings.businessName || 'MG TRAVELS'} bookings, cars, drivers, and accounts.`,
              },
            ])
          }
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Chat</span>
        </button>
      </div>

      {/* Live Fleet Context Strip */}
      <div className={`grid gap-2.5 shrink-0 ${platformMode === 'android' ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
        <div className="bg-white dark:bg-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5">
          <Radio className="w-4 h-4 text-blue-600 shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">{ongoingCount}</div>
            <div className="text-[11px] text-slate-500 truncate">Ongoing Trips</div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">{completedCount}</div>
            <div className="text-[11px] text-slate-500 truncate">Completed</div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5">
          <Car className="w-4 h-4 text-amber-600 shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">{availableCarsCount}/{vehicles.length}</div>
            <div className="text-[11px] text-slate-500 truncate">Cars Ready</div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5">
          <IndianRupee className="w-4 h-4 text-teal-600 shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums truncate">
              {settings.currency}{(totalIncome - totalExpense).toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-slate-500 truncate">Net Profit</div>
          </div>
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] md:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed space-y-2 ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-br-sm'
                    : msg.error
                      ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-bl-sm'
                      : 'bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                }`}
              >
                {msg.error && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Agent Error</span>
                  </div>
                )}

                <div className="whitespace-pre-wrap">{msg.text}</div>

                {msg.actions && msg.actions.length > 0 && (
                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex flex-wrap gap-1.5">
                    {msg.actions.map((act, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          if (act.type === 'update_booking_status' || act.type === 'create_booking') {
                            setActiveTab('bookings');
                          } else if (act.type === 'add_expense') {
                            setActiveTab('money');
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-semibold hover:bg-emerald-100 transition-colors"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{formatActionLabel(act)}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 rounded-2xl rounded-bl-sm px-4 py-3 text-xs flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                <span>Analyzing fleet data...</span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Suggested Prompts */}
        <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto bg-slate-50/70 dark:bg-slate-900/60">
          <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => sendMessage(prompt)}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-400 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap transition-colors disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-3 md:p-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5 bg-white dark:bg-slate-900"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask AI Agent (e.g., 'Mark BK-2026-002 as Completed' or 'Which cars are free?')..."
            className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium flex items-center gap-1.5 shadow-sm shadow-blue-600/20 transition-all shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
