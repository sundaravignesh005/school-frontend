'use client';

import { useEffect, useState } from 'react';
import { BookOpen, CalendarDays, Paperclip } from 'lucide-react';
import { PortalApi, HomeworkRecord } from '@/lib/api/portal.api';

export default function HomeworkPage() {
  const [homework, setHomework] = useState<HomeworkRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadHomework();
  }, []);

  const loadHomework = async () => {
    try {
      setLoading(true);
      setError('');
      setHomework(await PortalApi.getHomework());
    } catch (err: any) {
      setError(err.message || 'Failed to load homework');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (error) {
    return <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Homework</h1>
        <p className="mt-1 text-sm text-gray-600">Assignments for your class</p>
      </div>

      {homework.length ? (
        <div className="space-y-4">
          {homework.map((item) => (
            <article key={item._id} className="bg-white rounded-lg shadow p-5">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">{item.title}</h2>
                  <p className="mt-1 text-sm text-blue-700">
                    {item.subjectId?.name || 'Subject not specified'}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CalendarDays size={16} aria-hidden="true" />
                  <span>Due {new Date(item.dueDate).toLocaleDateString()}</span>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                {item.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-gray-100 pt-3 text-xs text-gray-500">
                <span>Assigned {new Date(item.assignedDate).toLocaleDateString()}</span>
                {item.createdBy && (
                  <span>By {item.createdBy.firstName} {item.createdBy.lastName}</span>
                )}
                {!!item.attachments?.length && (
                  <span className="inline-flex items-center gap-1">
                    <Paperclip size={14} aria-hidden="true" />
                    {item.attachments.length} attachment{item.attachments.length === 1 ? '' : 's'}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          <BookOpen className="mx-auto mb-4 text-gray-400" size={44} aria-hidden="true" />
          <p>No homework has been assigned to your section yet.</p>
        </div>
      )}
    </div>
  );
}