'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Clock3, UserRound } from 'lucide-react';
import { PortalApi, PortalTimetableData } from '@/lib/api/portal.api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const PERIODS = Array.from({ length: 8 }, (_, period) => period);

export default function PortalTimetablePage() {
  const [data, setData] = useState<PortalTimetableData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    PortalApi.getTimetable()
      .then(setData)
      .catch((err: Error) => setError(err.message || 'Failed to load timetable'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#d8e4f4] border-t-[#2672c5]" />
      </div>
    );
  }

  if (error) {
    return <div role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-700">{error}</div>;
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="portal-hero-kicker !text-[#496b9a]">Weekly schedule</p>
          <h1 className="portal-display-title mt-2 text-4xl !text-[#173b68]">Class timetable</h1>
          <p className="mt-2 text-sm text-slate-600">Your section's class schedule and assigned teachers.</p>
        </div>
        <div className="flex items-center gap-2 self-start rounded-full border border-[#d7e3f2] bg-white px-4 py-2 text-sm font-medium text-[#244b7a] sm:self-auto">
          <CalendarDays size={16} />
          <span>{data.className} · Section {data.sectionName}</span>
        </div>
      </header>

      {data.slots.length ? (
        <section className="overflow-hidden rounded-[18px] border border-[#dce6df] bg-white">
          <div className="flex items-center gap-3 border-b border-[#e5ebf1] px-5 py-4 sm:px-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e6effa] text-[#2865ad]">
              <Clock3 size={18} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#243d61]">Weekly periods</h2>
              <p className="mt-0.5 text-xs text-slate-500">Updated from the class timetable</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 w-32 border-b border-r border-[#e5ebf1] bg-[#f3f7fc] px-4 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">Day</th>
                  {PERIODS.map((period) => (
                    <th key={period} className="min-w-[112px] border-b border-[#e5ebf1] bg-[#f3f7fc] px-3 py-3 text-center text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                      Period {period + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DAYS.map((day, dayIndex) => (
                  <tr key={day} className="border-b border-[#edf1f5] last:border-0">
                    <th scope="row" className="sticky left-0 z-10 border-r border-[#e5ebf1] bg-white px-4 py-3 text-xs font-semibold text-[#304965]">{day}</th>
                    {PERIODS.map((period) => {
                      const slot = data.slots.find((item) => item.day === dayIndex && item.period === period);
                      return (
                        <td key={period} className="h-[88px] border-r border-[#edf1f5] p-2 text-center last:border-r-0">
                          {slot ? (
                            <div className="mx-auto flex h-full max-w-[150px] flex-col justify-center rounded-xl border border-[#dce9f8] bg-[#f2f7fd] px-2 py-2 text-left">
                              <span className="truncate text-xs font-semibold text-[#214f86]">{slot.subject}</span>
                              <span className="mt-1 flex items-center gap-1 truncate text-[10px] text-slate-500">
                                <UserRound size={11} className="shrink-0" />
                                {slot.teacherId?.firstName} {slot.teacherId?.lastName}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-300">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="rounded-[18px] border border-dashed border-[#cbd9e8] bg-white px-6 py-14 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e6effa] text-[#2865ad]">
            <CalendarDays size={22} />
          </span>
          <h2 className="mt-4 text-base font-semibold text-[#243d61]">Timetable not published yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            The schedule for {data.className}, Section {data.sectionName} has not been set up by the school yet.
          </p>
        </section>
      )}
    </div>
  );
}
