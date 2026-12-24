'use client';

import { useEffect, useState, useCallback } from 'react';
import { AdmissionsApi, Admission } from '@/lib/api/admissions.api';
import { ClassesApi } from '@/lib/api/classes.api';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

const statusStyles: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Cancelled: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ring-1 ring-inset ${statusStyles[status] || 'bg-slate-50 text-slate-600 ring-slate-500/20'}`}>
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}

function formatDate(d?: string) {
  return d
    ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';
}

export default function AdmissionsPage() {
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [confirmTarget, setConfirmTarget] = useState<Admission | null>(null);
  const [confirmForm, setConfirmForm] = useState({ sectionId: '', rollNumber: '', phone: '', email: '' });
  const [sections, setSections] = useState<any[]>([]);
  const [sectionsLoaded, setSectionsLoaded] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const fetchAdmissions = useCallback(async () => {
    try {
      setLoading(true);
      const data = await AdmissionsApi.getAll();
      setAdmissions(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch admissions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdmissions();
  }, [fetchAdmissions]);

  const showSuccess = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 4000);
  };

  const openConfirmModal = async (admission: Admission) => {
    const app: any = admission.applicationId;
    setConfirmTarget(admission);
    setConfirmForm({
      sectionId:
        typeof admission.sectionId === 'object' && admission.sectionId
          ? admission.sectionId._id
          : admission.sectionId || '',
      rollNumber: admission.rollNumber || '',
      phone: app?.fatherPhone || app?.motherPhone || '',
      email: app?.fatherEmail || app?.motherEmail || '',
    });
    setSections([]);
    setSectionsLoaded(false);

    const classId = typeof admission.classId === 'object' ? admission.classId?._id : admission.classId;
    if (classId) {
      try {
        const secs = await ClassesApi.getAllSections(classId);
        setSections(secs);
      } catch {
        // section list unavailable — user can still retry
      } finally {
        setSectionsLoaded(true);
      }
    } else {
      setSectionsLoaded(true);
    }
  };

  // Student records require a section — block submit until one is chosen
  // (either already stored on the admission or picked in this form).
  const sectionMissing = !!confirmTarget && !confirmForm.sectionId;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmTarget || sectionMissing) return;
    setError('');
    setConfirming(true);

    try {
      const res = await AdmissionsApi.confirm(confirmTarget._id, {
        sectionId: confirmForm.sectionId || undefined,
        rollNumber: confirmForm.rollNumber || undefined,
        phone: confirmForm.phone || undefined,
        email: confirmForm.email || undefined,
      });
      const studentName = res.student
        ? `${res.student.firstName} ${res.student.lastName} (${res.student.studentId})`
        : '';
      showSuccess(`Admission confirmed — student record created: ${studentName}`);
      setConfirmTarget(null);
      fetchAdmissions();
    } catch (err: any) {
      setError(err.message || 'Failed to confirm admission');
    } finally {
      setConfirming(false);
    }
  };

  const handleCancel = async (admission: Admission) => {
    const remarks = window.prompt('Reason for cancellation (optional):') || undefined;
    try {
      await AdmissionsApi.cancel(admission._id, remarks);
      showSuccess('Admission cancelled');
      fetchAdmissions();
    } catch (err: any) {
      setError(err.message || 'Failed to cancel admission');
    }
  };

  const counts = {
    total: admissions.length,
    pending: admissions.filter(a => a.status === 'Pending').length,
    confirmed: admissions.filter(a => a.status === 'Confirmed').length,
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Admissions</h1>
          <p className="text-sm text-slate-500 mt-1">
            Convert approved applications into enrolled student records
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={fetchAdmissions} disabled={loading}>
          {loading ? 'Refreshing…' : '↻ Refresh'}
        </Button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
          <span className="text-lg leading-none">⚠️</span>
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}
      {success && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">
          <span className="text-lg leading-none">✓</span>
          <p className="text-sm font-medium">{success}</p>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Admissions', value: counts.total, accent: 'text-slate-900' },
          { label: 'Pending Confirmation', value: counts.pending, accent: 'text-amber-600' },
          { label: 'Confirmed', value: counts.confirmed, accent: 'text-emerald-600' },
        ].map(s => (
          <Card key={s.label} className="!p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{s.label}</p>
            <p className={`mt-1 text-3xl font-bold ${s.accent}`}>{s.value}</p>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card className="!p-0 overflow-hidden">
        {loading && admissions.length === 0 ? (
          <div className="py-20 text-center text-slate-400 text-sm">Loading admissions…</div>
        ) : admissions.length === 0 ? (
          <div className="py-20 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl">🎓</div>
            <p className="font-semibold text-slate-900">No admissions yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Approve an application, then click <span className="font-medium">Admit</span> on the Applications page.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Admission No</th>
                  <th className="px-5 py-3.5">Application</th>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Class / Section</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {admissions.map(adm => {
                  const app: any = adm.applicationId;
                  const student: any = adm.studentId;
                  const className = typeof adm.classId === 'object' ? adm.classId?.name : '—';
                  const sectionName =
                    typeof adm.sectionId === 'object' ? adm.sectionId?.name : adm.sectionId ? 'Assigned' : '—';
                  const studentName =
                    student && typeof student === 'object'
                      ? `${student.firstName} ${student.lastName}`
                      : app && typeof app === 'object'
                        ? `${app.firstName} ${app.lastName}`
                        : '—';

                  return (
                    <tr key={adm._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-700">{adm.admissionNumber}</td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                        {app && typeof app === 'object' ? app.applicationNumber : '—'}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-900">{studentName}</td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {className}
                        {sectionName !== '—' && <span className="text-slate-400"> / {sectionName}</span>}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{formatDate(adm.admissionDate)}</td>
                      <td className="px-5 py-3.5"><StatusBadge status={adm.status} /></td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          {adm.status === 'Pending' && (
                            <>
                              <Button size="sm" onClick={() => openConfirmModal(adm)}>Confirm</Button>
                              <Button size="sm" variant="ghost" onClick={() => handleCancel(adm)}>Cancel</Button>
                            </>
                          )}
                          {adm.status === 'Confirmed' && student && typeof student === 'object' && (
                            <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-1 font-mono text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/20">
                              {student.studentId}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Confirm admission modal */}
      {confirmTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setConfirmTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-900/10"
            onClick={e => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900">Confirm Admission</h2>
                <p className="mt-0.5 font-mono text-xs text-slate-500">{confirmTarget.admissionNumber}</p>
              </div>
              <button
                onClick={() => setConfirmTarget(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <p className="mb-5 rounded-lg bg-slate-50 px-3 py-2.5 text-xs leading-relaxed text-slate-500 ring-1 ring-inset ring-slate-200">
              This creates the student record, guardian profiles and section links. A <span className="font-semibold text-slate-700">section is required</span>.
            </p>

            <form onSubmit={handleConfirm} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Section <span className="text-rose-500">*</span>
                </label>
                <Select
                  value={confirmForm.sectionId}
                  onChange={e => setConfirmForm(f => ({ ...f, sectionId: e.target.value }))}
                  options={[
                    { value: '', label: 'Select a section' },
                    ...sections.map(s => ({
                      value: s._id,
                      label: `${s.name} — ${s.currentEnrollment}/${s.capacity} enrolled`,
                    })),
                  ]}
                />
                {sectionsLoaded && sections.length === 0 && (
                  <p className="mt-1.5 text-xs text-amber-600">
                    No sections exist for this class yet. Create one under Classes → Sections first.
                  </p>
                )}
                {sectionMissing && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">Please select a section to continue.</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Roll Number</label>
                <Input
                  value={confirmForm.rollNumber}
                  onChange={e => setConfirmForm(f => ({ ...f, rollNumber: e.target.value }))}
                  placeholder="Leave blank to auto-assign"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Contact Phone</label>
                <Input
                  value={confirmForm.phone}
                  onChange={e => setConfirmForm(f => ({ ...f, phone: e.target.value }))}
                  placeholder="Required only if not on the application"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
                <Input
                  type="email"
                  value={confirmForm.email}
                  onChange={e => setConfirmForm(f => ({ ...f, email: e.target.value }))}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setConfirmTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={confirming || sectionMissing}>
                  {confirming ? 'Confirming…' : 'Confirm & Create Student'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
