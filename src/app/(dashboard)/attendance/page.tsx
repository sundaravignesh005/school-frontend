
'use client';

import { useEffect, useMemo, useState } from 'react';
import { AttendanceApi } from '@/lib/api/attendance.api';
import { ClassesApi, Class, Section } from '@/lib/api/classes.api';
import { StudentsApi, Student } from '@/lib/api/students.api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';

const STATUSES = ['Present', 'Absent', 'Late', 'HalfDay', 'Leave'] as const;
type AttendanceStatus = typeof STATUSES[number];

export default function AttendancePage() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      fetchSections(selectedClass);
      setSelectedSection('');
      setStudents([]);
      setAttendance({});
    } else {
      setSections([]);
      setSelectedSection('');
      setStudents([]);
      setAttendance({});
    }
  }, [selectedClass]);

  const fetchClasses = async () => {
    try {
      const data = await ClassesApi.getAllClasses();
      setClasses(data);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
      setError('Failed to load classes');
    }
  };

  const fetchSections = async (classId: string) => {
    try {
      const data = await ClassesApi.getAllSections(classId);
      setSections(data);
    } catch (error) {
      console.error('Failed to fetch sections:', error);
      setError('Failed to load sections');
    }
  };

  const loadStudents = async () => {
    if (!selectedClass || !selectedSection) {
      setError('Please select both class and section');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await StudentsApi.getAll({
        classId: selectedClass,
        sectionId: selectedSection,
        status: 'Active',
        limit: 100,
      });

      const studentsList = response.data || response;
      const safeStudents = Array.isArray(studentsList) ? studentsList : [];

      setStudents(safeStudents);

      const initialAttendance: { [key: string]: string } = {};

      safeStudents.forEach((student: Student) => {
        initialAttendance[student._id] = 'Present';
      });

      setAttendance(initialAttendance);
    } catch (error: any) {
      setError('Failed to load students');
      console.error('Failed to load students:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = (studentId: string, status: string) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const markAll = (status: AttendanceStatus) => {
    const newAttendance: { [key: string]: string } = {};

    students.forEach(student => {
      newAttendance[student._id] = status;
    });

    setAttendance(newAttendance);
  };

  const markAllPresent = () => markAll('Present');
  const markAllAbsent = () => markAll('Absent');

  const saveAttendance = async () => {
    if (!students.length || !selectedSection) return;

    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const studentsData = students.map(student => ({
        studentId: student._id,
        status: attendance[student._id] || 'Present',
      }));

      await AttendanceApi.mark({
        sectionId: selectedSection,
        date,
        students: studentsData,
      });

      setSuccess('Attendance marked successfully!');

      setTimeout(() => {
        setStudents([]);
        setAttendance({});
        setSuccess('');
      }, 3000);
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.error || 'Failed to save attendance';

      setError(errorMsg);
      console.error('Failed to save attendance:', error);
    } finally {
      setSaving(false);
    }
  };

  const getStatusStyle = (status: string) => {
    const styles: Record<string, string> = {
      Present: 'bg-emerald-500 text-white border-emerald-500',
      Absent: 'bg-red-500 text-white border-red-500',
      Late: 'bg-amber-500 text-white border-amber-500',
      HalfDay: 'bg-orange-500 text-white border-orange-500',
      Leave: 'bg-blue-600 text-white border-blue-600',
    };

    return styles[status] || 'bg-slate-100 text-slate-600 border-slate-200';
  };

  const getStatusCount = (status: string) => {
    return Object.values(attendance).filter(s => s === status).length;
  };

  const filteredStudents = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return students;

    return students.filter(student => {
      const name = `${student.firstName} ${student.lastName}`.toLowerCase();
      const roll = String(student.rollNumber || '').toLowerCase();
      const id = String(student.studentId || '').toLowerCase();

      return name.includes(query) || roll.includes(query) || id.includes(query);
    });
  }, [students, search]);

  const getInitials = (student: Student) => {
    return `${student.firstName?.charAt(0) || ''}${student.lastName?.charAt(0) || ''}`.toUpperCase();
  };

  const stats = [
    {
      label: 'Total Students',
      value: students.length,
      icon: '👥',
      color: 'text-slate-900',
      bg: 'bg-slate-100',
    },
    {
      label: 'Present',
      value: getStatusCount('Present'),
      icon: '✓',
      color: 'text-emerald-700',
      bg: 'bg-emerald-50',
    },
    {
      label: 'Absent',
      value: getStatusCount('Absent'),
      icon: '✕',
      color: 'text-red-700',
      bg: 'bg-red-50',
    },
    {
      label: 'Late',
      value: getStatusCount('Late'),
      icon: '◷',
      color: 'text-amber-700',
      bg: 'bg-amber-50',
    },
    {
      label: 'Leave',
      value: getStatusCount('Leave'),
      icon: '↗',
      color: 'text-blue-700',
      bg: 'bg-blue-50',
    },
  ];

  return (
    <div className="min-h-screen space-y-6 bg-slate-50/70 p-3 sm:p-5 lg:p-7">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-600">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            ACADEMIC MANAGEMENT
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Attendance Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Track and manage daily student attendance.
          </p>
        </div>

        {students.length > 0 && (
          <div className="w-fit rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5">
            <p className="text-xs font-medium text-blue-600">Attendance Date</p>
            <p className="text-sm font-bold text-blue-900">{date}</p>
          </div>
        )}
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

      {/* Selection Panel */}
      <Card className="overflow-hidden border border-slate-200 shadow-sm">
        <CardHeader className="border-b border-slate-100 bg-white p-4 sm:p-5">
          <div>
            <CardTitle>Attendance Setup</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Choose the date, class and section to load students.
            </p>
          </div>
        </CardHeader>

        <CardContent className="p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Attendance Date
              </label>
              <Input
                type="date"
                value={date}
                onChange={e => {
                  setDate(e.target.value);
                  setStudents([]);
                  setAttendance({});
                  setSuccess('');
                }}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Class
              </label>
              <Select
                value={selectedClass}
                onChange={e => setSelectedClass(e.target.value)}
                options={[
                  { value: '', label: 'Select Class' },
                  ...classes.map(c => ({
                    value: c._id,
                    label: c.name,
                  })),
                ]}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Section
              </label>
              <Select
                value={selectedSection}
                onChange={e => {
                  setSelectedSection(e.target.value);
                  setStudents([]);
                  setAttendance({});
                }}
                options={[
                  { value: '', label: 'Select Section' },
                  ...sections.map(s => ({
                    value: s._id,
                    label: s.name,
                  })),
                ]}
                disabled={!selectedClass}
              />
            </div>

            <div className="flex items-end">
              <Button
                onClick={loadStudents}
                disabled={!selectedClass || !selectedSection || loading}
                className="w-full"
              >
                {loading ? 'Loading Students...' : '🔍 Load Students'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Content */}
      {students.length > 0 ? (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {stats.map(stat => (
              <Card
                key={stat.label}
                className="border border-slate-200 shadow-sm"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg font-bold ${stat.bg} ${stat.color}`}>
                      {stat.icon}
                    </div>
                    <span className={`text-2xl font-bold ${stat.color}`}>
                      {stat.value}
                    </span>
                  </div>
                  <p className="mt-3 text-xs font-semibold text-slate-500 sm:text-sm">
                    {stat.label}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Attendance List */}
          <Card className="overflow-hidden border border-slate-200 shadow-sm">
            <CardHeader className="gap-4 border-b border-slate-100 p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                <div>
                  <CardTitle>Student Attendance</CardTitle>
                  <p className="mt-1 text-sm text-slate-500">
                    {filteredStudents.length} of {students.length} students
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={markAllPresent}
                  >
                    ✓ All Present
                  </Button>

                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={markAllAbsent}
                  >
                    ✕ All Absent
                  </Button>
                </div>
              </div>

              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search student name, roll number or ID..."
              />
            </CardHeader>

            <CardContent className="p-0">

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Student
                      </th>
                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Roll Number
                      </th>
                      <th className="px-5 py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                        Attendance Status
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((student, index) => (
                      <tr
                        key={student._id}
                        className="transition-colors hover:bg-blue-50/40"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-blue-700">
                              {getInitials(student)}
                            </div>

                            <div>
                              <p className="font-semibold text-slate-900">
                                {student.firstName} {student.lastName}
                              </p>
                              <p className="text-xs text-slate-500">
                                ID: {student.studentId}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-slate-600">
                          {student.rollNumber || index + 1}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex flex-wrap justify-center gap-2">
                            {STATUSES.map(status => {
                              const active = attendance[student._id] === status;

                              return (
                                <button
                                  key={status}
                                  onClick={() => toggleStatus(student._id, status)}
                                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                                    active
                                      ? getStatusStyle(status) + ' shadow-sm'
                                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                                  }`}
                                >
                                  {status}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Student Cards */}
              <div className="space-y-3 p-3 md:hidden">
                {filteredStudents.map((student, index) => (
                  <div
                    key={student._id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 font-bold text-blue-700">
                          {getInitials(student)}
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-bold text-slate-900">
                            {student.firstName} {student.lastName}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Roll No: {student.rollNumber || index + 1}
                            {' · '}ID: {student.studentId}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700">
                        #{index + 1}
                      </span>
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                        Mark Attendance
                      </p>

                      <div className="grid grid-cols-3 gap-2">
                        {STATUSES.map(status => {
                          const active = attendance[student._id] === status;

                          return (
                            <button
                              key={status}
                              onClick={() => toggleStatus(student._id, status)}
                              className={`min-h-10 rounded-lg border px-2 py-2 text-xs font-bold transition-all ${
                                active
                                  ? getStatusStyle(status) + ' shadow-sm'
                                  : 'border-slate-200 bg-slate-50 text-slate-600 active:bg-slate-100'
                              }`}
                            >
                              {status === 'Present' && '✓ '}
                              {status === 'Absent' && '✕ '}
                              {status === 'Late' && '◷ '}
                              {status === 'HalfDay' && '◐ '}
                              {status === 'Leave' && '↗ '}
                              {status}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredStudents.length === 0 && (
                <div className="p-10 text-center text-sm text-slate-500">
                  No students match your search.
                </div>
              )}
            </CardContent>

            {/* Save Footer */}
            <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-center text-xs text-slate-500 sm:text-left">
                {students.length} students · {getStatusCount('Present')} marked present
              </p>

              <div className="grid grid-cols-2 gap-2 sm:flex">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setStudents([]);
                    setAttendance({});
                    setSearch('');
                  }}
                  disabled={saving}
                >
                  Cancel
                </Button>

                <Button onClick={saveAttendance} disabled={saving}>
                  {saving ? 'Saving...' : '💾 Save Attendance'}
                </Button>
              </div>
            </div>
          </Card>
        </>
      ) : (
        !loading && (
          <Card className="border border-slate-200 shadow-sm">
            <CardContent className="px-4 py-16">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
                📋
              </div>

              <div className="mt-4 text-center">
                <h3 className="font-bold text-slate-900">
                  No Students Loaded
                </h3>

                <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                  Select a class, section and attendance date, then click Load Students to get started.
                </p>
              </div>
            </CardContent>
          </Card>
        )
      )}
    </div>
  );
}
