
'use client';

import { useEffect, useState } from 'react';
import { AcademicYearsApi, AcademicYear } from '@/lib/api/academic-years.api';
import { Card, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  CalendarDays,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Clock3,
  GraduationCap,
  X,
  CalendarCheck,
  ArrowUpRight
} from 'lucide-react';

export default function AcademicYearsPage() {
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingYear, setEditingYear] = useState<AcademicYear | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
  });

  useEffect(() => {
    fetchAcademicYears();
  }, []);

  const fetchAcademicYears = async () => {
    try {
      setLoading(true);
      const data = await AcademicYearsApi.getAll();
      setAcademicYears(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch academic years:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const yearData = {
        name: formData.name,
        startDate: formData.startDate,
        endDate: formData.endDate,
        isCurrent: formData.isCurrent,
      };

      if (editingYear) {
        await AcademicYearsApi.update(editingYear._id, yearData);
        setSuccess('Academic year updated successfully!');
      } else {
        await AcademicYearsApi.create(yearData);
        setSuccess('Academic year created successfully!');
      }

      setFormData({ name: '', startDate: '', endDate: '', isCurrent: false });
      setShowForm(false);
      setEditingYear(null);
      fetchAcademicYears();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to save academic year');
    }
  };

  const handleEdit = (year: AcademicYear) => {
    setEditingYear(year);
    setFormData({
      name: year.name,
      startDate: year.startDate.split('T')[0],
      endDate: year.endDate.split('T')[0],
      isCurrent: year.isCurrent,
    });
    setShowForm(true);
  };

  const handleSetCurrent = async (id: string) => {
    try {
      await AcademicYearsApi.setCurrent(id);
      setSuccess('Current academic year updated!');
      fetchAcademicYears();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to set current year');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this academic year?')) return;

    try {
      await AcademicYearsApi.delete(id);
      setSuccess('Academic year deleted successfully!');
      fetchAcademicYears();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete academic year');
    }
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingYear(null);
    setFormData({ name: '', startDate: '', endDate: '', isCurrent: false });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const currentYear = academicYears.find(year => year.isCurrent);
  const upcomingYears = academicYears.filter(
    year => new Date(year.startDate) > new Date() && !year.isCurrent
  );

  return (
    <div className="min-h-screen bg-slate-50/70 p-4 md:p-7 space-y-7">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
            <GraduationCap size={17} />
            <span>Academic Management</span>
            <span>/</span>
            <span className="text-indigo-600 font-medium">Academic Years</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            Academic Years
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Manage academic sessions and school year configurations.
          </p>
        </div>

        <Button
          onClick={() => {
            if (showForm) {
              cancelForm();
            } else {
              setEditingYear(null);
              setFormData({
                name: '',
                startDate: '',
                endDate: '',
                isCurrent: false
              });
              setShowForm(true);
            }
          }}
          className="flex items-center gap-2"
        >
          {showForm ? <X size={17} /> : <Plus size={17} />}
          {showForm ? 'Close Form' : 'Add Academic Year'}
        </Button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex justify-between items-center">
          {error}
          <button onClick={() => setError('')}><X size={17}/></button>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
          <CheckCircle2 size={18}/>
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

        <Card className="border border-slate-200 shadow-sm rounded-2xl">
          <CardContent className="p-5">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-slate-500 font-medium">Total Academic Years</p>
                <h2 className="text-3xl font-bold text-slate-900 mt-3">
                  {academicYears.length}
                </h2>
                <p className="text-xs text-slate-400 mt-2">Configured sessions</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <CalendarDays size={22}/>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-sm rounded-2xl">
          <CardContent className="p-5">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-slate-500 font-medium">Current Session</p>
                <h2 className="text-2xl font-bold text-slate-900 mt-3">
                  {currentYear?.name || 'Not Set'}
                </h2>
                <p className="text-xs text-slate-400 mt-2">Active academic year</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CalendarCheck size={22}/>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-sm rounded-2xl">
          <CardContent className="p-5">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-slate-500 font-medium">Upcoming Sessions</p>
                <h2 className="text-3xl font-bold text-slate-900 mt-3">
                  {upcomingYears.length}
                </h2>
                <p className="text-xs text-slate-400 mt-2">Future academic sessions</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock3 size={22}/>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <Card className="border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 bg-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <CalendarDays size={20}/>
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-slate-900">
                  {editingYear ? 'Edit Academic Year' : 'Create Academic Year'}
                </CardTitle>
                <p className="text-sm text-slate-500 mt-1">
                  Enter the academic session details below.
                </p>
              </div>
            </div>
          </div>

          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Academic Year Name *
                  </label>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. 2026-2027"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Start Date *
                  </label>
                  <Input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    End Date *
                  </label>
                  <Input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <label className="flex items-center gap-3 p-4 bg-indigo-50/70 border border-indigo-100 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  name="isCurrent"
                  checked={formData.isCurrent}
                  onChange={handleChange}
                  className="w-4 h-4 accent-indigo-600"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Set as current academic year
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    This session will become the active session for the school.
                  </p>
                </div>
              </label>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <Button type="button" variant="secondary" onClick={cancelForm}>
                  Cancel
                </Button>
                <Button type="submit" className="flex items-center gap-2">
                  {editingYear ? <Pencil size={16}/> : <Plus size={16}/>}
                  {editingYear ? 'Save Changes' : 'Create Academic Year'}
                </Button>
              </div>

            </form>
          </CardContent>
        </Card>
      )}

      {/* Academic Year List */}
      <div className="space-y-4">

        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">All Academic Sessions</h2>
            <p className="text-sm text-slate-500 mt-1">
              View and manage your configured academic years.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-white border border-slate-200 rounded-lg px-3 py-2">
            {academicYears.length} Sessions
          </span>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-3"/>
            Loading academic sessions...
          </div>
        ) : academicYears.length === 0 ? (
          <Card className="border border-dashed border-slate-300 rounded-2xl">
            <CardContent className="py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto mb-4">
                <CalendarDays size={30}/>
              </div>
              <h3 className="font-bold text-slate-900 text-lg">
                No Academic Years Found
              </h3>
              <p className="text-sm text-slate-500 mt-2">
                Create your first academic session to get started.
              </p>
              <Button onClick={() => setShowForm(true)} className="mt-5">
                <Plus size={16} className="mr-2"/>
                Create Academic Year
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {academicYears.map((year) => (
              <Card
                key={year._id}
                className={`group rounded-2xl border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden ${
                  year.isCurrent
                    ? 'border-emerald-300'
                    : 'border-slate-200'
                }`}
              >
                <CardContent className="p-0">

                  <div className={`h-1.5 ${
                    year.isCurrent ? 'bg-emerald-500' : 'bg-indigo-500'
                  }`}/>

                  <div className="p-5">

                    <div className="flex justify-between items-start">
                      <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <GraduationCap size={25}/>
                      </div>

                      {year.isCurrent ? (
                        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                          <CheckCircle2 size={14}/>
                          CURRENT
                        </span>
                      ) : (
                        <span className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-500 text-xs font-semibold">
                          ACADEMIC SESSION
                        </span>
                      )}
                    </div>

                    <div className="mt-5">
                      <h3 className="text-xl font-bold text-slate-900">
                        {year.name}
                      </h3>

                      <div className="flex items-center gap-2 text-sm text-slate-500 mt-3">
                        <CalendarDays size={16} className="text-indigo-500"/>
                        <span>{formatDate(year.startDate)}</span>
                        <ArrowUpRight size={14}/>
                        <span>{formatDate(year.endDate)}</span>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2">

                      {!year.isCurrent && (
                        <Button
                          size="sm"
                          onClick={() => handleSetCurrent(year._id)}
                          className="flex-1 flex items-center justify-center gap-1"
                        >
                          <CheckCircle2 size={15}/>
                          Set Current
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleEdit(year)}
                        className="flex items-center gap-1"
                      >
                        <Pencil size={14}/>
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleDelete(year._id)}
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 size={15}/>
                      </Button>

                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
