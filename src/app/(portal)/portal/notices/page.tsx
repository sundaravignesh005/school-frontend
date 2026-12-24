'use client';

import { useEffect, useState } from 'react';
import { Bell, CalendarDays } from 'lucide-react';
import { PortalApi, NoticeRecord } from '@/lib/api/portal.api';

export default function NoticesPage() {
  const [notices, setNotices] = useState<NoticeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadNotices();
  }, []);

  const loadNotices = async () => {
    try {
      setLoading(true);
      setError('');
      setNotices(await PortalApi.getNotices());
    } catch (err: any) {
      setError(err.message || 'Failed to load notices');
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
        <h1 className="text-2xl font-bold text-gray-800">Notices</h1>
        <p className="mt-1 text-sm text-gray-600">Announcements for students and your class</p>
      </div>

      {notices.length ? (
        <div className="space-y-4">
          {notices.map((notice) => (
            <article key={notice._id} className="bg-white rounded-lg shadow p-5">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">{notice.title}</h2>
                  {notice.category && (
                    <span className="mt-2 inline-flex rounded-full bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-800">
                      {notice.category}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CalendarDays size={16} aria-hidden="true" />
                  <time dateTime={notice.publishDate}>
                    {new Date(notice.publishDate).toLocaleDateString()}
                  </time>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                {notice.content}
              </p>
              {notice.createdBy && (
                <p className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-500">
                  Posted by {notice.createdBy.firstName} {notice.createdBy.lastName}
                </p>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          <Bell className="mx-auto mb-4 text-gray-400" size={44} aria-hidden="true" />
          <p>There are no current notices for your class.</p>
        </div>
      )}
    </div>
  );
}