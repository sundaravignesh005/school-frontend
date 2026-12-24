
'use client';

import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '@/lib/store/auth.store';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { NotificationsApi, AppNotification } from '@/lib/api/notifications.api';

const typeMeta: Record<string, { icon: string; ring: string }> = {
  Notice: { icon: '📢', ring: 'bg-blue-50 text-blue-600' },
  Admission: { icon: '🎓', ring: 'bg-emerald-50 text-emerald-600' },
  Application: { icon: '📄', ring: 'bg-amber-50 text-amber-600' },
  Enquiry: { icon: '📝', ring: 'bg-indigo-50 text-indigo-600' },
  Payment: { icon: '💳', ring: 'bg-violet-50 text-violet-600' },
  General: { icon: '🔔', ring: 'bg-slate-100 text-slate-600' },
};

function timeAgo(dateStr: string) {
  const seconds = Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / 1000
  );

  if (seconds < 60) return 'just now';

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
}

export function Header() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const [list, count] = await Promise.all([
        NotificationsApi.getAll(),
        NotificationsApi.getUnreadCount(),
      ]);

      setNotifications(Array.isArray(list) ? list : []);
      setUnread(count);
    } catch {
      // Notifications are best-effort.
    }
  };

  useEffect(() => {
    if (!user) return;

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handler);

    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleNotificationClick = async (n: AppNotification) => {
    if (!n.isRead) {
      NotificationsApi.markRead(n._id).catch(() => {});

      setNotifications(prev =>
        prev.map(x =>
          x._id === n._id ? { ...x, isRead: true } : x
        )
      );

      setUnread(c => Math.max(0, c - 1));
    }

    setOpen(false);

    if (n.link) router.push(n.link);
  };

  const handleMarkAll = async () => {
    try {
      await NotificationsApi.markAllRead();

      setNotifications(prev =>
        prev.map(x => ({ ...x, isRead: true }))
      );

      setUnread(0);
    } catch {}
  };

  if (!user) return null;

  return (
    <header className="sticky top-0 z-30 w-full border-b border-blue-100 bg-white/95 px-3 py-3 shadow-sm shadow-blue-900/[0.03] backdrop-blur-xl sm:px-5 sm:py-3.5 lg:px-6">

      <div className="flex min-w-0 items-center justify-between gap-2 sm:gap-4">

        {/* Welcome Section */}
        <div className="min-w-0 flex-1">

          <div className="flex items-center gap-2">

            <span className="hidden h-2 w-2 shrink-0 rounded-full bg-blue-600 sm:block" />

            <h2 className="truncate text-sm font-bold tracking-tight text-[#123D78] sm:text-base lg:text-lg">
              Welcome back, {user.firstName}
            </h2>

          </div>

          <p className="mt-1 truncate text-[10px] font-medium text-blue-500 sm:text-xs">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>

        </div>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3 lg:gap-4">

          {/* Notifications */}
          <div className="relative" ref={panelRef}>

            <button
              onClick={() => setOpen(o => !o)}
              className={`relative flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200 sm:h-10 sm:w-10 ${
                open
                  ? 'border-blue-200 bg-blue-100 text-blue-700'
                  : 'border-blue-100 bg-blue-50 text-blue-600 hover:border-blue-200 hover:bg-blue-100'
              }`}
              aria-label="Notifications"
              aria-expanded={open}
            >
              <svg
                className="h-[18px] w-[18px] sm:h-5 sm:w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>

              {unread > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-blue-600 px-1 text-[9px] font-bold text-white shadow-sm">
                  {unread > 99 ? '99+' : unread}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {open && (
              <div className="absolute right-0 z-50 mt-3 w-[calc(100vw-24px)] max-w-96 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-2xl shadow-blue-950/10 sm:w-96">

                <div className="flex items-center justify-between gap-2 border-b border-blue-100 bg-blue-50/70 px-3 py-3.5 sm:px-4 sm:py-4">

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#123D78]">
                      Notifications
                    </p>

                    <p className="mt-0.5 text-[10px] text-blue-500 sm:text-[11px]">
                      Stay updated with school activities
                    </p>
                  </div>

                  {unread > 0 && (
                    <button
                      onClick={handleMarkAll}
                      className="shrink-0 rounded-lg px-2 py-1.5 text-[10px] font-semibold text-blue-700 transition-colors hover:bg-blue-100 sm:px-2.5 sm:text-xs"
                    >
                      Mark all read
                    </button>
                  )}

                </div>

                <div className="max-h-[65vh] overflow-y-auto">

                  {notifications.length === 0 ? (
                    <div className="py-12 text-center">

                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
                        🔕
                      </div>

                      <p className="text-sm font-semibold text-slate-700">
                        No notifications yet
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        You're all caught up!
                      </p>

                    </div>
                  ) : (
                    notifications.map(n => {
                      const meta = typeMeta[n.type] || typeMeta.General;

                      return (
                        <button
                          key={n._id}
                          onClick={() => handleNotificationClick(n)}
                          className={`flex w-full items-start gap-2.5 border-b border-slate-100 px-3 py-3 text-left transition-colors last:border-0 sm:gap-3 sm:px-4 sm:py-3.5 ${
                            !n.isRead
                              ? 'bg-blue-50/60 hover:bg-blue-50'
                              : 'bg-white hover:bg-slate-50'
                          }`}
                        >

                          <span
                            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm sm:h-9 sm:w-9 ${meta.ring}`}
                          >
                            {meta.icon}
                          </span>

                          <span className="min-w-0 flex-1">

                            <span
                              className={`block truncate text-xs sm:text-sm ${
                                n.isRead
                                  ? 'font-medium text-slate-600'
                                  : 'font-bold text-[#123D78]'
                              }`}
                            >
                              {n.title}
                            </span>

                            {n.message && (
                              <span className="mt-1 block truncate text-[11px] text-slate-500 sm:text-xs">
                                {n.message}
                              </span>
                            )}

                            <span className="mt-1.5 block text-[10px] font-medium text-blue-400 sm:text-[11px]">
                              {timeAgo(n.createdAt)}
                            </span>

                          </span>

                          {!n.isRead && (
                            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blue-600 ring-4 ring-blue-100" />
                          )}

                        </button>
                      );
                    })
                  )}

                </div>

                <div className="border-t border-blue-100 bg-slate-50 px-3 py-2.5 sm:px-4">
                  <p className="text-center text-[9px] font-medium tracking-wide text-slate-400 sm:text-[10px]">
                    SCHOOL ERP NOTIFICATION CENTER
                  </p>
                </div>

              </div>
            )}

          </div>

          {/* User Profile */}
          <div className="flex shrink-0 items-center gap-2 border-l border-blue-100 pl-2 sm:gap-3 sm:pl-3 lg:pl-4">

            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold leading-tight text-[#123D78]">
                {user.firstName} {user.lastName}
              </p>

              <p className="mt-1 text-[11px] font-medium text-blue-500">
                {String(user.role).replace(/([A-Z])/g, ' $1').trim()}
              </p>
            </div>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1D65C1] to-[#123D78] text-xs font-bold text-white shadow-md shadow-blue-600/20 ring-2 ring-blue-100 sm:h-10 sm:w-10 sm:text-sm">
              {user.firstName.charAt(0)}
              {user.lastName.charAt(0)}
            </div>

          </div>

          {/* Logout */}
          <Button
            variant="secondary"
            size="sm"
            onClick={handleLogout}
            className="!h-9 !px-2.5 text-xs border border-blue-100 bg-white font-semibold text-blue-700 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 sm:!h-10 sm:!px-4 sm:text-sm"
          >
            <span className="sm:hidden">Exit</span>
            <span className="hidden sm:inline">Logout</span>
          </Button>

        </div>

      </div>
    </header>
  );
}
