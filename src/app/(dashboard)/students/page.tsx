'use client';

import { useEffect, useState } from 'react';
import { StudentsApi, Student } from '@/lib/api/students.api';
import { ClassesApi, Class, Section } from '@/lib/api/classes.api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import Link from 'next/link';

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [sectionFilter, setSectionFilter] = useState('');
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchClasses();
    fetchStudents();
  }, [search, statusFilter, classFilter, sectionFilter]);

  useEffect(() => {
    if (classFilter) {
      fetchSections(classFilter);
    } else {
      setSections([]);
      setSectionFilter('');
    }
  }, [classFilter]);

  const fetchClasses = async () => {
    try {
      const data = await ClassesApi.getAllClasses();
      setClasses(data);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
    }
  };

  const fetchSections = async (classId: string) => {
    try {
      const data = await ClassesApi.getAllSections(classId);
      setSections(data);
    } catch (error) {
      console.error('Failed to fetch sections:', error);
    }
  };

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await StudentsApi.getAll({
        search: search || undefined,
        status: statusFilter || undefined,
        classId: classFilter || undefined,
        sectionId: sectionFilter || undefined,
        limit: 50,
      });
      setStudents(response.data);
      setTotal(response.total);
    } catch (error) {
      console.error('Failed to fetch students:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      Active: 'bg-green-100 text-green-800',
      Left: 'bg-gray-100 text-gray-800',
      Graduated: 'bg-blue-100 text-blue-800',
      Suspended: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Students</h1>
          <p className="text-gray-600">Total: {total} students</p>
        </div>
        <Link href="/students/new">
          <Button>+ Add Student</Button>
        </Link>
      </div>

      <Card className="mb-6">
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input
              placeholder="Search by name, ID, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: '', label: 'All Status' },
                { value: 'Active', label: 'Active' },
                { value: 'Left', label: 'Left' },
                { value: 'Graduated', label: 'Graduated' },
                { value: 'Suspended', label: 'Suspended' },
              ]}
            />
            <Select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              options={[
                { value: '', label: 'All Classes' },
                ...classes.map((c) => ({ value: c._id, label: c.name })),
              ]}
            />
            <Select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              options={[
                { value: '', label: 'All Sections' },
                ...sections.map((s) => ({ value: s._id, label: s.name })),
              ]}
              disabled={!classFilter}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : students.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No students found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Student ID</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Class</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Section</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Roll No</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Phone</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student._id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium">{student.studentId}</td>
                      <td className="py-3 px-4">
                        {student.firstName} {student.lastName}
                      </td>
                      <td className="py-3 px-4">
                        {student.classId && typeof student.classId === 'object' ? student.classId.name : 'N/A'}
                      </td>
                      <td className="py-3 px-4">
                        {student.sectionId && typeof student.sectionId === 'object' ? student.sectionId.name : 'N/A'}
                      </td>
                      <td className="py-3 px-4">{student.rollNumber || '-'}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadge(student.status)}`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">{student.phone}</td>
                      <td className="py-3 px-4">
                        <Link href={`/students/${student._id}`}>
                          <Button variant="ghost" size="sm">View</Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
