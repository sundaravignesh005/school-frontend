'use client';

import { useState } from 'react';
import { ApiClient } from '@/lib/api/client';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function ChangePasswordPage() {
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirm) return setMessage('New passwords do not match');
    try {
      await ApiClient.post('/auth/change-password', { currentPassword, newPassword });
      setCurrent(''); setNext(''); setConfirm('');
      setMessage('Password changed');
    } catch (err: any) {
      setMessage(err.message);
    }
  };

  return (
    <Card className="max-w-md p-6">
      <form onSubmit={save} className="space-y-4">
        <h1 className="text-2xl font-bold">Change password</h1>
        <Input label="Current password" type="password" required value={currentPassword} onChange={(e) => setCurrent(e.target.value)} />
        <Input label="New password" type="password" required minLength={6} value={newPassword} onChange={(e) => setNext(e.target.value)} />
        <Input label="Confirm new password" type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        {message && <p role="status" className="text-sm text-slate-700">{message}</p>}
        <Button type="submit">Change password</Button>
      </form>
    </Card>
  );
}
