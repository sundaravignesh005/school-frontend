'use client';

import { useEffect, useState } from 'react';
import { MarksApi, Marks as MarksType } from '@/lib/api/marks.api';
import { ExamsApi, Exam } from '@/lib/api/exams.api';
import { ClassesApi, Class, Section } from '@/lib/api/classes.api';
import { SubjectsApi, Subject } from '@/lib/api/subjects.api';
import { StudentsApi, Student } from '@/lib/api/students.api';
import { useAuthStore } from '@/lib/store/auth.store';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

export default function MarksPage() {
  const { user } = useAuthStore();
  const [exams, setExams] = useState<Exam[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [pendingMarks, setPendingMarks] = useState<MarksType[]>([]);
  const [marks, setMarks] = useState<{ [key: string]: { theory: string; practical: string; total: string } }>({});
  
  const [selectedExam, setSelectedExam] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingPending, setLoadingPending] = useState(false);
  const [publishingMarkId, setPublishingMarkId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchExams();
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      fetchSections(selectedClass);
      fetchSubjects(selectedClass);
    }
  }, [selectedClass]);

  const fetchExams = async () => {
    try {
      const data = await ExamsApi.getAll();
      setExams(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch exams:', error);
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

  const fetchSections = async (classId: string) => {
    try {
      const data = await ClassesApi.getAllSections(classId);
      setSections(data);
    } catch (error) {
      console.error('Failed to fetch sections:', error);
    }
  };

  const fetchSubjects = async (classId: string) => {
    try {
      const data = await SubjectsApi.getAll(classId);
      setSubjects(data);
    } catch (error) {
      console.error('Failed to fetch subjects:', error);
    }
  };

  const loadStudents = async () => {
    if (!selectedExam || !selectedClass || !selectedSection || !selectedSubject) {
      setError('Please select exam, class, section, and subject');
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
        limit: 100
      });
      
      const studentsList = response.data || response;
      setStudents(Array.isArray(studentsList) ? studentsList : []);
      
      // Initialize marks
      const initialMarks: { [key: string]: { theory: string; practical: string; total: string } } = {};
      studentsList.forEach((student: Student) => {
        initialMarks[student._id] = { theory: '', practical: '', total: '' };
      });
      setMarks(initialMarks);
      await loadPendingMarks();
    } catch (error: any) {
      setError('Failed to load students');
      console.error('Failed to load students:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPendingMarks = async () => {
    if (!selectedExam || !selectedSubject) return;

    setLoadingPending(true);
    try {
      const pending = await MarksApi.getAll({
        examId: selectedExam,
        subjectId: selectedSubject,
        isFinalized: false,
      });
      setPendingMarks(pending);
    } catch (err: any) {
      setError(err.message || 'Failed to load pending marks');
    } finally {
      setLoadingPending(false);
    }
  };

  const publishMark = async (markId: string) => {
    setError('');
    setSuccess('');
    setPublishingMarkId(markId);
    try {
      await MarksApi.finalize(markId);
      setSuccess('Marks published to the student and parent portal.');
      await loadPendingMarks();
    } catch (err: any) {
      setError(err.message || 'Failed to publish marks');
    } finally {
      setPublishingMarkId(null);
    }
  };

  const handleMarksChange = (studentId: string, field: 'theory' | 'practical', value: string) => {
    setMarks(prev => {
      const updated = { ...prev };
      updated[studentId] = { ...updated[studentId], [field]: value };
      
      // Calculate total
      const theory = parseFloat(updated[studentId].theory || '0');
      const practical = parseFloat(updated[studentId].practical || '0');
      updated[studentId].total = (theory + practical).toString();
      
      return updated;
    });
  };

  const calculateGrade = (total: number, maxMarks: number = 100): string => {
    const percentage = (total / maxMarks) * 100;
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B+';
    if (percentage >= 60) return 'B';
    if (percentage >= 50) return 'C';
    if (percentage >= 40) return 'D';
    return 'F';
  };

  const saveMarks = async () => {
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const marksData = students.map(student => ({
        studentId: student._id,
        examId: selectedExam,
        subjectId: selectedSubject,
        theoryMarks: parseFloat(marks[student._id].theory || '0'),
        practicalMarks: parseFloat(marks[student._id].practical || '0'),
        totalMarks: parseFloat(marks[student._id].total || '0'),
        grade: calculateGrade(parseFloat(marks[student._id].total || '0')),
        result: (parseFloat(marks[student._id].total || '0') >= 40 ? 'Pass' : 'Fail') as 'Pass' | 'Fail'
      }));

      // Save each student's marks
      for (const mark of marksData) {
        await MarksApi.create(mark);
      }

      await loadPendingMarks();
      setSuccess('Marks saved as drafts. Authorized staff can publish them below.');
      
      // Clear form after 3 seconds
      setTimeout(() => {
        setStudents([]);
        setMarks({});
        setSuccess('');
      }, 3000);
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || 'Failed to save marks';
      setError(errorMsg);
      console.error('Failed to save marks:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">📊 Marks Management</h1>
          <p className="text-slate-600 mt-1">Enter exam marks for students</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 font-medium">❌ {error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800 font-medium">{success}</p>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Select Exam & Class Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Exam
              </label>
              <Select
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                options={[
                  { value: '', label: 'Select Exam' },
                  ...exams.map(e => ({ value: e._id, label: e.name }))
                ]}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Class
              </label>
              <Select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                options={[
                  { value: '', label: 'Select Class' },
                  ...classes.map(c => ({ value: c._id, label: c.name }))
                ]}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Section
              </label>
              <Select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                options={[
                  { value: '', label: 'Select Section' },
                  ...sections.map(s => ({ value: s._id, label: s.name }))
                ]}
                disabled={!selectedClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Subject
              </label>
              <Select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                options={[
                  { value: '', label: 'Select Subject' },
                  ...subjects.map(s => ({ value: s._id, label: s.name }))
                ]}
                disabled={!selectedClass}
              />
            </div>

            <div className="flex items-end">
              <Button 
                onClick={loadStudents} 
                disabled={!selectedExam || !selectedClass || !selectedSection || !selectedSubject || loading}
                className="w-full"
              >
                {loading ? 'Loading...' : '🔍 Load Students'}
              </Button>
            </div>
            <div className="flex items-end">
              <Button
                variant="secondary"
                onClick={loadPendingMarks}
                disabled={!selectedExam || !selectedSubject || loadingPending}
                className="w-full"
              >
                {loadingPending ? 'Loading...' : 'Load Pending'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedExam && selectedSubject && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Marks</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingPending ? (
              <p className="text-sm text-slate-500">Loading pending marks...</p>
            ) : pendingMarks.length === 0 ? (
              <p className="text-sm text-slate-500">No pending marks for this exam and subject.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-sm text-slate-600">
                      <th className="py-2 pr-4">Student</th>
                      <th className="py-2 pr-4">Marks</th>
                      <th className="py-2 pr-4">Grade</th>
                      <th className="py-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingMarks.map((mark) => (
                      <tr key={mark._id} className="border-b border-slate-100">
                        <td className="py-3 pr-4">
                          {mark.studentId?.firstName} {mark.studentId?.lastName}
                        </td>
                        <td className="py-3 pr-4">{mark.totalMarks}</td>
                        <td className="py-3 pr-4">{mark.grade || '-'}</td>
                        <td className="py-3 text-right">
                          {['SuperAdmin', 'Principal', 'ExamCell'].includes(user?.role || '') ? (
                            <Button
                              onClick={() => publishMark(mark._id)}
                              disabled={publishingMarkId !== null}
                            >
                              {publishingMarkId === mark._id ? 'Publishing...' : 'Publish'}
                            </Button>
                          ) : (
                            <span className="text-sm text-slate-500">Awaiting authorized review</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {students.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Enter Marks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-slate-300">
                    <th className="text-left py-3 px-4 font-bold text-slate-900">Roll No</th>
                    <th className="text-left py-3 px-4 font-bold text-slate-900">Student Name</th>
                    <th className="text-left py-3 px-4 font-bold text-slate-900">Student ID</th>
                    <th className="text-center py-3 px-4 font-bold text-slate-900">Theory Marks</th>
                    <th className="text-center py-3 px-4 font-bold text-slate-900">Practical Marks</th>
                    <th className="text-center py-3 px-4 font-bold text-slate-900">Total</th>
                    <th className="text-center py-3 px-4 font-bold text-slate-900">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, index) => {
                    const total = parseFloat(marks[student._id]?.total || '0');
                    const grade = total > 0 ? calculateGrade(total) : '-';
                    const result = total >= 40 ? 'Pass' : (total > 0 ? 'Fail' : '-');
                    
                    return (
                      <tr key={student._id} className="border-b border-slate-200 hover:bg-slate-50">
                        <td className="py-3 px-4 font-medium">{student.rollNumber || index + 1}</td>
                        <td className="py-3 px-4 font-medium">{student.firstName} {student.lastName}</td>
                        <td className="py-3 px-4 text-slate-600">{student.studentId}</td>
                        <td className="py-3 px-4">
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            value={marks[student._id]?.theory || ''}
                            onChange={(e) => handleMarksChange(student._id, 'theory', e.target.value)}
                            placeholder="0"
                            className="w-24 text-center"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            value={marks[student._id]?.practical || ''}
                            onChange={(e) => handleMarksChange(student._id, 'practical', e.target.value)}
                            placeholder="0"
                            className="w-24 text-center"
                          />
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="font-bold text-lg text-slate-900">
                            {marks[student._id]?.total || '0'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
                            grade === 'A+' || grade === 'A' ? 'bg-green-100 text-green-800' :
                            grade === 'B+' || grade === 'B' ? 'bg-blue-100 text-blue-800' :
                            grade === 'C' ? 'bg-yellow-100 text-yellow-800' :
                            grade === 'D' ? 'bg-orange-100 text-orange-800' :
                            grade === 'F' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {grade}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setStudents([]);
                  setMarks({});
                }}
              >
                Cancel
              </Button>
              <Button onClick={saveMarks} disabled={saving}>
                {saving ? '💾 Saving...' : '💾 Save Marks'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {students.length === 0 && !loading && (
        <Card>
          <CardContent className="py-16">
            <div className="text-center text-slate-500">
              <p className="text-6xl mb-4">📝</p>
              <p className="text-lg font-medium">No students loaded</p>
              <p className="text-sm">Select exam, class, section, subject and click "Load Students"</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
