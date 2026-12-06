import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  Search,
  Trash2,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  XCircle,
  CheckSquare,
  Square,
  Receipt,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { PaymentStatus } from '../types';

export const MoneyManager: React.FC = () => {
  const { transactions, bookings, addTransaction, updateTransaction, deleteTransaction, openWhatsAppModal, settings, platformMode } = useApp();
  const [filterType, setFilterType] = useState<'All' | 'Income' | 'Expense'>('All');
  const [paymentFilter, setPaymentFilter] = useState<'All' | PaymentStatus>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    type: 'Income' as 'Income' | 'Expense',
    category: 'Booking Income' as any,
    amount: 1500,
    paymentMethod: 'UPI' as any,
    paymentStatus: 'Given' as PaymentStatus,
    notes: '',
  });

  const totalIncome = transactions.filter(t => t.type === 'Income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'Expense').reduce((acc, t) => acc + t.amount, 0);
  const netProfit = totalIncome - totalExpenses;
  const pendingPayments = bookings.reduce((acc, b) => acc + b.remainingPayment, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addTransaction({
      date: new Date().toISOString().split('T')[0],
      type: formData.type,
      category: formData.category,
      amount: Number(formData.amount),
      paymentMethod: formData.paymentMethod,
      paymentStatus: formData.paymentStatus,
      notes: formData.notes,
    });
    setShowModal(false);
  };

  const filteredTransactions = transactions.filter(t => {
    const effectiveStatus: PaymentStatus = t.paymentStatus ?? 'Given';
    const matchesType = filterType === 'All' || t.type === filterType;
    const matchesPay = paymentFilter === 'All' || effectiveStatus === paymentFilter;
    const matchesSearch =
      t.notes.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesPay && matchesSearch;
  });

  const renderAddModal = () =>
    showModal && (
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="bg-[#1D63ED] text-white px-6 py-4 flex items-center justify-between">
            <h3 className="font-bold text-lg">Add New Transaction</h3>
            <button onClick={() => setShowModal(false)} className="p-1 hover:bg-white/20 rounded-lg">
              <XCircle className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Type</label>
                <select
                  value={formData.type}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      type: e.target.value as any,
                      category: e.target.value === 'Income' ? 'Booking Income' : 'Fuel',
                    })
                  }
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                >
                  <option value="Income">Income</option>
                  <option value="Expense">Expense</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Payment Method</label>
                <select
                  value={formData.paymentMethod}
                  onChange={e => setFormData({ ...formData, paymentMethod: e.target.value as any })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                >
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Card">Card</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value as any })}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
              >
                {formData.type === 'Income' ? (
                  <>
                    <option value="Booking Income">Booking Income</option>
                    <option value="Advance Payment">Advance Payment</option>
                    <option value="Remaining Payment">Remaining Payment</option>
                    <option value="Additional Income">Additional Income</option>
                  </>
                ) : (
                  <>
                    <option value="Fuel">Fuel</option>
                    <option value="Driver Payment">Driver Payment</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Repair">Repair</option>
                    <option value="Toll">Toll</option>
                    <option value="Parking">Parking</option>
                    <option value="Insurance">Insurance</option>
                    <option value="Other">Other</option>
                  </>
                )}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={formData.amount}
                  onChange={e => setFormData({ ...formData, amount: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Payment Status</label>
                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, paymentStatus: 'Pending' })}
                    className={`flex items-center justify-center gap-1 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                      formData.paymentStatus === 'Pending'
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {formData.paymentStatus === 'Pending' ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                    <span>Pending</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, paymentStatus: 'Given' })}
                    className={`flex items-center justify-center gap-1 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                      formData.paymentStatus === 'Given'
                        ? 'bg-[#16A34A] text-white border-[#16A34A]'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {formData.paymentStatus === 'Given' ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                    <span>Given</span>
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Notes / Description</label>
              <input
                type="text"
                required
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
                className="px-5 py-2.5 bg-[#1D63ED] hover:bg-[#1552CC] text-white rounded-xl font-medium text-sm shadow-md"
              >
                Save Transaction
              </button>
            </div>
          </form>
        </div>
      </div>
    );

  // Android Mobile Layout matching reference Money Management screen (screen 5)
  if (platformMode === 'android') {
    return (
      <div className="flex-1 overflow-y-auto bg-[#F1F5FA] dark:bg-slate-950 p-4 space-y-3.5 pb-20 relative">
        {/* Segmented Tabs: Income / Expense / Summary (All) */}
        <div className="grid grid-cols-3 gap-2">
          {(['Income', 'Expense', 'All'] as const).map(tab => {
            const label = tab === 'All' ? 'Summary' : tab;
            const active = filterType === tab;
            return (
              <button
                key={tab}
                onClick={() => setFilterType(tab)}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-[#1D63ED] text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* 2-Column Total Income & Total Expenses */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 text-center shadow-xs">
            <div className="w-8 h-8 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[#16A34A] flex items-center justify-center font-bold text-sm">
              {settings.currency}
            </div>
            <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100 mt-1.5 tabular-nums">
              {settings.currency}{totalIncome.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-slate-500">Total Income</div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 text-center shadow-xs">
            <div className="w-8 h-8 mx-auto rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center font-bold text-sm">
              {settings.currency}
            </div>
            <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100 mt-1.5 tabular-nums">
              {settings.currency}{totalExpenses.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-slate-500">Total Expenses</div>
          </div>
        </div>

        {/* Bold Green Net Profit Hero Card */}
        <div className="bg-gradient-to-r from-[#16A34A] to-[#15803D] text-white p-4 rounded-2xl shadow-md shadow-emerald-600/20 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-emerald-100">Net Profit</div>
            <div className="text-2xl font-extrabold mt-0.5 tabular-nums">
              {settings.currency}{netProfit.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-emerald-100 mt-1 tabular-nums">
              Pending Bal: {settings.currency}{pendingPayments.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="flex items-end gap-1.5 h-12 pr-1" aria-hidden="true">
            <span className="w-2.5 h-4 bg-white/75 rounded-t-sm" />
            <span className="w-2.5 h-7 bg-white/85 rounded-t-sm" />
            <span className="w-2.5 h-10 bg-white rounded-t-sm" />
            <span className="w-2.5 h-12 bg-white rounded-t-sm" />
          </div>
        </div>

        {/* Payment Filter Chips */}
        <div className="flex items-center gap-2">
          {(['All', 'Pending', 'Given'] as const).map(p => (
            <button
              key={p}
              onClick={() => setPaymentFilter(p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                paymentFilter === p
                  ? p === 'Pending'
                    ? 'bg-amber-500 text-white'
                    : p === 'Given'
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-slate-800 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {p === 'All' ? 'All Payments' : `Pay ${p}`}
            </button>
          ))}
        </div>

        {/* Recent Transactions List */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Recent Transactions</h3>
            <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
              {filteredTransactions.length} entries
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredTransactions.map(t => {
              const payStatus: PaymentStatus = t.paymentStatus ?? 'Given';
              const linkedBooking = t.bookingId ? bookings.find(b => b.id === t.bookingId) : undefined;
              const isIncome = t.type === 'Income';

              return (
                <div key={t.id} className="p-3.5 flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        isIncome
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-[#16A34A]'
                          : 'bg-rose-50 dark:bg-rose-950/50 text-rose-600'
                      }`}
                    >
                      {isIncome ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {t.category}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {t.date} · {t.paymentMethod}
                      </div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <button
                          type="button"
                          onClick={() => updateTransaction(t.id, { paymentStatus: payStatus === 'Given' ? 'Pending' : 'Given' })}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                            payStatus === 'Given'
                              ? 'bg-emerald-50 text-[#16A34A] dark:bg-emerald-950/50'
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50'
                          }`}
                        >
                          {payStatus === 'Given' ? <CheckSquare className="w-3 h-3" /> : <Square className="w-3 h-3" />}
                          <span>Pay {payStatus}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="text-right">
                      <div className={`text-xs font-bold tabular-nums ${isIncome ? 'text-[#16A34A]' : 'text-rose-600'}`}>
                        {isIncome ? '+' : '-'}{settings.currency}{t.amount.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openWhatsAppModal('receipt', linkedBooking, t)}
                      className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-[#1D63ED]"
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
            setFormData({ type: 'Income', category: 'Booking Income', amount: 2000, paymentMethod: 'UPI', paymentStatus: 'Given', notes: '' });
            setShowModal(true);
          }}
          className="fixed bottom-20 right-5 md:absolute md:bottom-20 md:right-4 z-30 w-12 h-12 rounded-full bg-[#1D63ED] hover:bg-[#1552CC] text-white shadow-lg shadow-blue-600/35 flex items-center justify-center"
          title="Add Transaction"
        >
          <Plus className="w-6 h-6" />
        </button>

        {renderAddModal()}
      </div>
    );
  }

  // Windows Desktop View
  return (
    <div className="flex-1 overflow-y-auto bg-[#F1F5FA] dark:bg-slate-950 p-5 md:p-7 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-xs border border-slate-200/80 dark:border-slate-800">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Income &amp; Expenses</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Track income, operational expenses, profit, payment status, and receipts</p>
        </div>
        <button
          onClick={() => {
            setFormData({ type: 'Income', category: 'Booking Income', amount: 2000, paymentMethod: 'UPI', paymentStatus: 'Given', notes: '' });
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#1D63ED] hover:bg-[#1552CC] text-white font-semibold rounded-xl shadow-sm transition-all text-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add Transaction</span>
        </button>
      </div>

      {/* Metrics Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Income</p>
            <h3 className="text-2xl font-bold text-[#16A34A] dark:text-emerald-400 mt-1 tabular-nums">
              {settings.currency}{totalIncome.toLocaleString('en-IN')}
            </h3>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 text-[#16A34A] rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Expenses</p>
            <h3 className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1 tabular-nums">
              {settings.currency}{totalExpenses.toLocaleString('en-IN')}
            </h3>
          </div>
          <div className="p-3 bg-rose-50 dark:bg-rose-900/30 text-rose-600 rounded-xl">
            <TrendingDown className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Net Profit</p>
            <h3 className="text-2xl font-bold text-[#1D63ED] dark:text-blue-400 mt-1 tabular-nums">
              {settings.currency}{netProfit.toLocaleString('en-IN')}
            </h3>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-[#1D63ED] rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pending Balances</p>
            <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1 tabular-nums">
              {settings.currency}{pendingPayments.toLocaleString('en-IN')}
            </h3>
          </div>
          <div className="p-3 bg-amber-50 dark:bg-amber-900/30 text-amber-600 rounded-xl">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {['All', 'Income', 'Expense'].map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type as any)}
              className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-all ${
                filterType === type
                  ? 'bg-[#1D63ED] text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              {type}
            </button>
          ))}
          <span className="text-slate-300 dark:text-slate-700">|</span>
          {(['All', 'Pending', 'Given'] as const).map(p => (
            <button
              key={p}
              onClick={() => setPaymentFilter(p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                paymentFilter === p
                  ? p === 'Pending'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : p === 'Given'
                      ? 'bg-[#16A34A] text-white shadow-xs'
                      : 'bg-slate-800 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              {p === 'All' ? 'All Payments' : `Pay ${p}`}
            </button>
          ))}
        </div>
      </div>

      {/* Transaction Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs font-semibold border-b border-slate-200 dark:border-slate-800">
                <th className="py-3 px-5">Transaction ID</th>
                <th className="py-3 px-5">Date</th>
                <th className="py-3 px-5">Type</th>
                <th className="py-3 px-5">Category</th>
                <th className="py-3 px-5">Method</th>
                <th className="py-3 px-5">Payment Status</th>
                <th className="py-3 px-5">Notes</th>
                <th className="py-3 px-5 text-right">Amount</th>
                <th className="py-3 px-5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filteredTransactions.map(t => {
                const payStatus: PaymentStatus = t.paymentStatus ?? 'Given';
                const linkedBooking = t.bookingId ? bookings.find(b => b.id === t.bookingId) : undefined;
                return (
                  <tr key={t.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-5 font-mono font-semibold text-[#1D63ED] dark:text-blue-400 text-xs">{t.id}</td>
                    <td className="py-3.5 px-5 text-slate-600 dark:text-slate-400 tabular-nums text-xs">{t.date}</td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                          t.type === 'Income'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                        }`}
                      >
                        {t.type === 'Income' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        <span>{t.type}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-5 font-medium text-slate-800 dark:text-slate-200 text-xs">{t.category}</td>
                    <td className="py-3.5 px-5 text-slate-600 dark:text-slate-400 text-xs">{t.paymentMethod}</td>
                    <td className="py-3.5 px-5">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateTransaction(t.id, { paymentStatus: 'Pending' })}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
                            payStatus === 'Pending'
                              ? 'bg-amber-500 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-amber-600'
                          }`}
                        >
                          {payStatus === 'Pending' ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                          <span>Pending</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => updateTransaction(t.id, { paymentStatus: 'Given' })}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
                            payStatus === 'Given'
                              ? 'bg-[#16A34A] text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-emerald-600'
                          }`}
                        >
                          {payStatus === 'Given' ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                          <span>Given</span>
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-slate-500 dark:text-slate-400 text-xs truncate max-w-xs">{t.notes}</td>
                    <td className={`py-3.5 px-5 text-right font-bold tabular-nums text-xs ${t.type === 'Income' ? 'text-[#16A34A] dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {t.type === 'Income' ? '+' : '-'}{settings.currency}{t.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      <div className="inline-flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => openWhatsAppModal('receipt', linkedBooking, t)}
                          className="p-1.5 text-[#1D63ED] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"
                          title="Send Receipt"
                        >
                          <Receipt className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete transaction ${t.id}?`)) deleteTransaction(t.id);
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                          title="Delete Transaction"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {renderAddModal()}
    </div>
  );
};
