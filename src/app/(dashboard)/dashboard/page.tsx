
'use client';

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import { useAuthStore } from '@/lib/store/auth.store';
import { StudentsApi } from '@/lib/api/students.api';
import { EnquiriesApi } from '@/lib/api/enquiries.api';
import {
  NotificationsApi,
  AppNotification,
} from '@/lib/api/notifications.api';

/* ---------------- ICON COMPONENT ---------------- */

function Icon({
  name,
  className = 'h-5 w-5',
}: {
  name: string;
  className?: string;
}) {
  const icons: Record<string, ReactNode> = {
    students: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    enquiry: (
      <path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5Z" />
    ),
    document: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8M8 17h8" />
      </>
    ),
    payment: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20M7 15h3" />
      </>
    ),
    arrow: <path d="M5 12h14m-7-7 7 7-7 7" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </>
    ),
    book: (
      <>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    school: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M4 10v10h16V10M9 20v-6h6v6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </>
    ),
    chart: (
      <>
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-5 5" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a8 8 0 0 0 0-6l1.5-1.2-1.5-2.6-1.9.7a8 8 0 0 0-5.5-2L11.5 2h-3l-.5 2a8 8 0 0 0-3.2 1.8l-1.9-.7-1.5 2.6L3 9a8 8 0 0 0 0 6l-1.6 1.2 1.5 2.6 1.9-.7a8 8 0 0 0 5.5 2l.5 2h3l.5-2a8 8 0 0 0 3.2-1.8l1.9.7 1.5-2.6z" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {icons[name] || icons.document}
    </svg>
  );
}

/* ---------------- ACTIVITY CONFIG ---------------- */

const activityMeta: Record<string, { icon: string; color: string }> = {
  Notice: { icon: 'N', color: 'bg-blue-50 text-blue-700' },
  Admission: { icon: 'A', color: 'bg-emerald-50 text-emerald-700' },
  Application: { icon: 'D', color: 'bg-amber-50 text-amber-700' },
  Enquiry: { icon: 'E', color: 'bg-indigo-50 text-indigo-700' },
  Payment: { icon: '₹', color: 'bg-violet-50 text-violet-700' },
  General: { icon: 'G', color: 'bg-slate-100 text-slate-600' },
};

/* ---------------- TIME FORMAT ---------------- */

function timeAgo(dateStr: string) {
  const seconds = Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / 1000
  );

  if (seconds < 60) return 'Just now';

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

/* ---------------- MAIN DASHBOARD ---------------- */

export default function DashboardPage() {
  const { user } = useAuthStore();

  const [stats, setStats] = useState({
    totalStudents: 0,
    activeEnquiries: 0,
    pendingApplications: 0,
    totalPayments: 0,
  });

  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState<AppNotification[]>([]);

  /* ---------------- FETCH DATA ---------------- */

  useEffect(() => {
    fetchStats();

    NotificationsApi.getAll()
      .then((data) => {
        setActivities(Array.isArray(data) ? data.slice(0, 6) : []);
      })
      .catch(() => {});
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);

      const studentsResponse = await StudentsApi.getAll({
        status: 'Active',
        limit: 1000,
      });

      const studentsCount = Array.isArray(studentsResponse)
        ? studentsResponse.length
        : studentsResponse.total || 0;

      const enquiriesResponse = await EnquiriesApi.getAll({
        status: 'New',
        limit: 1000,
      });

      // EnquiriesApi returns a plain array (unlike StudentsApi, which returns
      // a paginated object), so count the matching rows directly.
      const enquiriesCount = enquiriesResponse.length;

      setStats({
        totalStudents: studentsCount,
        activeEnquiries: enquiriesCount,
        pendingApplications: 0,
        totalPayments: 0,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- STATISTICS ---------------- */

  const statCards = [
    {
      title: 'Total Students',
      value: stats.totalStudents,
      subtitle: 'Currently active students',
      icon: 'students',
      iconColor: 'bg-blue-50 text-blue-700',
      accent: 'bg-blue-600',
      label: 'STUDENTS',
    },
    {
      title: 'New Enquiries',
      value: stats.activeEnquiries,
      subtitle: 'Awaiting follow-up',
      icon: 'enquiry',
      iconColor: 'bg-violet-50 text-violet-700',
      accent: 'bg-violet-600',
      label: 'ENQUIRIES',
    },
    {
      title: 'Applications',
      value: stats.pendingApplications,
      subtitle: 'Pending approval',
      icon: 'document',
      iconColor: 'bg-amber-50 text-amber-700',
      accent: 'bg-amber-500',
      label: 'APPLICATIONS',
    },
    {
      title: 'Payments',
      value: stats.totalPayments,
      subtitle: 'This month',
      icon: 'payment',
      iconColor: 'bg-emerald-50 text-emerald-700',
      accent: 'bg-emerald-600',
      label: 'PAYMENTS',
    },
  ];

  /* ---------------- ROLE BASED ACTIONS ---------------- */

  const managementActions = [
    {
      title: 'Manage Students',
      description: 'View and manage student records',
      icon: 'students',
      href: '/students',
      color: 'bg-blue-50 text-blue-700',
    },
    {
      title: 'View Reports',
      description: 'Access system reports',
      icon: 'chart',
      href: '/dashboard',
      color: 'bg-violet-50 text-violet-700',
    },
    {
      title: 'Manage Classes',
      description: 'Configure classes and sections',
      icon: 'school',
      href: '/classes',
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: 'Academic Years',
      description: 'Manage academic sessions',
      icon: 'calendar',
      href: '/academic-years',
      color: 'bg-amber-50 text-amber-700',
    },
  ];

  let visibleActions: {
    title: string;
    description: string;
    icon: string;
    href: string;
    color: string;
  }[] = [];

  if (user?.role === 'FrontOffice') {
    visibleActions = [
      {
        title: 'New Enquiry',
        description: 'Register a new admission enquiry',
        icon: 'enquiry',
        href: '/enquiries',
        color: 'bg-blue-50 text-blue-700',
      },
      {
        title: 'Register Student',
        description: 'Create a student admission',
        icon: 'students',
        href: '/students',
        color: 'bg-emerald-50 text-emerald-700',
      },
    ];
  }

  if (user?.role === 'Teacher') {
    visibleActions = [
      {
        title: 'Mark Attendance',
        description: 'Record class attendance',
        icon: 'check',
        href: '/attendance',
        color: 'bg-blue-50 text-blue-700',
      },
      {
        title: 'Add Homework',
        description: 'Assign homework to students',
        icon: 'book',
        href: '/homework',
        color: 'bg-emerald-50 text-emerald-700',
      },
    ];
  }

  if (user?.role === 'Accounts') {
    visibleActions = [
      {
        title: 'Collect Fee',
        description: 'Process student fee payment',
        icon: 'payment',
        href: '/payments',
        color: 'bg-blue-50 text-blue-700',
      },
      {
        title: 'Fee Structures',
        description: 'Manage fee configurations',
        icon: 'document',
        href: '/fee-structures',
        color: 'bg-emerald-50 text-emerald-700',
      },
    ];
  }

  if (
    user?.role === 'SuperAdmin' ||
    user?.role === 'Principal'
  ) {
    visibleActions = managementActions;
  }

  /* ---------------- UI ---------------- */

  return (
    <main className="min-h-full min-w-0 space-y-5 overflow-x-hidden bg-[#f6f8fc] p-3 text-slate-900 sm:space-y-7 sm:p-5 lg:p-6">

      {/* WELCOME BANNER */}

      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#123D78] via-[#164B91] to-[#0D3265] px-4 py-6 text-white shadow-xl shadow-blue-950/10 sm:px-7 sm:py-8 lg:px-9 lg:py-9">

        <div className="pointer-events-none absolute -right-16 -top-32 h-80 w-80 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-4 -top-20 h-64 w-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute bottom-[-100px] right-48 h-56 w-56 rounded-full bg-blue-400/10 blur-3xl" />

        <div className="relative z-10 flex min-w-0 flex-col justify-between gap-5 sm:flex-row sm:items-center sm:gap-6">

          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
              <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-blue-100 sm:text-[11px] sm:tracking-[0.22em]">
                School Management System
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back
            </h1>

            <p className="mt-2 max-w-xl text-xs leading-6 text-blue-100 sm:text-sm">
              Your school operations, academic activities and
              administration overview — all in one place.
            </p>
          </div>

          <div className="flex w-fit max-w-full items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-3 py-3 backdrop-blur-sm sm:px-4">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 sm:h-10 sm:w-10">
              <Icon name="calendar" className="h-5 w-5 text-white" />
            </div>

            <div className="min-w-0">
              <p className="text-[9px] font-medium uppercase tracking-wider text-blue-100 sm:text-[10px]">
                Your workspace
              </p>

              <p className="mt-0.5 truncate text-xs font-bold text-white sm:text-sm">
                {user?.role || 'Dashboard'}
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* STATISTICS */}

      <section className="min-w-0">

        <div className="mb-4 flex items-end justify-between gap-2">

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600 sm:text-[11px] sm:tracking-[0.18em]">
              Overview
            </p>

            <h2 className="mt-1 text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              School at a glance
            </h2>
          </div>

          <span className="shrink-0 text-[10px] text-slate-400 sm:text-xs">
            Live statistics
          </span>

        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">

          {statCards.map((stat) => (

            <div
              key={stat.title}
              className="group relative min-w-0 overflow-hidden rounded-xl border border-blue-100 bg-white p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:rounded-2xl sm:p-5"
            >

              <div className="flex items-start justify-between gap-2">

                <div className="min-w-0">
                  <p className="truncate text-[9px] font-bold tracking-[0.08em] text-slate-400 sm:text-[10px] sm:tracking-[0.15em]">
                    {stat.label}
                  </p>

                  <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:mt-3 sm:text-3xl">
                    {loading ? (
                      <span className="inline-block h-7 w-10 animate-pulse rounded-md bg-blue-100 sm:h-9 sm:w-14" />
                    ) : (
                      stat.value.toLocaleString('en-IN')
                    )}
                  </p>

                  <p className="mt-1 min-h-[28px] text-[10px] leading-4 text-slate-500 sm:mt-2 sm:min-h-0 sm:text-xs">
                    {stat.subtitle}
                  </p>
                </div>

                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-12 sm:w-12 sm:rounded-xl ${stat.iconColor}`}>
                  <Icon name={stat.icon} className="h-4 w-4 sm:h-6 sm:w-6" />
                </div>

              </div>

              <div className="mt-3 flex items-center justify-between gap-2 sm:mt-5">

                <span className="truncate text-[9px] font-medium text-slate-400 sm:text-[11px]">
                  {stat.title}
                </span>

                <div className="h-1 w-8 shrink-0 overflow-hidden rounded-full bg-slate-100 sm:w-12">
                  <div className={`h-full w-2/3 rounded-full ${stat.accent}`} />
                </div>

              </div>

            </div>

          ))}

        </div>
      </section>

      {/* MAIN CONTENT */}

      <section className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-5">

        {/* QUICK ACTIONS */}

        <div className="min-w-0 xl:col-span-3">

          <div className="mb-4 flex items-center justify-between gap-3">

            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600 sm:text-[11px] sm:tracking-[0.18em]">
                Workspace
              </p>

              <h2 className="mt-1 text-base font-bold tracking-tight sm:text-lg">
                Quick actions
              </h2>

              <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
                Frequently used tools for your role
              </p>
            </div>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm ring-1 ring-blue-100">
              <Icon name="settings" className="h-4 w-4" />
            </div>

          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            {visibleActions.map((action) => (

              <a
                key={action.title}
                href={action.href}
                className="group flex min-h-[100px] min-w-0 items-center gap-3 rounded-xl border border-blue-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg sm:min-h-[116px] sm:gap-4 sm:rounded-2xl sm:p-5"
              >

                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${action.color}`}>
                  <Icon name={action.icon} className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>

                <div className="min-w-0 flex-1">

                  <h3 className="break-words text-xs font-bold text-slate-800 transition-colors group-hover:text-blue-700 sm:text-sm">
                    {action.title}
                  </h3>

                  <p className="mt-1 break-words text-[10px] leading-4 text-slate-500 sm:text-xs sm:leading-5">
                    {action.description}
                  </p>

                </div>

                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition-all group-hover:bg-blue-50 group-hover:text-blue-700 sm:h-8 sm:w-8">
                  <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>

              </a>

            ))}

            {visibleActions.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-blue-200 bg-white p-8 text-center">

                <p className="text-sm font-semibold text-slate-600">
                  No quick actions available
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Available actions will appear based on your role.
                </p>

              </div>
            )}

          </div>
        </div>

        {/* RECENT ACTIVITY */}

        <div className="min-w-0 xl:col-span-2">

          <div className="mb-4 flex items-center justify-between gap-3">

            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600 sm:text-[11px] sm:tracking-[0.18em]">
                Updates
              </p>

              <h2 className="mt-1 text-base font-bold tracking-tight sm:text-lg">
                Recent activity
              </h2>

              <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
                Latest updates from your school
              </p>
            </div>

            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm ring-1 ring-blue-100 sm:h-10 sm:w-10">

              <Icon name="bell" className="h-5 w-5" />

              {activities.some((n) => !n.isRead) && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" />
              )}

            </div>

          </div>

          <div className="min-h-[250px] rounded-xl border border-blue-100 bg-white p-3 shadow-sm sm:min-h-[300px] sm:rounded-2xl sm:p-5">

            {activities.length === 0 ? (

              <div className="flex min-h-[220px] flex-col items-center justify-center text-center sm:min-h-[250px]">

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
                  <Icon name="bell" className="h-6 w-6" />
                </div>

                <p className="mt-4 text-sm font-semibold text-slate-700">
                  All caught up!
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  No recent activity to display.
                </p>

              </div>

            ) : (

              <div className="space-y-0">

                {activities.map((n, i) => {

                  const meta =
                    activityMeta[n.type] || activityMeta.General;

                  return (

                    <div
                      key={n._id}
                      className={`relative flex min-w-0 gap-3 py-3 first:pt-1 sm:py-4 ${
                        i < activities.length - 1
                          ? 'border-b border-slate-100'
                          : ''
                      }`}
                    >

                      <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold sm:h-9 sm:w-9 sm:rounded-xl ${meta.color}`}>
                        {meta.icon}
                      </div>

                      <div className="min-w-0 flex-1">

                        <div className="flex items-start justify-between gap-2">

                          <p className="line-clamp-2 min-w-0 break-words text-xs font-bold text-slate-800 sm:text-sm">
                            {n.title}
                          </p>

                          {!n.isRead && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                          )}

                        </div>

                        {n.message && (
                          <p className="mt-1 line-clamp-2 break-words text-[11px] leading-5 text-slate-500 sm:text-xs">
                            {n.message}
                          </p>
                        )}

                        <div className="mt-2 flex items-center gap-1.5 text-[10px] font-medium text-slate-400">

                          <Icon name="clock" className="h-3 w-3" />

                          {timeAgo(n.createdAt)}

                        </div>

                      </div>

                    </div>

                  );

                })}

              </div>

            )}

          </div>
        </div>

      </section>

      {/* FOOTER */}

      <footer className="flex flex-col items-start justify-between gap-2 border-t border-blue-100 py-4 sm:flex-row sm:items-center">

        <p className="text-[10px] text-slate-400 sm:text-[11px]">
          School ERP · Management Dashboard
        </p>

        <p className="text-[10px] font-medium text-slate-400 sm:text-[11px]">
          Your school. One connected workspace.
        </p>

      </footer>

    </main>
  );
}
