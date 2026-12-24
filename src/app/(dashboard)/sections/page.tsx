'use client';

import { useEffect, useState } from 'react';
import { ClassesApi, Class, Section } from '@/lib/api/classes.api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

export default function SectionsPage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingSection, setEditingSection] = useState<Section | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    classId: '',
    name: '',
    capacity: '',
  });

  useEffect(() => {
    fetchClasses();
    fetchSections();
  }, []);

  const fetchClasses = async () => {
    try {
      const data = await ClassesApi.getAllClasses();
      setClasses(data);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
    }
  };

  const fetchSections = async () => {
    try {
      setLoading(true);
      const data = await ClassesApi.getAllSections();
      setSections(data);
    } catch (error) {
      console.error('Failed to fetch sections:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (!formData.name || !formData.capacity) {
        throw new Error('Please fill all fields');
      }

      if (editingSection) {
        // Update
        await ClassesApi.updateSection(editingSection._id, {
          name: formData.name,
          capacity: parseInt(formData.capacity),
        });
        setSuccess('✅ Section updated successfully!');
      } else {
        // Create
        if (!formData.classId) {
          throw new Error('Please select a class');
        }
        await ClassesApi.createSection({
          classId: formData.classId,
          name: formData.name,
          capacity: parseInt(formData.capacity),
        });
        setSuccess('✅ Section created successfully!');
      }
      
      setFormData({ classId: '', name: '', capacity: '' });
      setShowForm(false);
      setEditingSection(null);
      fetchSections();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to save section');
    }
  };

  const handleEdit = (section: Section) => {
    setEditingSection(section);
    setFormData({
      classId: section.classId && typeof section.classId === 'object' ? section.classId._id : section.classId,
      name: section.name,
      capacity: section.capacity.toString(),
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this section?')) return;

    try {
      await ClassesApi.deleteSection(id);
      setSuccess('✅ Section deleted successfully!');
      fetchSections();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete section');
    }
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingSection(null);
    setFormData({ classId: '', name: '', capacity: '' });
  };

  // Group sections by class
  const groupedSections = sections.reduce((acc, section) => {
    const className = section.classId && typeof section.classId === 'object' ? section.classId.name : 'Unknown';
    if (!acc[className]) acc[className] = [];
    acc[className].push(section);
    return acc;
  }, {} as { [key: string]: Section[] });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">📐 Sections Management</h1>
          <p className="text-slate-600 mt-1">Manage class sections</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? '❌ Cancel' : '➕ Add Section'}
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

      {/* Add/Edit Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingSection ? 'Edit Section' : 'Add New Section'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Class <span className="text-red-500">*</span>
                  </label>
                  <Select
                    name="classId"
                    value={formData.classId}
                    onChange={handleChange}
                    options={[
                      { value: '', label: 'Select Class' },
                      ...classes.map(c => ({ value: c._id, label: c.name }))
                    ]}
                    disabled={!!editingSection}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Section Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., A, B, C"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Capacity <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="number"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleChange}
                    placeholder="e.g., 40"
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={cancelForm}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingSection ? '💾 Update Section' : '➕ Create Section'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Sections by Class */}
      <div className="space-y-6">
        {loading ? (
          <div className="text-center py-8 text-slate-500">Loading...</div>
        ) : sections.length === 0 ? (
          <Card>
            <CardContent className="py-16">
              <div className="text-center">
                <p className="text-6xl mb-4">📐</p>
                <p className="text-lg font-medium text-slate-900">No sections yet</p>
                <p className="text-sm text-slate-500 mt-1">Click "Add Section" to create one</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          Object.entries(groupedSections).map(([className, classSections]) => (
            <Card key={className}>
              <CardHeader>
                <CardTitle>{className} - Sections ({classSections.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {classSections.map((section) => (
                    <div
                      key={section._id}
                      className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="text-center">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3 text-white text-xl font-bold">
                          {section.name}
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">Section {section.name}</h3>
                        <p className="text-sm text-slate-600 mb-3">
                          Capacity: {section.capacity} students
                        </p>
                        <div className="flex gap-2 justify-center">
                          <Button size="sm" onClick={() => handleEdit(section)}>
                            ✏️
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => handleDelete(section._id)}>
                            🗑️
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
