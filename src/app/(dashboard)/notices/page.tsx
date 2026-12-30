
'use client';

import { useEffect, useState } from 'react';
import { NoticesApi, Notice } from '@/lib/api/notices.api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

export default function NoticesPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    targetAudience: 'All',
    validFrom: new Date().toISOString().split('T')[0],
    validUntil: '',
  });

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const data = await NoticesApi.getAll();
      setNotices(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch notices:', error);
      setError('Failed to load notices');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (!formData.title.trim() || !formData.description.trim()) {
        throw new Error('Please fill all required fields');
      }

      const payload = {
        title: formData.title.trim(),
        content: formData.description.trim(),

        // Backend supports categories, not priority.
        category:
          formData.priority === 'High'
            ? 'Urgent'
            : 'General',

        targetAudience: formData.targetAudience,

        publishDate: new Date(
          `${formData.validFrom}T00:00:00.000Z`
        ).toISOString(),

        expiryDate: formData.validUntil
          ? new Date(
              `${formData.validUntil}T23:59:59.999Z`
            ).toISOString()
          : undefined,

        isActive: true,
        targetClasses: [],
      };

      await NoticesApi.create(payload);

      setSuccess('✅ Notice posted successfully!');

      setFormData({
        title: '',
        description: '',
        priority: 'Medium',
        targetAudience: 'All',
        validFrom: new Date().toISOString().split('T')[0],
        validUntil: '',
      });

      setShowForm(false);
      await fetchNotices();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      console.error('Create notice error:', err);

      const validationErrors = err.response?.data?.errors;

      if (Array.isArray(validationErrors) && validationErrors.length > 0) {
        setError(
          validationErrors
            .map((item: any) => `${item.path}: ${item.msg}`)
            .join(', ')
        );
      } else {
        setError(
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          'Failed to post notice'
        );
      }
    }
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      High: 'bg-red-100 text-red-800 border-red-300',
      Medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      Low: 'bg-green-100 text-green-800 border-green-300',
    };

    return colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getNoticePriority = (notice: Notice): string => {
    const category = (notice as any).category;

    if (category === 'Urgent') return 'High';
    if (category === 'Fee' || category === 'Exam') return 'High';
    if (category === 'Event' || category === 'Holiday') return 'Medium';

    return 'Low';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return '';

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">📢 Notice Board</h1>
          <p className="text-slate-600 mt-1">Post and manage school notices</p>
        </div>

        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? '❌ Cancel' : '➕ Post Notice'}
        </Button>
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

      {/* Post Notice Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Post New Notice</CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Title <span className="text-red-500">*</span>
                  </label>

                  <Input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g., School Holiday Announcement"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Description <span className="text-red-500">*</span>
                  </label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter detailed notice content..."
                    rows={5}
                    className="block w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Priority
                    </label>

                    <Select
                      name="priority"
                      value={formData.priority}
                      onChange={handleChange}
                      options={[
                        { value: 'High', label: 'High' },
                        { value: 'Medium', label: 'Medium' },
                        { value: 'Low', label: 'Low' },
                      ]}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Target Audience
                    </label>

                    <Select
                      name="targetAudience"
                      value={formData.targetAudience}
                      onChange={handleChange}
                      options={[
                        { value: 'All', label: 'All' },
                        { value: 'Students', label: 'Students' },
                        { value: 'Parents', label: 'Parents' },
                        { value: 'Teachers', label: 'Teachers' },
                        { value: 'Staff', label: 'Staff' },
                      ]}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Valid Until
                    </label>

                    <Input
                      type="date"
                      name="validUntil"
                      value={formData.validUntil}
                      onChange={handleChange}
                      min={formData.validFrom}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>

                <Button type="submit">
                  📢 Post Notice
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Notices List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8 text-slate-500">
            Loading...
          </div>
        ) : notices.length === 0 ? (
          <Card>
            <CardContent className="py-16">
              <div className="text-center">
                <p className="text-6xl mb-4">   </p>
                <p className="text-lg font-medium text-slate-900">
                  No notices yet
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Click "Post Notice" to create one
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          notices.map((notice) => {
            const priority = getNoticePriority(notice);
            const content =
              (notice as any).content ||
              (notice as any).description ||
              '';

            const publishDate =
              (notice as any).publishDate ||
              (notice as any).validFrom ||
              '';

            const expiryDate =
              (notice as any).expiryDate ||
              (notice as any).validUntil;

            return (
              <Card
                key={notice._id}
                className={`border-l-4 ${getPriorityColor(priority)}`}
              >
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-3xl">📢</span>

                        <div>
                          <h3 className="text-xl font-bold text-slate-900">
                            {notice.title}
                          </h3>

                          <div className="flex items-center gap-3 mt-1 flex-wrap">
                            <span
                              className={`px-2 py-1 rounded text-xs font-semibold ${getPriorityColor(priority)}`}
                            >
                              {priority} Priority
                            </span>

                            <span className="text-sm text-slate-600">
                              For:{' '}
                              <span className="font-medium">
                                {notice.targetAudience}
                              </span>
                            </span>

                            {publishDate && (
                              <span className="text-sm text-slate-600">
                                Posted: {formatDate(publishDate)}
                              </span>
                            )}

                            {expiryDate && (
                              <span className="text-sm text-slate-600">
                                Valid until: {formatDate(expiryDate)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <p className="text-slate-700 mt-3 leading-relaxed whitespace-pre-line">
                        {content}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary">
                        ✏️ Edit
                      </Button>

                      <Button size="sm" variant="secondary">
                        🗑️ Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
