import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Bell, Monitor, Smartphone, CheckCircle2, Calendar, Shield, Car, Bot, ArrowLeft, Menu } from 'lucide-react';

export const TopBar: React.FC = () => {
  const {
    platformMode,
    setPlatformMode,
    activeTab,
    setActiveTab,
    notifications,
    googleAccount,
    authUser,
    bookings,
    drivers,
    vehicles,
  } = useApp();

  const [query, setQuery] = useState('');
  const [openResults, setOpenResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setOpenResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const q = query.trim().toLowerCase();
  const matchedBookings = q ? bookings.filter(b => b.id.toLowerCase().includes(q) || b.pickupAddress.toLowerCase().includes(q) || b.dropAddress.toLowerCase().includes(q)).slice(0, 3) : [];
  const matchedDrivers = q ? drivers.filter(d => d.driverName.toLowerCase().includes(q) || d.mobileNumber.includes(q)).slice(0, 3) : [];
  const matchedVehicles = q ? vehicles.filter(v => v.vehicleName.toLowerCase().includes(q) || v.registrationNumber.toLowerCase().includes(q) || v.model.toLowerCase().includes(q)).slice(0, 4) : [];

  const hasResults = matchedBookings.length + matchedDrivers.length + matchedVehicles.length > 0;

  const mobileScreenTitle: Record<string, string> = {
    dashboard: 'Dashboard',
    bookings: 'Bookings',
    vehicles: 'Car Details',
    drivers: 'Drivers',
    money: 'Money Management',
    reports: 'Reports',
    agent: 'AI Agent',
    google: 'Google & Maps',
    notifications: 'Notifications',
    settings: 'Settings',
  };

  if (platformMode === 'android') {
    const isHome = activeTab === 'dashboard';
    return (
      <header className="shrink-0 bg-[#1D63ED] text-white px-4 py-3 flex items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => setActiveTab(isHome ? 'settings' : 'dashboard')}
            className="p-1.5 -ml-1 rounded-xl hover:bg-white/15 transition-colors"
            title={isHome ? 'Settings' : 'Back to Dashboard'}
          >
            {isHome ? <Menu className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
          </button>
          <span className="font-bold text-base tracking-tight truncate">
            {mobileScreenTitle[activeTab] || 'Dashboard'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setActiveTab('agent')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors"
            title="AI Agent"
          >
            <Bot className="w-3.5 h-3.5" />
            <span>AI</span>
          </button>

          <button
            onClick={() => setPlatformMode('windows')}
            className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition-colors"
            title="Switch to Windows Desktop View"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Win</span>
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className="relative p-2 rounded-xl hover:bg-white/15 text-white transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-400 ring-2 ring-[#1D63ED]" />
            )}
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 md:px-7 py-2.5 flex items-center justify-between gap-4">
      {/* Global Search Bar */}
      <div className="relative flex-1 max-w-md" ref={searchRef}>
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpenResults(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpenResults(true);
          }}
          placeholder="Search here..."
          className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all"
        />

        {openResults && q.length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
            {!hasResults ? (
              <div className="p-4 text-xs text-slate-500 text-center">No matching records for &ldquo;{query}&rdquo;</div>
            ) : (
              <>
                {matchedBookings.map(b => (
                  <button
                    key={b.id}
                    onClick={() => { setActiveTab('bookings'); setOpenResults(false); setQuery(''); }}
                    className="w-full px-4 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="font-mono font-semibold text-blue-600">{b.id}</span>
                      <span className="text-slate-600 dark:text-slate-300 truncate">{b.pickupAddress} → {b.dropAddress}</span>
                    </div>
                    <span className="text-slate-400 shrink-0 ml-2">{b.bookingStatus}</span>
                  </button>
                ))}
                {matchedVehicles.map(v => (
                  <button
                    key={v.id}
                    onClick={() => { setActiveTab('vehicles'); setOpenResults(false); setQuery(''); }}
                    className="w-full px-4 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Car className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="font-medium text-slate-800 dark:text-slate-200">{v.vehicleName}</span>
                    </div>
                    <span className="font-mono text-slate-400">{v.registrationNumber}</span>
                  </button>
                ))}
                {matchedDrivers.map(d => (
                  <button
                    key={d.id}
                    onClick={() => { setActiveTab('drivers'); setOpenResults(false); setQuery(''); }}
                    className="w-full px-4 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Shield className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span className="font-medium text-slate-800 dark:text-slate-200">{d.driverName}</span>
                    </div>
                    <span className="text-slate-400">{d.availabilityStatus}</span>
                  </button>
                ))}
              </>
            )}
          </div>
        )}
      </div>

      {/* Right Action Cluster */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Platform Toggle */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700">
          <button
            onClick={() => setPlatformMode('windows')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 text-[#1D63ED] dark:text-blue-400 shadow-xs whitespace-nowrap"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Windows</span>
          </button>
          <button
            onClick={() => setPlatformMode('android')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white whitespace-nowrap"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Android</span>
          </button>
        </div>

        {/* AI Agent Quick Button */}
        <button
          onClick={() => setActiveTab('agent')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200/80 dark:border-blue-900 text-[#1D63ED] dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors text-xs font-semibold whitespace-nowrap"
          title="Open MG TRAVELS AI Agent"
        >
          <Bot className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">AI Agent</span>
        </button>

        {/* Notifications Bell */}
        <button
          onClick={() => setActiveTab('notifications')}
          className="relative p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 px-1.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-bold">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Admin & Google Sync */}
        <button
          onClick={() => setActiveTab('google')}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap"
        >
          <span className="w-5 h-5 rounded-full bg-[#1D63ED] text-white text-[10px] font-bold flex items-center justify-center uppercase">
            {(authUser?.name || 'Admin').slice(0, 1)}
          </span>
          <span>{authUser?.name?.split(' ')[0] || 'Admin'}</span>
          <CheckCircle2 className={`w-3.5 h-3.5 ${googleAccount.isConnected ? 'text-emerald-600' : 'text-slate-400'}`} />
        </button>
      </div>
    </header>
  );
};
