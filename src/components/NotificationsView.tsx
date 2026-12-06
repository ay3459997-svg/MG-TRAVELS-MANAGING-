import React from 'react';
import { useApp } from '../context/AppContext';
import { Bell, CheckCircle2, Clock, AlertCircle, Trash2, Check } from 'lucide-react';

export const NotificationsView: React.FC = () => {
  const { notifications, markNotificationRead, clearAllNotifications } = useApp();

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">System Notifications</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Upcoming bookings, pending payments, vehicle document expiry & maintenance alerts</p>
        </div>

        {notifications.length > 0 && (
          <button
            onClick={clearAllNotifications}
            className="flex items-center gap-1.5 px-4 py-2 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-medium transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
            <Bell className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">No notifications</h3>
            <p className="text-xs text-slate-500 mt-1">You are all caught up with your fleet updates.</p>
          </div>
        ) : (
          notifications.map(n => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`p-5 rounded-2xl border transition-all flex items-start justify-between cursor-pointer ${
                n.read 
                  ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-80' 
                  : 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/50 shadow-xs'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`p-2.5 rounded-xl mt-0.5 ${
                  n.type === 'payment' ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-600' :
                  n.type === 'expiry' ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-600' :
                  'bg-blue-100 dark:bg-blue-900/40 text-blue-600'
                }`}>
                  {n.type === 'payment' ? <Clock className="w-5 h-5" /> :
                   n.type === 'expiry' ? <AlertCircle className="w-5 h-5" /> :
                   <Bell className="w-5 h-5" />}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">{n.title}</h4>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-blue-600"></span>}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{n.message}</p>
                  <span className="text-[10px] text-slate-400 mt-2 block">{n.timestamp}</span>
                </div>
              </div>

              {!n.read && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    markNotificationRead(n.id);
                  }}
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-blue-600 transition-colors"
                  title="Mark as read"
                >
                  <Check className="w-4 h-4" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
