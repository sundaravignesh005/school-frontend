'use client';

import { useEffect, useState } from 'react';
import { PortalApi, MarksRecord } from '@/lib/api/portal.api';
import { BookOpen, Award } from 'lucide-react';

export default function MarksPage() {
  const [marks, setMarks] = useState<MarksRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadMarks();
  }, []);

  const loadMarks = async () => {
    try {
      setLoading(true);
      setError('');
      const result = await PortalApi.getMarks();
      setMarks(result);
    } catch (err: any) {
      setError(err.message || 'Failed to load marks');
    } finally {
      setLoading(false);
    }
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case 'Pass':
        return 'bg-green-100 text-green-800';
      case 'Fail':
        return 'bg-red-100 text-red-800';
      case 'Absent':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const marksScored = marks.reduce((total, record) => total + record.totalMarks, 0);
  const marksAvailable = marks.reduce((total, record) => total + record.subjectId.maxMarks, 0);
  const percentage = marksAvailable > 0 ? Math.round((marksScored / marksAvailable) * 100) : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Examination Marks</h1>

      {marks.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-600 mb-1">Total Scored</div>
            <div className="text-2xl font-bold text-blue-700">
              {marksScored} <span className="text-base font-medium text-gray-500">/ {marksAvailable}</span>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-600 mb-1">Overall Percentage</div>
            <div className="text-2xl font-bold text-green-700">{percentage}%</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-600 mb-1">Subjects Graded</div>
            <div className="text-2xl font-bold text-gray-800">{marks.length}</div>
          </div>
        </div>
      )}

      {marks.length > 0 ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Exam
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Subject
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Marks
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Grade
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Result
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {marks.map((record) => (
                <tr key={record._id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>{record.examId.name}</div>
                    {record.examId.startDate && (
                      <div className="text-xs text-gray-500">
                        {new Date(record.examId.startDate).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {record.subjectId.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <span className="font-semibold">{record.totalMarks}</span>
                    <span className="text-gray-500"> / {record.subjectId.maxMarks}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                    {record.grade || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 inline-flex text-xs font-semibold rounded-full ${getResultColor(record.result || '')}`}>
                      {record.result || 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          <Award className="mx-auto mb-4 text-gray-400" size={48} />
          <p>No examination marks available yet</p>
        </div>
      )}
    </div>
  );
}
