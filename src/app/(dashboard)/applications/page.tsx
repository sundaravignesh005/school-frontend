'use client';

import { useEffect, useState, useCallback } from 'react';
import { ApplicationsApi, Application, ApplicationStatus } from '@/lib/api/applications.api';
import { AdmissionsApi } from '@/lib/api/admissions.api';
import { ClassesApi, Class } from '@/lib/api/classes.api';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

const STATUSES: ApplicationStatus[] = ['Submitted', 'UnderReview', 'Approved', 'Rejected', 'Withdrawn'];

const statusStyles: Record<string, string> = {
  Submitted: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  UnderReview: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Approved: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Rejected: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  Withdrawn: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ring-1 ring-inset whitespace-nowrap ${statusStyles[status] || 'bg-slate-50 text-slate-600 ring-slate-500/20'}`}>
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

const className = (cls: any) =>
  typeof cls === 'object' && cls !== null ? cls.name || '—' : '—';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');

  const [viewApp, setViewApp] = useState<Application | null>(null);
  const [admittingApp, setAdmittingApp] = useState<Application | null>(null);
  const [admitSectionId, setAdmitSectionId] = useState('');
  const [sections, setSections] = useState<any[]>([]);
  const [sectionsLoaded, setSectionsLoaded] = useState(false);
  const pageSize = 20;

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await ApplicationsApi.getAll({
        status: statusFilter || undefined,
        classAppliedFor: classFilter || undefined,
        search: search || undefined,
        page,
        limit: pageSize,
      });
      setApplications(res.data || []);
      setTotal(res.total || 0);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, classFilter, search, page]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  useEffect(() => {
    ClassesApi.getAllClasses().then(setClasses).catch(() => {});
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, classFilter]);

  const showSuccess = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleReview = async (app: Application, status: 'Approved' | 'Rejected') => {
    setError('');
    let remarks: string | undefined;
    if (status === 'Rejected') {
      remarks = window.prompt('Reason for rejection (optional):') || undefined;
    }
    try {
      await ApplicationsApi.review(app._id, status, remarks);
      showSuccess(`Application ${status.toLowerCase()} successfully`);
      fetchApplications();
      if (viewApp?._id === app._id) setViewApp(null);
    } catch (err: any) {
      setError(err.message || 'Review failed');
    }
  };

  const handleSetStatus = async (app: Application, status: ApplicationStatus) => {
    setError('');
    const remarks = window.prompt(`Remarks for ${status} (optional):`) || undefined;
    try {
      await ApplicationsApi.setStatus(app._id, status, remarks);
      showSuccess(`Application moved to ${status}`);
      fetchApplications();
      if (viewApp?._id === app._id) setViewApp(null);
    } catch (err: any) {
      setError(err.message || 'Status update failed');
    }
  };

  const openAdmitModal = async (app: Application) => {
    setAdmittingApp(app);
    setAdmitSectionId('');
    setSections([]);
    setSectionsLoaded(false);
    const classId = typeof app.classAppliedFor === 'object' ? app.classAppliedFor?._id : app.classAppliedFor;
    if (classId) {
      try {
        const secs = await ClassesApi.getAllSections(classId);
        setSections(secs);
        if (secs.length === 1) setAdmitSectionId(secs[0]._id);
      } catch {
        // sections are optional at this stage
      } finally {
        setSectionsLoaded(true);
      }
    } else {
      setSectionsLoaded(true);
    }
  };

  const handleCreateAdmission = async () => {
    if (!admittingApp) return;
    setError('');
    try {
      await AdmissionsApi.create({
        applicationId: admittingApp._id,
        sectionId: admitSectionId || undefined,
      });
      showSuccess('Admission created. Confirm it from the Admissions page to generate the student record.');
      setAdmittingApp(null);
      fetchApplications();
    } catch (err: any) {
      setError(err.message || 'Failed to create admission');
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const statusCounts = STATUSES.reduce((acc, s) => ({ ...acc, [s]: applications.filter(a => a.status === s).length }), {} as Record<string, number>);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Applications</h1>
        <p className="text-sm text-slate-500 mt-1">
          Review admission applications and convert approvals into admissions
        </p>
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

      {/* Filters */}
      <Card className="!p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <Input
              placeholder="Search name, application no, phone…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              options={[
                { value: '', label: 'All statuses' },
                ...STATUSES.map(s => ({ value: s, label: s })),
              ]}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              value={classFilter}
              onChange={e => setClassFilter(e.target.value)}
              options={[
                { value: '', label: 'All classes' },
                ...classes.map(c => ({ value: c._id, label: c.name })),
              ]}
            />
          </div>
          <div className="md:col-span-1">
            <Button variant="secondary" className="w-full" onClick={fetchApplications} disabled={loading}>
              {loading ? '…' : '↻'}
            </Button>
          </div>
        </div>
        {/* Quick status counts */}
        <div className="mt-3 flex flex-wrap gap-2">
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
              className={`text-xs font-medium px-2.5 py-1 rounded-full ring-1 ring-inset transition-colors ${
                statusFilter === s
                  ? statusStyles[s] + ' font-semibold'
                  : 'bg-white text-slate-500 ring-slate-200 hover:ring-slate-300'
              }`}
            >
              {s}: {statusCounts[s] ?? 0}
            </button>
          ))}
        </div>
      </Card>

      {/* Table */}
      <Card className="!p-0 overflow-hidden">
        {loading && applications.length === 0 ? (
          <div className="py-20 text-center text-slate-400 text-sm">Loading applications…</div>
        ) : applications.length === 0 ? (
          <div className="py-20 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl">📄</div>
            <p className="font-semibold text-slate-900">No applications found</p>
            <p className="mt-1 text-sm text-slate-500">Convert an enquiry to create an application</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">App No</th>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Class</th>
                  <th className="px-5 py-3.5">Applied On</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map(app => (
                  <tr key={app._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-700">{app.applicationNumber}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{app.firstName} {app.lastName}</p>
                      {app.enquiryId && (
                        <p className="text-xs text-slate-400">
                          via {typeof app.enquiryId === 'object' ? app.enquiryId.enquiryNumber : 'enquiry'}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{className(app.classAppliedFor)}</td>
                    <td className="px-5 py-3.5 text-slate-600">{formatDate(app.applicationDate)}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={app.status} /></td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        <Button size="sm" variant="ghost" onClick={() => setViewApp(app)}>View</Button>
                        {app.status === 'Submitted' && (
                          <Button size="sm" variant="secondary" onClick={() => handleSetStatus(app, 'UnderReview')}>Review</Button>
                        )}
                        {(app.status === 'Submitted' || app.status === 'UnderReview') && (
                          <>
                            <Button size="sm" onClick={() => handleReview(app, 'Approved')}>Approve</Button>
                            <Button size="sm" variant="secondary" onClick={() => handleReview(app, 'Rejected')}>Reject</Button>
                            <Button size="sm" variant="ghost" onClick={() => handleSetStatus(app, 'Withdrawn')}>Withdraw</Button>
                          </>
                        )}
                        {app.status === 'Approved' && !app.admissionId && (
                          <Button size="sm" onClick={() => openAdmitModal(app)}>Admit</Button>
                        )}
                        {app.admissionId && (
                          <span className="inline-flex items-center rounded-lg bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700 ring-1 ring-inset ring-purple-600/20">
                            Admitted
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5">
            <p className="text-xs text-slate-500">
              Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</Button>
              <span className="px-2 py-1.5 text-xs font-medium text-slate-600 self-center">{page} / {totalPages}</span>
              <Button size="sm" variant="secondary" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next →</Button>
            </div>
          </div>
        )}
      </Card>

      {/* View details modal */}
      {viewApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setViewApp(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-900/10"
            onClick={e => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="font-mono text-lg font-bold tracking-tight text-slate-900">{viewApp.applicationNumber}</h2>
                <p className="mt-0.5 text-sm text-slate-500">{viewApp.firstName} {viewApp.lastName}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={viewApp.status} />
                <button onClick={() => setViewApp(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Close">✕</button>
              </div>
            </div>

            <dl className="mb-6 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {[
                ['Class', className(viewApp.classAppliedFor)],
                ['Date of Birth', formatDate(viewApp.dateOfBirth)],
                ['Gender', viewApp.gender],
                ['Applied On', formatDate(viewApp.applicationDate)],
                ['Father', [viewApp.fatherName, viewApp.fatherPhone].filter(Boolean).join(' · ') || '—'],
                ['Mother', [viewApp.motherName, viewApp.motherPhone].filter(Boolean).join(' · ') || '—'],
                ['Address', [viewApp.addressLine1, viewApp.addressLine2, viewApp.city, viewApp.state, viewApp.pincode].filter(Boolean).join(', ') || '—'],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{k}</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">{v}</dd>
                </div>
              ))}
              {viewApp.enquiryId && (
                <div className="col-span-2">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Source Enquiry</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">
                    {typeof viewApp.enquiryId === 'object' ? viewApp.enquiryId.enquiryNumber : 'Linked enquiry'}
                  </dd>
                </div>
              )}
              {viewApp.admissionId && (
                <div className="col-span-2">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Admission</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">
                    {typeof viewApp.admissionId === 'object' ? viewApp.admissionId.admissionNumber : 'Created'}
                  </dd>
                </div>
              )}
            </dl>

            {viewApp.statusHistory && viewApp.statusHistory.length > 0 && (
              <div className="mb-6">
                <h3 className="mb-3 text-sm font-semibold text-slate-900">Workflow History</h3>
                <div className="space-y-2.5">
                  {[...viewApp.statusHistory].reverse().map((h, i) => (
                    <div key={i} className="flex items-center gap-3 border-l-2 border-slate-200 pl-3 text-sm">
                      <StatusBadge status={h.status} />
                      <span className="text-xs text-slate-400">{formatDate(h.changedAt)}</span>
                      {h.remarks && <span className="text-xs text-slate-500">— {h.remarks}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {viewApp.documents && viewApp.documents.length > 0 && (
              <div className="mb-6">
                <h3 className="mb-2 text-sm font-semibold text-slate-900">Documents</h3>
                <ul className="space-y-1.5 text-sm">
                  {viewApp.documents.map((d, i) => (
                    <li key={i}>
                      <a href={d.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">📎 {d.name}</a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setViewApp(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      {/* Create admission modal */}
      {admittingApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setAdmittingApp(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-900/10"
            onClick={e => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900">Create Admission</h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  {admittingApp.firstName} {admittingApp.lastName}
                  <span className="ml-2 font-mono text-xs text-slate-400">{admittingApp.applicationNumber}</span>
                </p>
              </div>
              <button onClick={() => setAdmittingApp(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Close">✕</button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Section</label>
                <Select
                  value={admitSectionId}
                  onChange={e => setAdmitSectionId(e.target.value)}
                  options={[
                    { value: '', label: 'Not set — choose at confirmation' },
                    ...sections.map(s => ({
                      value: s._id,
                      label: `${s.name} — ${s.currentEnrollment}/${s.capacity} enrolled`,
                    })),
                  ]}
                />
                {sectionsLoaded && sections.length === 0 && (
                  <p className="mt-1.5 text-xs text-amber-600">No sections exist for this class yet.</p>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setAdmittingApp(null)}>Cancel</Button>
              <Button onClick={handleCreateAdmission}>Create Admission</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
