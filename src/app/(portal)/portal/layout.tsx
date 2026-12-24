'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store/auth.store';
import Link from 'next/link';
import {
  Home,
  User,
  Calendar,
  BookOpen,
  FileText,
  Bell,
  Clock3,
  LogOut,
  Menu,
  X,
  GraduationCap,
  ChevronRight,
} from 'lucide-react';

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }

    // Check if user has student portal access
    if (user?.role !== 'Student' || !user?.studentId) {
      router.push('/login');
      return;
    }

    // Check if password change is required
    if (user?.requirePasswordChange) {
      router.push('/portal/change-password');
    }
  }, [isAuthenticated, user, router]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/portal', icon: Home },
    { name: 'Attendance', path: '/portal/attendance', icon: Calendar },
    { name: 'Marks', path: '/portal/marks', icon: BookOpen },
    { name: 'Homework', path: '/portal/homework', icon: FileText },
    { name: 'Notices', path: '/portal/notices', icon: Bell },
    { name: 'Timetable', path: '/portal/timetable', icon: Clock3 },
  ];

  const currentPage = menuItems.find((item) => item.path === pathname) || menuItems[0];
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase();

  if (!isAuthenticated() || !user) {
    return null;
  }

  return (
    <div className="portal-shell min-h-screen">
      <header className="portal-mobile-header lg:hidden">
        <Link href="/portal" className="flex items-center gap-3" onClick={() => setSidebarOpen(false)}>
          <span className="portal-brand-mark"><GraduationCap size={19} /></span>
          <span className="font-semibold">Campus Portal</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen((open) => !open)}
          className="portal-icon-button"
          aria-label={sidebarOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={sidebarOpen}
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      <aside className={`portal-sidebar ${sidebarOpen ? 'portal-sidebar-open' : ''}`}>
        <div className="portal-sidebar-brand">
          <span className="portal-brand-mark"><GraduationCap size={21} /></span>
          <div>
            <p className="text-[15px] font-semibold leading-tight text-white">Campus</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-blue-100/70">Student & family</p>
          </div>
        </div>

        <div className="portal-nav-label">Your space</div>
        <nav className="portal-nav" aria-label="Student portal">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.path || (item.path !== '/portal' && pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setSidebarOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`portal-nav-link ${active ? 'portal-nav-link-active' : ''}`}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.name}</span>
                {active && <ChevronRight className="ml-auto" size={15} />}
              </Link>
            );
          })}
        </nav>

        <div className="portal-sidebar-footer">
          <div className="flex min-w-0 items-center gap-3">
            <span className="portal-avatar">{initials || 'S'}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{user.firstName} {user.lastName}</p>
              <p className="mt-0.5 text-xs text-blue-100/65">Student account</p>
            </div>
          </div>
          <button type="button" onClick={handleLogout} className="portal-logout" aria-label="Log out">
            <LogOut size={17} />
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          className="portal-overlay lg:hidden"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="portal-main-shell">
        <header className="portal-topbar">
          <div className="hidden items-center gap-2 text-sm sm:flex">
            <span className="text-slate-400">Campus</span>
            <ChevronRight size={14} className="text-slate-300" />
            <span className="font-medium text-slate-700">{currentPage.name}</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-xs font-medium uppercase tracking-[0.1em] text-slate-500 sm:block">Family access</span>
            <span className="portal-topbar-avatar">{initials || 'S'}</span>
          </div>
        </header>
        <main className="portal-content">
          <div className="portal-content-inner portal-page-enter">{children}</div>
        </main>
      </div>
    </div>
  );
}
