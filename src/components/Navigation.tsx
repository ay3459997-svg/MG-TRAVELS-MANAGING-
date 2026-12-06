import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AppLogo } from './AppLogo';
import {
  LayoutDashboard,
  Calendar,
  Shield,
  Car,
  DollarSign,
  BarChart3,
  Cloud,
  Bell,
  Settings,
  MoreHorizontal,
  X,
  LogOut,
  Bot,
} from 'lucide-react';

export const Navigation: React.FC = () => {
  const { authUser, logout, activeTab, setActiveTab, platformMode, notifications, settings } = useApp();
  const [moreOpen, setMoreOpen] = useState(false);

  const unreadNotifs = notifications.filter(n => !n.read).length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'bookings', label: 'Bookings', icon: Calendar },
    { id: 'vehicles', label: 'Car Details', icon: Car },
    { id: 'drivers', label: 'Drivers', icon: Shield },
    { id: 'money', label: 'Income & Expenses', icon: DollarSign },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'agent', label: 'AI Agent', icon: Bot },
    { id: 'google', label: 'Google & Maps', icon: Cloud },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Match 5-tab mobile bottom nav layout: Dashboard, Bookings, Cars, Money, More
  const androidPrimaryIds = ['dashboard', 'bookings', 'vehicles', 'money'];
  const androidPrimaryItems = navItems.filter(item => androidPrimaryIds.includes(item.id));
  const androidMoreItems = navItems.filter(item => !androidPrimaryIds.includes(item.id));

  const isMoreActive = androidMoreItems.some(i => i.id === activeTab);

  const shortMobileLabel = (id: string, fallback: string) => {
    if (id === 'vehicles') return 'Cars';
    if (id === 'money') return 'Money';
    return fallback;
  };

  return (
    <>
      {/* Windows Desktop Deep Royal Cobalt Sidebar matching reference */}
      {platformMode === 'windows' && (
        <aside className="w-60 bg-gradient-to-b from-[#0B2A6F] via-[#123D9A] to-[#0E2F78] text-blue-100 flex flex-col shrink-0 hidden md:flex shadow-lg">
          {/* Brand Header */}
          <div className="px-5 py-5 border-b border-white/15 flex items-center gap-3">
            <AppLogo logo={settings.businessLogo} size="md" className="ring-2 ring-white/25" />
            <div className="min-w-0">
              <h1 className="font-bold text-white text-sm tracking-tight truncate">
                {settings.businessName || 'MG TRAVELS'}
              </h1>
              <p className="text-[11px] text-blue-200/80 truncate">Car Booking System</p>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-sm ring-1 ring-white/20'
                      : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-blue-200/80'}`} />
                    <span className="truncate whitespace-nowrap">{item.label}</span>
                  </div>
                  {item.badge ? (
                    <span className="px-2 py-0.5 bg-rose-500 text-white text-[11px] font-bold rounded-full tabular-nums">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Footer Admin Profile + Sign Out */}
          <div className="p-3.5 border-t border-white/15 bg-black/15 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white/15 text-white font-semibold flex items-center justify-center border border-white/25 text-xs shrink-0 uppercase">
                {(authUser?.name || 'Admin').slice(0, 2)}
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-semibold text-white truncate">{authUser?.name || 'Admin'}</div>
                <div className="text-[11px] text-blue-200/75 truncate">{authUser?.role || 'Administrator'}</div>
              </div>
            </div>
            <button
              onClick={logout}
              className="p-2 rounded-lg text-blue-200 hover:text-rose-300 hover:bg-white/10 transition-colors shrink-0"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>
      )}

      {/* Android Bottom Navigation + More Drawer matching reference 5-slot bar */}
      {platformMode === 'android' && (
        <>
          {moreOpen && (
            <div className="absolute inset-0 z-40 bg-slate-900/50 backdrop-blur-[1px] flex flex-col justify-end">
              <div className="flex-1" onClick={() => setMoreOpen(false)} />
              <div className="bg-white dark:bg-slate-900 rounded-t-3xl border-t border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-2xl">
                <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto -mt-1" />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">More Options</span>
                  <button
                    onClick={() => setMoreOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {androidMoreItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setMoreOpen(false);
                        }}
                        className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center relative transition-colors ${
                          isActive
                            ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-[#1D63ED] dark:text-blue-400'
                            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <Icon className="w-5 h-5 mb-1.5" />
                        <span className="text-[11px] font-medium leading-tight">{item.label}</span>
                        {item.badge ? (
                          <span className="absolute top-2 right-2 px-1.5 py-0.2 bg-rose-500 text-white text-[10px] font-bold rounded-full">
                            {item.badge}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => {
                    setMoreOpen(false);
                    logout();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center justify-center gap-2 border border-rose-200/70 dark:border-rose-900/50"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out ({authUser?.name || 'Admin'})</span>
                </button>
              </div>
            </div>
          )}

          <nav className="shrink-0 z-30 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-1.5 py-1.5 grid grid-cols-5 items-center shadow-xs">
            {androidPrimaryItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMoreOpen(false);
                  }}
                  className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors min-h-[44px] ${
                    isActive
                      ? 'text-[#1D63ED] dark:text-blue-400 font-semibold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-5 h-5 mb-0.5" />
                  <span className="text-[10px] tracking-tight whitespace-nowrap">
                    {shortMobileLabel(item.id, item.label)}
                  </span>
                </button>
              );
            })}

            <button
              onClick={() => setMoreOpen(!moreOpen)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors relative min-h-[44px] ${
                moreOpen || isMoreActive
                  ? 'text-[#1D63ED] dark:text-blue-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <MoreHorizontal className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] tracking-tight whitespace-nowrap">More</span>
              {unreadNotifs > 0 && (
                <span className="absolute top-1.5 right-3.5 w-2 h-2 bg-rose-500 rounded-full" />
              )}
            </button>
          </nav>
        </>
      )}
    </>
  );
};
