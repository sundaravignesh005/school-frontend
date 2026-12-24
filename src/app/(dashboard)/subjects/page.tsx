
'use client';

import { useEffect, useMemo, useState } from 'react';
import { SubjectsApi, Subject } from '@/lib/api/subjects.api';
import { ClassesApi, Class } from '@/lib/api/classes.api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    classId: '',
    type: 'Theory',
    maxMarks: '100',
    passingMarks: '40',
  });

  useEffect(() => {
    fetchClasses();
    fetchSubjects();
  }, []);

  const fetchClasses = async () => {
    try {
      const data = await ClassesApi.getAllClasses();
      setClasses(data);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
    }
  };

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const data = await SubjectsApi.getAll();
      setSubjects(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch subjects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      classId: '',
      type: 'Theory',
      maxMarks: '100',
      passingMarks: '40',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const maxMarks = parseInt(formData.maxMarks, 10);
    const passingMarks = parseInt(formData.passingMarks, 10);

    if (
      Number.isNaN(maxMarks) ||
      Number.isNaN(passingMarks) ||
      maxMarks < 0 ||
      passingMarks < 0 ||
      passingMarks > maxMarks
    ) {
      setError('Please enter valid marks. Passing marks cannot exceed maximum marks.');
      return;
    }

    try {
      const subjectData = {
        name: formData.name,
        code: formData.code,
        classId: formData.classId,
        type: formData.type as 'Theory' | 'Practical' | 'Both',
        maxMarks,
        passingMarks,
      };

      if (editingSubject) {
        await SubjectsApi.update(editingSubject._id, subjectData);
        setSuccess('Subject updated successfully!');
      } else {
        await SubjectsApi.create(subjectData);
        setSuccess('Subject created successfully!');
      }

      resetForm();
      setShowForm(false);
      setEditingSubject(null);
      await fetchSubjects();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to save subject');
    }
  };

  const handleEdit = (subject: Subject) => {
    setError('');
    setSuccess('');
    setEditingSubject(subject);

    setFormData({
      name: subject.name,
      code: subject.code,
      classId:
        subject.classId && typeof subject.classId === 'object'
          ? subject.classId._id
          : subject.classId || '',
      type: subject.type,
      maxMarks: String(subject.maxMarks ?? 100),
      passingMarks: String(
        (subject as any).passingMarks ?? (subject as any).passMarks ?? 40
      ),
    });

    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this subject?')) return;

    try {
      setError('');
      await SubjectsApi.delete(id);
      setSuccess('Subject deleted successfully!');
      await fetchSubjects();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete subject');
    }
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingSubject(null);
    resetForm();
    setError('');
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      Theory: 'bg-blue-50 text-blue-700 ring-blue-200',
      Practical: 'bg-purple-50 text-purple-700 ring-purple-200',
      Both: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
      Activity: 'bg-orange-50 text-orange-700 ring-orange-200',
    };

    return colors[type] || 'bg-slate-100 text-slate-700 ring-slate-200';
  };

  const getClassName = (subject: Subject) => {
    return subject.classId && typeof subject.classId === 'object'
      ? subject.classId.name || 'N/A'
      : classes.find(c => c._id === subject.classId)?.name || 'N/A';
  };

  const filteredSubjects = useMemo(() => {
    return subjects.filter(subject => {
      const matchesSearch =
        subject.name.toLowerCase().includes(search.toLowerCase()) ||
        subject.code.toLowerCase().includes(search.toLowerCase()) ||
        getClassName(subject).toLowerCase().includes(search.toLowerCase());

      const matchesType =
        typeFilter === 'All' || subject.type === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [subjects, search, typeFilter, classes]);

  const theoryCount = subjects.filter(s => s.type === 'Theory').length;
  const practicalCount = subjects.filter(s => s.type === 'Practical').length;
  const bothCount = subjects.filter(s => s.type === 'Both').length;

  return (
    <div className="min-h-screen space-y-6 bg-slate-50/70 p-3 sm:p-5 lg:p-7">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-600">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            ACADEMIC MANAGEMENT
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Subjects
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage subjects, class assignments and examination marks.
          </p>
        </div>

        <Button
          onClick={() => {
            if (showForm) {
              cancelForm();
            } else {
              setEditingSubject(null);
              resetForm();
              setError('');
              setShowForm(true);
            }
          }}
        >
          {showForm ? '✕ Cancel' : '+ Add Subject'}
        </Button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
          <span>✓</span>
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: 'Total Subjects',
            value: subjects.length,
            icon: '📚',
            color: 'bg-blue-50 text-blue-700',
          },
          {
            label: 'Theory',
            value: theoryCount,
            icon: '📖',
            color: 'bg-indigo-50 text-indigo-700',
          },
          {
            label: 'Practical',
            value: practicalCount,
            icon: '🧪',
            color: 'bg-purple-50 text-purple-700',
          },
          {
            label: 'Theory + Practical',
            value: bothCount,
            icon: '🎓',
            color: 'bg-emerald-50 text-emerald-700',
          },
        ].map((stat) => (
          <Card key={stat.label} className="border border-slate-200 shadow-sm">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${stat.color}`}>
                  {stat.icon}
                </div>
                <span className="text-2xl font-bold text-slate-900 sm:text-3xl">
                  {stat.value}
                </span>
              </div>
              <p className="mt-3 text-xs font-medium text-slate-500 sm:text-sm">
                {stat.label}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <Card className="overflow-hidden border border-blue-100 shadow-sm">
          <CardHeader className="border-b border-slate-100 bg-blue-50/50">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>
                  {editingSubject ? 'Edit Subject' : 'Create New Subject'}
                </CardTitle>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the subject and examination details below.
                </p>
              </div>

              <button
                type="button"
                onClick={cancelForm}
                className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-slate-800"
                aria-label="Close form"
              >
                ✕
              </button>
            </div>
          </CardHeader>

          <CardContent className="p-4 sm:p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Subject Name *
                  </label>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Mathematics"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Subject Code *
                  </label>
                  <Input
                    name="code"
                    value={formData.code}
                    onChange={handleChange}
                    placeholder="e.g. MATH101"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Class *
                  </label>
                  <Select
                    name="classId"
                    value={formData.classId}
                    onChange={handleChange}
                    options={[
                      { value: '', label: 'Select Class' },
                      ...classes.map(c => ({
                        value: c._id,
                        label: c.name,
                      })),
                    ]}
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Subject Type *
                  </label>
                  <Select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    options={[
                      { value: 'Theory', label: 'Theory' },
                      { value: 'Practical', label: 'Practical' },
                      { value: 'Both', label: 'Both' },
                    ]}
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Maximum Marks *
                  </label>
                  <Input
                    type="number"
                    name="maxMarks"
                    value={formData.maxMarks}
                    onChange={handleChange}
                    min="1"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Passing Marks *
                  </label>
                  <Input
                    type="number"
                    name="passingMarks"
                    value={formData.passingMarks}
                    onChange={handleChange}
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={cancelForm}
                >
                  Cancel
                </Button>

                <Button type="submit">
                  {editingSubject ? 'Save Changes' : '+ Create Subject'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Subject List */}
      <Card className="overflow-hidden border border-slate-200 shadow-sm">
        <CardHeader className="gap-4 border-b border-slate-100 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <CardTitle>All Subjects</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                {filteredSubjects.length} subjects found
              </p>
            </div>

            <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {subjects.length} Total
            </span>
          </div>

          {/* Search and Filter */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_200px]">
            <Input
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
              placeholder="Search subject name, code or class..."
            />

            <Select
              value={typeFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setTypeFilter(e.target.value)}
              options={[
                { value: 'All', label: 'All Types' },
                { value: 'Theory', label: 'Theory' },
                { value: 'Practical', label: 'Practical' },
                { value: 'Both', label: 'Both' },
              ]}
            />
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="py-16 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
              <p className="mt-3 text-sm text-slate-500">
                Loading subjects...
              </p>
            </div>
          ) : filteredSubjects.length === 0 ? (
            <div className="px-4 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
                📚
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">
                {search || typeFilter !== 'All'
                  ? 'No matching subjects'
                  : 'No subjects created yet'}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {search || typeFilter !== 'All'
                  ? 'Try changing your search or filter.'
                  : 'Add your first subject to get started.'}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Subject
                      </th>
                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Class
                      </th>
                      <th className="px-5 py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                        Type
                      </th>
                      <th className="px-5 py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                        Max Marks
                      </th>
                      <th className="px-5 py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                        Pass Marks
                      </th>
                      <th className="px-5 py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredSubjects.map(subject => (
                      <tr
                        key={subject._id}
                        className="transition-colors hover:bg-blue-50/40"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 font-bold text-blue-700">
                              {subject.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">
                                {subject.name}
                              </p>
                              <p className="mt-0.5 font-mono text-xs text-slate-500">
                                {subject.code}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">
                            {getClassName(subject)}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-center">
                          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${getTypeColor(subject.type)}`}>
                            {subject.type}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-center text-sm font-semibold text-slate-700">
                          {subject.maxMarks}
                        </td>

                        <td className="px-5 py-4 text-center text-sm font-semibold text-slate-700">
                          {(subject as any).passingMarks ?? (subject as any).passMarks ?? '-'}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleEdit(subject)}
                              className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
                            >
                              ✏️ Edit
                            </button>

                            <button
                              onClick={() => handleDelete(subject._id)}
                              className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-3 p-3 md:hidden">
                {filteredSubjects.map(subject => (
                  <div
                    key={subject._id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-lg font-bold text-blue-700">
                          {subject.name.charAt(0).toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-bold text-slate-900">
                            {subject.name}
                          </h3>
                          <p className="mt-0.5 font-mono text-xs text-slate-500">
                            {subject.code}
                          </p>
                        </div>
                      </div>

                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${getTypeColor(subject.type)}`}>
                        {subject.type}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3">
                      <div>
                        <p className="text-xs text-slate-500">Class</p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {getClassName(subject)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Maximum Marks</p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {subject.maxMarks}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Passing Marks</p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {(subject as any).passingMarks ?? (subject as any).passMarks ?? '-'}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Subject Code</p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {subject.code}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => handleEdit(subject)}
                        className="flex-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2.5 text-sm font-semibold text-blue-700 transition active:bg-blue-100"
                      >
                        ✏️ Edit Subject
                      </button>

                      <button
                        onClick={() => handleDelete(subject._id)}
                        className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition active:bg-red-50"
                        aria-label={`Delete ${subject.name}`}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
