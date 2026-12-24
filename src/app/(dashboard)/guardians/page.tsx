'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';

export default function GuardiansPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">👨‍👩‍👧 Guardians</h1>
        <p className="text-slate-600 mt-1">Manage parent and guardian information</p>
      </div>

      <Card>
        <CardContent className="py-16">
          <div className="text-center">
            <p className="text-6xl mb-4">👨‍👩‍👧</p>
            <p className="text-lg font-medium text-slate-900">Guardians Module</p>
            <p className="text-sm text-slate-500 mt-1">Guardian info is managed via Student registration</p>
            <p className="text-sm text-slate-400 mt-4">View and edit guardian details through student profiles</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
