'use client';

import { useEffect, useState } from 'react';
import { PortalApi, DashboardData } from '@/lib/api/portal.api';
import Link from 'next/link';
import { ArrowRight, Bell, BookOpen, CalendarDays, Clock3 } from 'lucide-react';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');
      const result = await PortalApi.getDashboard();
      setData(result);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#d8e4f4] border-t-[#2672c5]" />
      </div>
    );
  }

  if (error) {
    return <div className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-700">{error}</div>;
  }

  if (!data) return null;

  const { student, guardian, attendanceSummary, latestHomework, latestNotices } = data;
  const attendancePercent = Math.min(100, Math.max(0, Number(attendanceSummary.percentage) || 0));

  return (
    <div className="space-y-7">
      <section className="portal-hero grid gap-8 overflow-hidden rounded-[22px] p-6 text-white sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <p className="portal-hero-kicker">Student & family portal</p>
          <h1 className="portal-display-title mt-3 text-4xl leading-tight !text-white sm:text-5xl">
  Welcome, {student.firstName}.
</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-blue-50/80">
            Your learning, progress, and school updates in one place.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-xs font-medium">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
              {student.class?.name || 'Class pending'}{student.section?.name ? ` · ${student.section.name}` : ''}
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
              Student ID {student.studentId}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4 border-t border-white/15 pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div
            className="flex h-[92px] w-[92px] shrink-0 items-center justify-center rounded-full p-[7px]"
            style={{ background: `conic-gradient(#d7b777 ${attendancePercent * 3.6}deg, rgb(255 255 255 / 0.16) 0deg)` }}
            aria-label={`Attendance ${attendancePercent}%`}
          >
            <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#1d5598]">
              <span className="text-xl font-semibold">{attendancePercent}%</span>
              <span className="text-[9px] uppercase tracking-[0.12em] text-blue-50/75">Attendance</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-white">Your attendance</p>
            <p className="mt-1 text-xs leading-5 text-blue-50/75">
              {attendanceSummary.present} of {attendanceSummary.total} recorded days present
            </p>
          </div>
        </div>
      </section>

      <section className="portal-stat-band grid grid-cols-1 divide-y divide-[#e5ece7] sm:grid-cols-2 md:grid-cols-4 md:divide-x md:divide-y-0" aria-label="School summary">
        <Link href="/portal/attendance" className="group flex items-center gap-4 px-5 py-5 no-underline sm:px-7">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e6effa] text-[#2865ad]">
            <CalendarDays size={19} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-slate-500">Attendance</span>
            <span className="mt-1 block text-lg font-semibold text-[#183d35]">{attendanceSummary.percentage}%</span>
          </span>
          <ArrowRight size={16} className="text-slate-400 transition-transform group-hover:translate-x-1" />
        </Link>
        <Link href="/portal/homework" className="group flex items-center gap-4 px-5 py-5 no-underline sm:px-7">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7efdf] text-[#a06e22]">
            <BookOpen size={19} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-slate-500">Recent assignments</span>
            <span className="mt-1 block text-lg font-semibold text-[#183d35]">{latestHomework.length}</span>
          </span>
          <ArrowRight size={16} className="text-slate-400 transition-transform group-hover:translate-x-1" />
        </Link>
        <Link href="/portal/notices" className="group flex items-center gap-4 px-5 py-5 no-underline sm:px-7">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8eef8] text-[#496b9a]">
            <Bell size={19} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-slate-500">School notices</span>
            <span className="mt-1 block text-lg font-semibold text-[#183d35]">{latestNotices.length}</span>
          </span>
          <ArrowRight size={16} className="text-slate-400 transition-transform group-hover:translate-x-1" />
        </Link>
        <Link href="/portal/timetable" className="group flex items-center gap-4 px-5 py-5 no-underline sm:px-7">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0edf8] text-[#67549a]">
            <Clock3 size={19} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-slate-500">Class schedule</span>
            <span className="mt-1 block text-lg font-semibold text-[#183d35]">Timetable</span>
          </span>
          <ArrowRight size={16} className="text-slate-400 transition-transform group-hover:translate-x-1" />
        </Link>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <section className="rounded-[18px] border border-[#dce6df] bg-white p-5 sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="portal-hero-kicker !text-[#a27b3e]">Keep moving</p>
              <h2 className="portal-section-title mt-1">Recent homework</h2>
            </div>
            <Link href="/portal/homework" className="inline-flex items-center gap-1 text-xs font-semibold text-[#2865ad] no-underline hover:text-[#174679]">
              All homework <ArrowRight size={14} />
            </Link>
          </div>
          {latestHomework.length ? (
            <div className="divide-y divide-[#edf1ee]">
              {latestHomework.slice(0, 4).map((item: any) => (
                <article key={item._id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#edf3fb] text-[#2865ad]">
                    <BookOpen size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-[#243d61]">{item.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{item.description}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                      <span>{item.subjectId?.name || 'Class assignment'}</span>
                      <span className="inline-flex items-center gap-1"><Clock3 size={12} />Due {new Date(item.dueDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-[#f6f8f6] px-4 py-6 text-sm text-slate-500">No recent assignments.</p>
          )}
        </section>

        <section className="rounded-[18px] border border-[#dce6df] bg-white p-5 sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="portal-hero-kicker !text-[#a27b3e]">From your school</p>
              <h2 className="portal-section-title mt-1">Notices</h2>
            </div>
            <Link href="/portal/notices" aria-label="View all notices" className="flex h-9 w-9 items-center justify-center rounded-full bg-[#edf3fb] text-[#2865ad] hover:bg-[#dfeaf8]">
              <ArrowRight size={16} />
            </Link>
          </div>
          {latestNotices.length ? (
            <div className="divide-y divide-[#edf1ee]">
              {latestNotices.slice(0, 3).map((notice: any) => (
                <article key={notice._id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f7efdf] text-[#a06e22]">
                      <Bell size={15} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#243d61]">{notice.title}</h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{notice.content}</p>
                      <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.08em] text-slate-400">
                        {new Date(notice.publishDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-[#f6f8f6] px-4 py-6 text-sm text-slate-500">No new notices.</p>
          )}
        </section>
      </div>

      <section className="grid gap-5 rounded-[18px] border border-[#dce6df] bg-white p-5 sm:grid-cols-2 sm:p-7">
        <div>
          <p className="portal-hero-kicker !text-[#a27b3e]">Student record</p>
          <h2 className="portal-section-title mt-1">{student.firstName} {student.lastName}</h2>
          <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 text-sm">
            <div><dt className="text-xs text-slate-500">Class & section</dt><dd className="mt-1 font-medium text-[#243d61]">{student.class?.name || '—'} · {student.section?.name || '—'}</dd></div>
            <div><dt className="text-xs text-slate-500">Roll number</dt><dd className="mt-1 font-medium text-[#243d61]">{student.rollNumber || '—'}</dd></div>
            <div><dt className="text-xs text-slate-500">Blood group</dt><dd className="mt-1 font-medium text-[#243d61]">{student.bloodGroup || '—'}</dd></div>
            <div><dt className="text-xs text-slate-500">Status</dt><dd className="mt-1 font-medium text-[#2865ad]">{student.status}</dd></div>
          </dl>
        </div>
        {guardian && (
          <div className="border-t border-[#e7ede8] pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            <p className="portal-hero-kicker !text-[#a27b3e]">Family contact</p>
            <h2 className="portal-section-title mt-1">{guardian.name}</h2>
            <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 text-sm">
              <div><dt className="text-xs text-slate-500">Relationship</dt><dd className="mt-1 font-medium text-[#243d61]">{guardian.relationship}</dd></div>
              <div><dt className="text-xs text-slate-500">Phone</dt><dd className="mt-1 font-medium text-[#243d61]">{guardian.phone}</dd></div>
              <div className="col-span-2"><dt className="text-xs text-slate-500">Email</dt><dd className="mt-1 break-all font-medium text-[#243d61]">{guardian.email}</dd></div>
            </dl>
          </div>
        )}
      </section>
    </div>
  );
}
