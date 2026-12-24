
'use client';

import { useEffect, useState } from 'react';
import { ClassesApi, Class } from '@/lib/api/classes.api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  GraduationCap,
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Layers,
  Hash,
  CheckCircle2,
  AlertCircle,
  ArrowUpDown,
} from 'lucide-react';

export default function ClassesPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    displayOrder: '',
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const data = await ClassesApi.getAllClasses();
      setClasses(data);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (!formData.name || !formData.displayOrder) {
        throw new Error('Please fill all fields');
      }

      const classData = {
        name: formData.name,
        displayOrder: parseInt(formData.displayOrder),
      };

      if (editingClass) {
        await ClassesApi.updateClass(editingClass._id, classData);
        setSuccess('Class updated successfully!');
      } else {
        await ClassesApi.createClass(classData);
        setSuccess('Class created successfully!');
      }

      setFormData({ name: '', displayOrder: '' });
      setShowForm(false);
      setEditingClass(null);
      fetchClasses();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to save class');
    }
  };

  const handleEdit = (cls: Class) => {
    setEditingClass(cls);
    setFormData({
      name: cls.name,
      displayOrder: cls.displayOrder.toString(),
    });
    setError('');
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this class?')) return;

    try {
      await ClassesApi.deleteClass(id);
      setSuccess('Class deleted successfully!');
      fetchClasses();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete class');
    }
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingClass(null);
    setFormData({ name: '', displayOrder: '' });
  };

  const filteredClasses = [...classes]
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .filter(cls =>
      cls.name.toLowerCase().includes(search.toLowerCase()) ||
      cls.displayOrder.toString().includes(search)
    );

  return (
    <div className="min-h-screen bg-[#f5f8ff] p-4 sm:p-6 lg:p-8 space-y-6">

      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#123477] to-[#2563eb] p-6 sm:p-7 shadow-lg shadow-blue-900/10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-blue-100 text-xs font-semibold uppercase tracking-widest mb-3">
              <GraduationCap size={17} />
              Academic Management
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Classes Management
            </h1>
            <p className="mt-2 text-sm text-blue-100">
              Manage and organize your school's academic classes.
            </p>
          </div>

          <Button
            onClick={() => {
              if (showForm) cancelForm();
              else {
                setError('');
                setShowForm(true);
              }
            }}
          >
            <span className="flex items-center gap-2">
              {showForm ? <X size={17} /> : <Plus size={17} />}
              {showForm ? 'Cancel' : 'Add New Class'}
            </span>
          </Button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Classes</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {classes.length}
              </h2>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Layers size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Highest Display Order</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {classes.length
                  ? Math.max(...classes.map(c => c.displayOrder))
                  : 0}
              </h2>
            </div>
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <ArrowUpDown size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle size={19} />
          <p className="text-sm font-medium">{error}</p>
          <button onClick={() => setError('')} className="ml-auto">
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
          <CheckCircle2 size={19} />
          <p className="text-sm font-medium">{success}</p>
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <Card className="border border-blue-100 shadow-sm">
          <CardHeader>
            <CardTitle>
              {editingClass ? 'Edit Class Details' : 'Create New Class'}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Class Name *
                  </label>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Class 1, Class 10"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Display Order *
                  </label>
                  <Input
                    type="number"
                    name="displayOrder"
                    value={formData.displayOrder}
                    onChange={handleChange}
                    placeholder="1, 2, 3..."
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <Button type="button" variant="secondary" onClick={cancelForm}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingClass ? 'Update Class' : 'Create Class'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Table Header */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              All Classes
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Complete list of academic classes
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search classes..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  #
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Class Name
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Display Order
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Status
                </th>
                <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-14 text-center text-slate-500">
                    Loading classes...
                  </td>
                </tr>
              ) : filteredClasses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <GraduationCap size={38} className="text-slate-300 mb-3" />
                      <p className="font-semibold text-slate-700">
                        {search ? 'No matching classes found' : 'No classes available'}
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        {search
                          ? 'Try another search term.'
                          : 'Create your first academic class to get started.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredClasses.map((cls, index) => (
                  <tr
                    key={cls._id}
                    className="transition-colors hover:bg-blue-50/40"
                  >
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-slate-400">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-700">
                          {cls.displayOrder}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">
                            {cls.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            Academic Class
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700">
                        <Hash size={14} className="text-slate-400" />
                        {cls.displayOrder}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Active
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(cls)}
                          title="Edit class"
                          className="rounded-lg border border-blue-100 bg-blue-50 p-2.5 text-blue-600 transition hover:bg-blue-100"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(cls._id)}
                          title="Delete class"
                          className="rounded-lg border border-red-100 bg-red-50 p-2.5 text-red-600 transition hover:bg-red-100"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Showing <span className="font-semibold text-slate-800">{filteredClasses.length}</span> of{' '}
            <span className="font-semibold text-slate-800">{classes.length}</span> classes
          </p>
          <p className="text-xs text-slate-400">
            Academic Classes Management
          </p>
        </div>
      </div>
    </div>
  );
}
