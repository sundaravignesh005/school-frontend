'use client';

import { useEffect, useState } from 'react';
import { ApiClient } from '@/lib/api/client';
import { useAuthStore } from '@/lib/store/auth.store';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const PERIODS = [0, 1, 2, 3, 4, 5, 6, 7];

function Grid({ cell }: { cell: (day: number, period: number) => React.ReactNode }) {
  return (
    <Card className="overflow-x-auto p-4">
      <table className="w-full border-collapse text-sm">
        <thead><tr><th className="border p-2">Day</th>{PERIODS.map((p) => <th key={p} className="border p-2">P{p + 1}</th>)}</tr></thead>
        <tbody>
          {DAYS.map((name, d) => (
            <tr key={name}><th className="border p-2">{name}</th>{PERIODS.map((p) => <td key={p} className="min-w-[120px] border p-1 text-center">{cell(d, p)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function MyTimetable() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  useEffect(() => { ApiClient.get('/timetable/mine').then(setData).catch((e) => setError(e.message)); }, []);
  if (!data) return <p>{error || 'Loading...'}</p>;
  const label = (s: any) => `${s?.classId?.name ?? ''} ${s?.name ?? ''}`;
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">My timetable</h1>
      <p>Subject: {data.subject || 'not set'}. Class teacher of: {data.incharge ? label(data.incharge) : 'none'}.</p>
      <Grid cell={(d, p) => { const s = data.slots.find((x: any) => x.day === d && x.period === p); return s ? label(s.sectionId) : '-'; }} />
    </div>
  );
}

function AdminTimetable() {
  const [sections, setSections] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [slots, setSlots] = useState<any[]>([]);
  const [id, setId] = useState('');
  const [message, setMessage] = useState('');
  const section = sections.find((s) => s._id === id);

  const load = async (sid = id) => {
    setSections(await ApiClient.get<any[]>('/timetable/sections'));
    setTeachers(await ApiClient.get<any[]>('/timetable/teachers'));
    setSlots(sid ? await ApiClient.get<any[]>(`/timetable/sections/${sid}/slots`) : []);
  };
  const run = async (fn: () => Promise<any>) => {
    setMessage('');
    try { await fn(); } catch (e: any) { setMessage(e.message); }
    await load().catch((e) => setMessage(e.message));
  };
  useEffect(() => { load(id).catch((e) => setMessage(e.message)); }, [id]);

  const addSection = () => run(async () => {
    const siblings = sections.filter((s) => s.classId._id === section.classId._id);
    const used = siblings.map((s) => s.name.toUpperCase());
    const name = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').find((l) => !used.includes(l));
    await ApiClient.post('/sections', { classId: section.classId._id, name, capacity: section.capacity });
    setMessage(`Section ${name} added`);
  });

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Timetable</h1>
      <Card className="grid items-end gap-3 p-4 md:grid-cols-4">
        <Select label="Class and section" value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">Select...</option>
          {sections.map((s) => <option key={s._id} value={s._id}>{s.classId.name} {s.name} ({s.students}/{s.capacity})</option>)}
        </Select>
        {section && (
          <>
            <Select label="Class teacher" value={section.inchargeId} onChange={(e) => run(() => ApiClient.put(`/timetable/sections/${id}/incharge`, { teacherId: e.target.value }))}>
              <option value="">None</option>
              {teachers.map((t) => <option key={t._id} value={t._id}>{t.firstName} {t.lastName} ({t.subject || 'no subject'})</option>)}
            </Select>
            <Button onClick={() => (!slots.length || window.confirm('Replace this timetable?')) && run(async () => {
              const r = await ApiClient.post<{ empty: number }>(`/timetable/sections/${id}/generate`, {});
              setMessage(r.empty ? `${r.empty} periods are empty: add more teachers` : 'Timetable created');
            })}>Auto create</Button>
            <Button variant="secondary" onClick={addSection}>Add next section</Button>
          </>
        )}
      </Card>
      {message && <p role="status" className="text-sm">{message}</p>}
      {section && (
        <Grid cell={(day, period) => {
          const value = slots.find((s) => s.day === day && s.period === period)?.teacherId || '';
          return (
            <select aria-label={`${DAYS[day]} period ${period + 1}`} value={value} className="w-full rounded border p-1 text-xs"
              onChange={(e) => run(() => ApiClient.put(`/timetable/sections/${id}/slots`, { day, period, teacherId: e.target.value }))}>
              <option value="">-</option>
              {teachers.filter((t) => t.subject).map((t) => <option key={t._id} value={t._id}>{t.subject}: {t.firstName} {t.lastName}</option>)}
            </select>
          );
        }} />
      )}
    </div>
  );
}

export default function TimetablePage() {
  const user = useAuthStore((s) => s.user);
  return user?.role === 'Teacher' ? <MyTimetable /> : <AdminTimetable />;
}
