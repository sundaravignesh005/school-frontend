'use client';

import { useEffect, useState } from 'react';
import { FeeStructuresApi, FeeStructure } from '@/lib/api/fee-structures.api';
import { ClassesApi, Class } from '@/lib/api/classes.api';
import { AcademicYearsApi, AcademicYear } from '@/lib/api/academic-years.api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

export default function FeeStructuresPage() {
  const [feeStructures, setFeeStructures] = useState<FeeStructure[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    academicYearId: '',
    classId: '',
    items: [
      { name: 'Tuition Fee', amount: '' },
      { name: 'Lab Fee', amount: '' },
    ],
    totalAmount: 0,
  });

  useEffect(() => {
    fetchFeeStructures();
    fetchClasses();
    fetchAcademicYears();
  }, []);

  useEffect(() => {
    // Calculate total amount whenever items change
    const total = formData.items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    setFormData(prev => ({ ...prev, totalAmount: total }));
  }, [formData.items]);

  const fetchFeeStructures = async () => {
    try {
      setLoading(true);
      const data = await FeeStructuresApi.getAll();
      setFeeStructures(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch fee structures:', error);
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

  const handleComponentChange = (index: number, field: 'name' | 'amount', value: string) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const addComponent = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { name: '', amount: '' }]
    }));
  };

  const removeComponent = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const feeData = {
        name: formData.name,
        academicYearId: formData.academicYearId,
        classId: formData.classId,
        items: formData.items.map(item => ({
          name: item.name,
          amount: parseFloat(item.amount)
        })),
        totalAmount: formData.totalAmount,
      };

      await FeeStructuresApi.create(feeData);
      setSuccess('✅ Fee structure created successfully!');
      
      setFormData({
        name: '',
        academicYearId: '',
        classId: '',
        items: [{ name: 'Tuition Fee', amount: '' }, { name: 'Lab Fee', amount: '' }],
        totalAmount: 0,
      });
      setShowForm(false);
      fetchFeeStructures();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to save fee structure');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this fee structure?')) return;

    try {
      await FeeStructuresApi.delete(id);
      setSuccess('✅ Fee structure deleted successfully!');
      fetchFeeStructures();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete fee structure');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">💰 Fee Structures</h1>
          <p className="text-slate-600 mt-1">Manage fee structures for classes</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? '❌ Cancel' : '➕ Add Fee Structure'}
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

      {/* Add Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Fee Structure</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., Class 10 Annual Fee"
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
                      { value: '', label: 'Select Year' },
                      ...academicYears.map(y => ({ value: y._id, label: y.name }))
                    ]}
                    required
                  />
                </div>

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
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Fee Components <span className="text-red-500">*</span>
                  </label>
                  <Button type="button" size="sm" onClick={addComponent}>
                    ➕ Add Component
                  </Button>
                </div>
                
                <div className="space-y-2">
                  {formData.items.map((item, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        value={item.name}
                        onChange={(e) => handleComponentChange(index, 'name', e.target.value)}
                        placeholder="Component name"
                        required
                      />
                      <Input
                        type="number"
                        value={item.amount}
                        onChange={(e) => handleComponentChange(index, 'amount', e.target.value)}
                        placeholder="Amount"
                        min="0"
                        required
                      />
                      {formData.items.length > 1 && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => removeComponent(index)}
                        >
                          🗑️
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                  <p className="text-lg font-bold text-slate-900">
                    Total Amount: {formatCurrency(formData.totalAmount)}
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  💰 Create Fee Structure
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Fee Structures List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full text-center py-8 text-slate-500">Loading...</div>
        ) : feeStructures.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="py-16">
              <div className="text-center">
                <p className="text-6xl mb-4">💰</p>
                <p className="text-lg font-medium text-slate-900">No fee structures yet</p>
                <p className="text-sm text-slate-500 mt-1">Click "Add Fee Structure" to create one</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          feeStructures.map((fee) => (
            <Card key={fee._id}>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-2">{fee.name}</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Class: {fee.classId && typeof fee.classId === 'object' ? fee.classId.name : 'N/A'}
                </p>
                
                <div className="space-y-2 mb-4">
                  {fee.items?.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-slate-600">{item.name}</span>
                      <span className="font-semibold">{formatCurrency(item.amount)}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-200 mb-4">
                  <div className="flex justify-between">
                    <span className="font-bold text-slate-900">Total</span>
                    <span className="font-bold text-green-600 text-lg">
                      {formatCurrency(fee.totalAmount)}
                    </span>
                  </div>
                </div>

                <Button size="sm" variant="secondary" onClick={() => handleDelete(fee._id)} className="w-full">
                  🗑️ Delete
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
