'use client';

import { useEffect, useState } from 'react';
import { ApiClient } from '@/lib/api/client';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

type Teacher = { _id: string; firstName: string; lastName: string; email: string; subject: string };
type Login = { email: string; password: string };

export default function TeachersPage() {
  const [list, setList] = useState<Teacher[]>([]);
  const [form, setForm] = useState({ firstName: '', lastName: '', subject: '' });
  const [login, setLogin] = useState<Login | null>(null);
  const [error, setError] = useState('');

  const run = async (fn: () => Promise<void>) => {
    try { setError(''); await fn(); setList(await ApiClient.get<Teacher[]>('/timetable/teachers')); }
    catch (e: any) { setError(e.message); }
  };
  useEffect(() => { run(async () => {}); }, []);

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      setLogin(await ApiClient.post<Login>('/timetable/teachers', form));
      setForm({ firstName: '', lastName: '', subject: '' });
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Teachers ({list.length})</h1>
      <Card className="p-6">
        <form onSubmit={create} className="grid items-end gap-3 md:grid-cols-4">
          <Input label="First name" required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
          <Input label="Last name" required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
          <Input label="Subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <Button type="submit">Create teacher</Button>
        </form>
        {login && (
          <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm">
            Login: <b>{login.email}</b> / <b>{login.password}</b>. Copy it now; the password is shown only once.
          </p>
        )}
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </Card>
      <Card className="overflow-x-auto p-4">
        <table className="w-full text-left text-sm">
          <thead><tr><th className="p-2">Name</th><th className="p-2">Email</th><th className="p-2">Subject</th><th className="p-2">Password</th></tr></thead>
          <tbody>
            {list.map((t) => (
              <tr key={t._id} className="border-t">
                <td className="p-2">{t.firstName} {t.lastName}</td>
                <td className="p-2">{t.email}</td>
                <td className="p-2">
                  <input key={t.subject} defaultValue={t.subject} aria-label={`Subject of ${t.firstName}`} className="rounded border px-2 py-1"
                    onBlur={(e) => e.target.value !== t.subject && run(() => ApiClient.put(`/timetable/teachers/${t._id}/subject`, { subject: e.target.value }))} />
                </td>
                <td className="p-2">
                  <Button size="sm" variant="secondary" onClick={() => run(async () => setLogin(await ApiClient.post<Login>(`/timetable/teachers/${t._id}/reset-password`, {})))}>Reset</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
