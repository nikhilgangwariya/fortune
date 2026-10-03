import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { X, Bell, CheckCheck } from 'lucide-react';

export default function NotificationsModal({ onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.getNotifications();
      if (res.success) {
        setNotifications(res.notifications || []);
      }
    } catch {}
    setLoading(false);
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#131B2E] border border-amber-400 dark:border-amber-500/40 shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-100 via-purple-100 to-emerald-100 dark:from-amber-600/30 dark:via-purple-950/40 dark:to-amber-600/30 p-4 sm:p-5 border-b border-amber-300 dark:border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-200 dark:bg-amber-500/20 border border-amber-400 dark:border-amber-500/40 flex items-center justify-center">
              <Bell className="w-5 h-5 text-amber-800 dark:text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">NOTIFICATIONS</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Fortune updates & announcements</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleMarkAllRead}
              className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-300 hover:text-amber-600"
              title="Mark all read"
            >
              <CheckCheck className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800/80 text-slate-700 dark:text-slate-400 hover:text-black dark:hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="p-4 overflow-y-auto space-y-2 flex-1">
          {loading ? (
            <div className="text-center py-8 text-xs font-bold text-amber-600 dark:text-amber-400">Loading updates...</div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-10 text-xs font-semibold text-slate-500">
              No notifications right now.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id || n._id}
                className={`p-3.5 rounded-2xl border transition ${
                  n.read
                    ? 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800/60 opacity-85'
                    : 'bg-amber-50 dark:bg-slate-900 border-amber-300 dark:border-amber-500/30 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-black text-slate-900 dark:text-white">{n.title}</div>
                  <div className="text-[10px] text-slate-500">
                    {new Date(n.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300 mt-1 font-medium">{n.message}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
