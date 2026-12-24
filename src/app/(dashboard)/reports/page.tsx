'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function ReportsPage() {
  const reports = [
    { name: 'Student Report', description: 'Complete student details with class-wise breakdown', icon: '🎓', color: 'from-blue-500 to-blue-600' },
    { name: 'Attendance Report', description: 'Class and student-wise attendance summary', icon: '✅', color: 'from-green-500 to-green-600' },
    { name: 'Fee Collection Report', description: 'Payment collection and pending fees analysis', icon: '💰', color: 'from-yellow-500 to-yellow-600' },
    { name: 'Exam Performance Report', description: 'Subject-wise marks and performance analysis', icon: '📊', color: 'from-purple-500 to-purple-600' },
    { name: 'Enquiry Report', description: 'Admission enquiries and conversion tracking', icon: '📝', color: 'from-indigo-500 to-indigo-600' },
    { name: 'Homework Report', description: 'Class-wise homework assignments tracking', icon: '📖', color: 'from-pink-500 to-pink-600' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">📊 Reports & Analytics</h1>
        <p className="text-slate-600 mt-1">Generate comprehensive reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => (
          <Card key={report.name} className="hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className={`w-16 h-16 bg-gradient-to-br ${report.color} rounded-lg flex items-center justify-center text-3xl mb-4`}>
                {report.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">{report.name}</h3>
              <p className="text-sm text-slate-600 mb-4">{report.description}</p>
              <div className="flex gap-2">
                <Button size="sm" className="flex-1">
                  📄 View Report
                </Button>
                <Button size="sm" variant="secondary">
                  ⬇️ Export
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-3xl font-bold text-blue-600">0</p>
              <p className="text-sm text-slate-600 mt-1">Total Students</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-3xl font-bold text-green-600">0%</p>
              <p className="text-sm text-slate-600 mt-1">Avg Attendance</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <p className="text-3xl font-bold text-yellow-600">₹0</p>
              <p className="text-sm text-slate-600 mt-1">Fee Collected</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-3xl font-bold text-purple-600">0</p>
              <p className="text-sm text-slate-600 mt-1">Active Enquiries</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
