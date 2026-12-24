'use client';

import { useEffect, useState } from 'react';
import { ExamsApi, Exam } from '@/lib/api/exams.api';
import { ClassesApi, Class } from '@/lib/api/classes.api';
import { AcademicYearsApi, AcademicYear } from '@/lib/api/academic-years.api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

export default function ExamsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    academicYearId: '',
    classIds: [] as string[],
    startDate: '',
    endDate: '',
    examType: 'Term',
  });

  useEffect(() => {
    fetchExams();
    fetchClasses();
    fetchAcademicYears();
  }, []);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const data = await ExamsApi.getAll();
      setExams(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch exams:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const data = await ClassesApi.getAllClasses();
      setClasses(data);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
    }
  };

  const fetchAcademicYears = async () => {
    try {
      const data = await AcademicYearsApi.getAll();
      setAcademicYears(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch academic years:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleClassSelection = (classId: string) => {
    setFormData(prev => {
      const classIds = prev.classIds.includes(classId)
        ? prev.classIds.filter(id => id !== classId)
        : [...prev.classIds, classId];
      return { ...prev, classIds };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const examData = {
        name: formData.name,
        code: formData.code,
        academicYearId: formData.academicYearId,
        classIds: formData.classIds,
        startDate: formData.startDate,
        endDate: formData.endDate,
        examType: formData.examType as any,
      };

      if (editingExam) {
        await ExamsApi.update(editingExam._id, examData);
        setSuccess('✅ Exam updated successfully!');
      } else {
        await ExamsApi.create(examData);
        setSuccess('✅ Exam created successfully!');
      }
      
      setFormData({ name: '', code: '', academicYearId: '', classIds: [], startDate: '', endDate: '', examType: 'Term' });
      setShowForm(false);
      setEditingExam(null);
      fetchExams();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to save exam');
    }
  };

  const handleEdit = (exam: Exam) => {
    setEditingExam(exam);
    setFormData({
      name: exam.name,
      code: exam.code,
      academicYearId: exam.academicYearId && typeof exam.academicYearId === 'object' ? exam.academicYearId._id : exam.academicYearId,
      classIds: exam.classIds || [],
      startDate: exam.startDate.split('T')[0],
      endDate: exam.endDate.split('T')[0],
      examType: exam.examType,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this exam?')) return;

    try {
      await ExamsApi.delete(id);
      setSuccess('✅ Exam deleted successfully!');
      fetchExams();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete exam');
    }
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingExam(null);
    setFormData({ name: '', code: '', academicYearId: '', classIds: [], startDate: '', endDate: '', examType: 'Term' });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getTypeColor = (type: string) => {
    const colors = {
      'Term': 'bg-blue-100 text-blue-800',
      'UnitTest': 'bg-purple-100 text-purple-800',
      'Quarterly': 'bg-green-100 text-green-800',
      'HalfYearly': 'bg-yellow-100 text-yellow-800',
      'Annual': 'bg-indigo-100 text-indigo-800',
      'Model': 'bg-red-100 text-red-800',
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900"> Exams Management</h1>
          <p className="text-slate-600 mt-1">Schedule and manage examinations</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? ' Cancel' : ' Schedule Exam'}
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 font-medium"> {error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800 font-medium">{success}</p>
        </div>
      )}

      {/* Add/Edit Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingExam ? 'Edit Exam' : 'Schedule New Exam'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Exam Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., First Term Examination"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Exam Code <span className="text-red-500">*</span>
                  </label>
                  <Input
                    name="code"
                    value={formData.code}
                    onChange={handleChange}
                    placeholder="e.g., TERM1-2024"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Academic Year <span className="text-red-500">*</span>
                  </label>
                  <Select
                    name="academicYearId"
                    value={formData.academicYearId}
                    onChange={handleChange}
                    options={[
                      { value: '', label: 'Select Academic Year' },
                      ...academicYears.map(y => ({ value: y._id, label: y.name }))
                    ]}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Exam Type <span className="text-red-500">*</span>
                  </label>
                  <Select
                    name="examType"
                    value={formData.examType}
                    onChange={handleChange}
                    options={[
                      { value: 'Term', label: 'Term' },
                      { value: 'UnitTest', label: 'Unit Test' },
                      { value: 'Quarterly', label: 'Quarterly' },
                      { value: 'HalfYearly', label: 'Half Yearly' },
                      { value: 'Annual', label: 'Annual' },
                      { value: 'Model', label: 'Model' },
                    ]}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Start Date <span className="text-red-500">*</span>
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
                    End Date <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Select Classes <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {classes.map(cls => (
                      <label key={cls._id} className="flex items-center gap-2 p-2 border rounded cursor-pointer hover:bg-slate-50">
                        <input
                          type="checkbox"
                          checked={formData.classIds.includes(cls._id)}
                          onChange={() => handleClassSelection(cls._id)}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">{cls.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={cancelForm}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingExam ? '💾 Update Exam' : '➕ Schedule Exam'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Exams List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8 text-slate-500">Loading...</div>
        ) : exams.length === 0 ? (
          <Card>
            <CardContent className="py-16">
              <div className="text-center">
                <p className="text-6xl mb-4">📝</p>
                <p className="text-lg font-medium text-slate-900">No exams scheduled yet</p>
                <p className="text-sm text-slate-500 mt-1">Click "Schedule Exam" to create one</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          exams.map((exam) => (
            <Card key={exam._id}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-slate-900">{exam.name}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${getTypeColor(exam.examType)}`}>
                        {exam.examType}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 mt-3">
                      <span>📅 {formatDate(exam.startDate)} - {formatDate(exam.endDate)}</span>
                      <span>🏫 {exam.classIds?.length || 0} Classes</span>
<span>
  📚 Academic Year: {
    typeof exam.academicYearId === 'object'
      ? exam.academicYearId?.name || 'N/A'
      : 'N/A'
  }
</span>                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleEdit(exam)}>
                      ✏️ Edit
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => handleDelete(exam._id)}>
                      🗑️ Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
