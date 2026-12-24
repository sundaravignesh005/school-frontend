// 'use client';

// import { useEffect, useState } from 'react';
// import { EnquiriesApi, Enquiry, ConvertEnquiryDto } from '@/lib/api/enquiries.api';
// import { ClassesApi, Class } from '@/lib/api/classes.api';
// import { AcademicYearsApi, AcademicYear } from '@/lib/api/academic-years.api';
// import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
// import { Button } from '@/components/ui/Button';
// import { Input } from '@/components/ui/Input';
// import { Select } from '@/components/ui/Select';

// export default function EnquiriesPage() {
//   const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
//   const [classes, setClasses] = useState<Class[]>([]);
//   const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
//   const [showForm, setShowForm] = useState(false);
//   const [convertTarget, setConvertTarget] = useState<Enquiry | null>(null);
//   const [convertForm, setConvertForm] = useState<ConvertEnquiryDto>({});
//   const [converting, setConverting] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [success, setSuccess] = useState('');

//   const [formData, setFormData] = useState({
//     studentName: '',
//     dateOfBirth: '',
//     parentName: '',
//     parentPhone: '',
//     parentEmail: '',
//     classInterestedIn: '',
//     source: 'Walk-in',
//     status: 'New',
//     priority: 'Medium',
//     address: '',
//     remarks: '',
//   });

//   useEffect(() => {
//     fetchEnquiries();
//     fetchClasses();
//     AcademicYearsApi.getAll().then(setAcademicYears).catch(() => {});
//   }, []);

//   const fetchEnquiries = async () => {
//     try {
//       setLoading(true);
//       const data = await EnquiriesApi.getAll();
//       setEnquiries(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error('Failed to fetch enquiries:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchClasses = async () => {
//     try {
//       const data = await ClassesApi.getAllClasses();
//       setClasses(data);
//     } catch (error) {
//       console.error('Failed to fetch classes:', error);
//     }
//   };

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({ ...prev, [name]: value }));
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError('');
//     setSuccess('');

//     try {
//       if (!formData.studentName || !formData.parentName || !formData.parentPhone || !formData.classInterestedIn) {
//         throw new Error('Please fill all required fields');
//       }

//       await EnquiriesApi.create({
//         studentName: formData.studentName,
//         dateOfBirth: formData.dateOfBirth || undefined,
//         parentName: formData.parentName,
//         parentPhone: formData.parentPhone,
//         parentEmail: formData.parentEmail || undefined,
//         classInterestedIn: formData.classInterestedIn,
//         source: formData.source,
//         status: formData.status,
//         priority: formData.priority,
//         address: formData.address || undefined,
//         remarks: formData.remarks || undefined,
//         enquiryDate: new Date().toISOString(),
//       });

//       setSuccess('✅ Enquiry registered successfully!');
      
//       // Reset form
//       setFormData({
//         studentName: '',
//         dateOfBirth: '',
//         parentName: '',
//         parentPhone: '',
//         parentEmail: '',
//         classInterestedIn: '',
//         source: 'Walk-in',
//         status: 'New',
//         priority: 'Medium',
//         address: '',
//         remarks: '',
//       });
//       setShowForm(false);
//       fetchEnquiries();

//       setTimeout(() => setSuccess(''), 3000);
//     } catch (err: any) {
//       setError(err.response?.data?.error || err.message || 'Failed to register enquiry');
//     }
//   };

//   const openConvertModal = (enquiry: Enquiry) => {
//     const nameParts = enquiry.studentName.trim().split(/\s+/);
//     const classId = typeof enquiry.classInterestedIn === 'object' && enquiry.classInterestedIn !== null
//       ? enquiry.classInterestedIn._id
//       : enquiry.classInterestedIn;

//     setConvertForm({
//       firstName: nameParts[0] || '',
//       lastName: nameParts.slice(1).join(' '),
//       dateOfBirth: enquiry.dateOfBirth ? enquiry.dateOfBirth.slice(0, 10) : '',
//       gender: enquiry.gender,
//       classAppliedFor: classId || '',
//       academicYearId: academicYears.find(y => y.isCurrent)?._id,
//       fatherName: enquiry.parentName,
//       fatherPhone: enquiry.parentPhone,
//       fatherEmail: enquiry.parentEmail,
//       city: enquiry.city,
//       state: enquiry.state,
//     });
//     setConvertTarget(enquiry);
//     setError('');
//   };

//   const handleConvert = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!convertTarget) return;
//     setError('');
//     setConverting(true);

//     try {
//       const payload: ConvertEnquiryDto = {};
//       Object.entries(convertForm).forEach(([key, value]) => {
//         if (value !== undefined && value !== '') {
//           (payload as any)[key] = value;
//         }
//       });

//       const res = await EnquiriesApi.convertToApplication(convertTarget._id, payload);
//       setSuccess(`✅ Application ${res.application.applicationNumber} created successfully!`);
//       setConvertTarget(null);
//       fetchEnquiries();
//       setTimeout(() => setSuccess(''), 4000);
//     } catch (err: any) {
//       setError(err.message || 'Failed to convert enquiry to application');
//     } finally {
//       setConverting(false);
//     }
//   };

//   const badge = (bg: string, text: string, ring: string) =>
//     `inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ring-1 ring-inset whitespace-nowrap ${bg} ${text} ${ring}`;

//   const getStatusColor = (status: string) => {
//     const colors: Record<string, string> = {
//       New: badge('bg-blue-50', 'text-blue-700', 'ring-blue-600/20'),
//       Contacted: badge('bg-indigo-50', 'text-indigo-700', 'ring-indigo-600/20'),
//       FollowUp: badge('bg-amber-50', 'text-amber-700', 'ring-amber-600/20'),
//       Interested: badge('bg-emerald-50', 'text-emerald-700', 'ring-emerald-600/20'),
//       NotInterested: badge('bg-rose-50', 'text-rose-700', 'ring-rose-600/20'),
//       Converted: badge('bg-purple-50', 'text-purple-700', 'ring-purple-600/20'),
//       Closed: badge('bg-slate-100', 'text-slate-600', 'ring-slate-500/20'),
//     };
//     return colors[status] || badge('bg-slate-50', 'text-slate-600', 'ring-slate-500/20');
//   };

//   const getPriorityColor = (priority: string) => {
//     const colors: Record<string, string> = {
//       High: badge('bg-rose-50', 'text-rose-700', 'ring-rose-600/20'),
//       Medium: badge('bg-amber-50', 'text-amber-700', 'ring-amber-600/20'),
//       Low: badge('bg-emerald-50', 'text-emerald-700', 'ring-emerald-600/20'),
//     };
//     return colors[priority] || badge('bg-slate-50', 'text-slate-600', 'ring-slate-500/20');
//   };

//   const formatDate = (dateString: string) => {
//     return new Date(dateString).toLocaleDateString('en-IN', {
//       day: '2-digit',
//       month: 'short',
//       year: 'numeric'
//     });
//   };

//   return (
//     <div className="space-y-6 animate-fade-in">
//       <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
//         <div>
//           <h1 className="text-2xl font-bold tracking-tight text-slate-900">Enquiries</h1>
//           <p className="text-sm text-slate-500 mt-1">Manage admission enquiries and convert them into applications</p>
//         </div>
//         <Button onClick={() => setShowForm(!showForm)}>
//           {showForm ? '✕ Cancel' : '+ New Enquiry'}
//         </Button>
//       </div>

//       {error && (
//         <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
//           <span className="text-lg leading-none">⚠️</span>
//           <p className="text-sm font-medium">{error}</p>
//         </div>
//       )}

//       {success && (
//         <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">
//           <span className="text-lg leading-none">✓</span>
//           <p className="text-sm font-medium">{success}</p>
//         </div>
//       )}

//       {/* Add Enquiry Form */}
//       {showForm && (
//         <Card>
//           <CardHeader>
//             <CardTitle>Register New Enquiry</CardTitle>
//           </CardHeader>
//           <CardContent>
//             <form onSubmit={handleSubmit} className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">
//                     Student Name <span className="text-red-500">*</span>
//                   </label>
//                   <Input
//                     name="studentName"
//                     value={formData.studentName}
//                     onChange={handleChange}
//                     placeholder="Enter student name"
//                     required
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">
//                     Date of Birth
//                   </label>
//                   <Input
//                     type="date"
//                     name="dateOfBirth"
//                     value={formData.dateOfBirth}
//                     onChange={handleChange}
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">
//                     Parent Name <span className="text-red-500">*</span>
//                   </label>
//                   <Input
//                     name="parentName"
//                     value={formData.parentName}
//                     onChange={handleChange}
//                     placeholder="Enter parent name"
//                     required
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">
//                     Parent Phone <span className="text-red-500">*</span>
//                   </label>
//                   <Input
//                     name="parentPhone"
//                     value={formData.parentPhone}
//                     onChange={handleChange}
//                     placeholder="Enter phone number"
//                     type="tel"
//                     required
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">
//                     Parent Email
//                   </label>
//                   <Input
//                     name="parentEmail"
//                     value={formData.parentEmail}
//                     onChange={handleChange}
//                     placeholder="Enter email"
//                     type="email"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">
//                     Class Interested <span className="text-red-500">*</span>
//                   </label>
//                   <Select
//                     name="classInterestedIn"
//                     value={formData.classInterestedIn}
//                     onChange={handleChange}
//                     options={[
//                       { value: '', label: 'Select Class' },
//                       ...classes.map(c => ({ value: c._id, label: c.name }))
//                     ]}
//                     required
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">
//                     Source
//                   </label>
//                   <Select
//                     name="source"
//                     value={formData.source}
//                     onChange={handleChange}
//                     options={[
//                       { value: 'Walk-in', label: 'Walk-in' },
//                       { value: 'Phone', label: 'Phone' },
//                       { value: 'Online', label: 'Online' },
//                       { value: 'Reference', label: 'Reference' },
//                       { value: 'Advertisement', label: 'Advertisement' },
//                       { value: 'Other', label: 'Other' },
//                     ]}
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">
//                     Priority
//                   </label>
//                   <Select
//                     name="priority"
//                     value={formData.priority}
//                     onChange={handleChange}
//                     options={[
//                       { value: 'High', label: 'High' },
//                       { value: 'Medium', label: 'Medium' },
//                       { value: 'Low', label: 'Low' },
//                     ]}
//                   />
//                 </div>

//                 <div className="md:col-span-2">
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">
//                     Address
//                   </label>
//                   <Input
//                     name="address"
//                     value={formData.address}
//                     onChange={handleChange}
//                     placeholder="Enter address"
//                   />
//                 </div>

//                 <div className="md:col-span-2">
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">
//                     Remarks
//                   </label>
//                   <textarea
//                     name="remarks"
//                     value={formData.remarks}
//                     onChange={handleChange}
//                     placeholder="Additional notes..."
//                     rows={3}
//                     className="block w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
//                   />
//                 </div>
//               </div>

//               <div className="flex justify-end gap-3 pt-4">
//                 <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
//                   Cancel
//                 </Button>
//                 <Button type="submit">
//                   📝 Register Enquiry
//                 </Button>
//               </div>
//             </form>
//           </CardContent>
//         </Card>
//       )}

//       {/* Enquiries List */}
//       <Card className="!p-0 overflow-hidden">
//         <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
//           <h2 className="text-lg font-semibold tracking-tight text-slate-900">All Enquiries <span className="text-slate-400 font-normal">({enquiries.length})</span></h2>
//         </div>
//         {loading ? (
//           <div className="py-16 text-center text-sm text-slate-400">Loading enquiries…</div>
//         ) : enquiries.length === 0 ? (
//           <div className="py-16 text-center">
//             <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-xl">📋</div>
//             <p className="font-medium text-slate-900">No enquiries yet</p>
//             <p className="text-sm text-slate-500 mt-1">Click "New Enquiry" to register one</p>
//           </div>
//         ) : (
//           <div className="overflow-x-auto">
//             <table className="w-full text-sm">
//               <thead>
//                 <tr className="border-b border-slate-200 bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
//                   <th className="px-5 py-3">Date</th>
//                   <th className="px-5 py-3">Student</th>
//                   <th className="px-5 py-3">Parent</th>
//                   <th className="px-5 py-3">Phone</th>
//                   <th className="px-5 py-3">Class</th>
//                   <th className="px-5 py-3 text-center">Priority</th>
//                   <th className="px-5 py-3 text-center">Status</th>
//                   <th className="px-5 py-3 text-center">Actions</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-100">
//                 {enquiries.map((enquiry) => (
//                   <tr key={enquiry._id} className="hover:bg-slate-50/60 transition-colors">
//                     <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">{formatDate(enquiry.enquiryDate)}</td>
//                     <td className="px-5 py-3.5 font-medium text-slate-900">{enquiry.studentName}</td>
//                     <td className="px-5 py-3.5 text-slate-600">{enquiry.parentName}</td>
//                     <td className="px-5 py-3.5 text-slate-600">{enquiry.parentPhone}</td>
//                     <td className="px-5 py-3.5 text-slate-600">
//                       {typeof enquiry.classInterestedIn === 'object' && enquiry.classInterestedIn !== null
//                         ? enquiry.classInterestedIn.name || '—'
//                         : '—'}
//                     </td>
//                     <td className="px-5 py-3.5 text-center">
//                       <span className={getPriorityColor(enquiry.priority)}>{enquiry.priority}</span>
//                     </td>
//                     <td className="px-5 py-3.5 text-center">
//                       <span className={getStatusColor(enquiry.status)}>{enquiry.status}</span>
//                     </td>
//                     <td className="px-5 py-3.5">
//                       <div className="flex gap-1.5 justify-center">
//                         <Button size="sm" variant="ghost">View</Button>
//                         <Button size="sm" variant="ghost">Edit</Button>
//                         {enquiry.status !== 'Converted' && !enquiry.applicationId ? (
//                           <Button size="sm" onClick={() => openConvertModal(enquiry)}>Convert</Button>
//                         ) : (
//                           <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 ring-1 ring-inset ring-purple-600/20">
//                             Converted
//                           </span>
//                         )}
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </Card>

//       {/* Convert to Application Modal */}
//       {convertTarget && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm" onClick={() => setConvertTarget(null)}>
//           <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl ring-1 ring-slate-900/10" onClick={e => e.stopPropagation()}>
//             <div className="mb-5 flex items-start justify-between">
//               <div>
//                 <h2 className="text-lg font-bold tracking-tight text-slate-900">Convert to Application</h2>
//                 <p className="mt-0.5 text-sm text-slate-500">
//                   <span className="font-mono text-xs">{convertTarget.enquiryNumber}</span> — {convertTarget.studentName}
//                 </p>
//               </div>
//               <button onClick={() => setConvertTarget(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Close">✕</button>
//             </div>
//             <p className="mb-5 rounded-lg bg-slate-50 px-3 py-2.5 text-xs leading-relaxed text-slate-500 ring-1 ring-inset ring-slate-200">
//               Details are prefilled from the enquiry. Complete any missing admission fields — they are required to create the application.
//             </p>

//             <form onSubmit={handleConvert} className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">First Name <span className="text-red-500">*</span></label>
//                   <Input
//                     value={convertForm.firstName || ''}
//                     onChange={(e) => setConvertForm(f => ({ ...f, firstName: e.target.value }))}
//                     required
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">Last Name <span className="text-red-500">*</span></label>
//                   <Input
//                     value={convertForm.lastName || ''}
//                     onChange={(e) => setConvertForm(f => ({ ...f, lastName: e.target.value }))}
//                     required
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">Date of Birth <span className="text-red-500">*</span></label>
//                   <Input
//                     type="date"
//                     value={convertForm.dateOfBirth || ''}
//                     onChange={(e) => setConvertForm(f => ({ ...f, dateOfBirth: e.target.value }))}
//                     required
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">Gender <span className="text-red-500">*</span></label>
//                   <Select
//                     value={convertForm.gender || ''}
//                     onChange={(e) => setConvertForm(f => ({ ...f, gender: e.target.value as any }))}
//                     options={[
//                       { value: '', label: 'Select' },
//                       { value: 'Male', label: 'Male' },
//                       { value: 'Female', label: 'Female' },
//                       { value: 'Other', label: 'Other' },
//                     ]}
//                     required
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">Class Applied For <span className="text-red-500">*</span></label>
//                   <Select
//                     value={convertForm.classAppliedFor || ''}
//                     onChange={(e) => setConvertForm(f => ({ ...f, classAppliedFor: e.target.value }))}
//                     options={[
//                       { value: '', label: 'Select Class' },
//                       ...classes.map(c => ({ value: c._id, label: c.name })),
//                     ]}
//                     required
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">Academic Year</label>
//                   <Select
//                     value={convertForm.academicYearId || ''}
//                     onChange={(e) => setConvertForm(f => ({ ...f, academicYearId: e.target.value }))}
//                     options={[
//                       { value: '', label: 'Current year (default)' },
//                       ...academicYears.map(y => ({ value: y._id, label: y.name })),
//                     ]}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">Father/Guardian Name</label>
//                   <Input
//                     value={convertForm.fatherName || ''}
//                     onChange={(e) => setConvertForm(f => ({ ...f, fatherName: e.target.value }))}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">Father/Guardian Phone</label>
//                   <Input
//                     value={convertForm.fatherPhone || ''}
//                     onChange={(e) => setConvertForm(f => ({ ...f, fatherPhone: e.target.value }))}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">Mother Name</label>
//                   <Input
//                     value={convertForm.motherName || ''}
//                     onChange={(e) => setConvertForm(f => ({ ...f, motherName: e.target.value }))}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">Mother Phone</label>
//                   <Input
//                     value={convertForm.motherPhone || ''}
//                     onChange={(e) => setConvertForm(f => ({ ...f, motherPhone: e.target.value }))}
//                   />
//                 </div>
//                 <div className="md:col-span-2">
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">Address Line 1 <span className="text-red-500">*</span></label>
//                   <Input
//                     value={convertForm.addressLine1 || ''}
//                     onChange={(e) => setConvertForm(f => ({ ...f, addressLine1: e.target.value }))}
//                     placeholder="House no, street, area"
//                     required
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">City <span className="text-red-500">*</span></label>
//                   <Input
//                     value={convertForm.city || ''}
//                     onChange={(e) => setConvertForm(f => ({ ...f, city: e.target.value }))}
//                     required
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">State <span className="text-red-500">*</span></label>
//                   <Input
//                     value={convertForm.state || ''}
//                     onChange={(e) => setConvertForm(f => ({ ...f, state: e.target.value }))}
//                     required
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-semibold text-slate-700 mb-2">Pincode <span className="text-red-500">*</span></label>
//                   <Input
//                     value={convertForm.pincode || ''}
//                     onChange={(e) => setConvertForm(f => ({ ...f, pincode: e.target.value }))}
//                     required
//                   />
//                 </div>
//               </div>

//               <div className="flex justify-end gap-3 pt-4">
//                 <Button type="button" variant="secondary" onClick={() => setConvertTarget(null)}>
//                   Cancel
//                 </Button>
//                 <Button type="submit" disabled={converting}>
//                   {converting ? 'Converting...' : '🔄 Convert to Application'}
//                 </Button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }










'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  EnquiriesApi,
  Enquiry,
  ConvertEnquiryDto,
} from '@/lib/api/enquiries.api';
import { ClassesApi, Class } from '@/lib/api/classes.api';
import { AcademicYearsApi, AcademicYear } from '@/lib/api/academic-years.api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import {
  GraduationCap,
  Plus,
  Search,
  Eye,
  ArrowRight,
  Users,
  UserPlus,
  CheckCircle2,
  Clock,
  X,
  Phone,
  Mail,
  CalendarDays,
  MapPin,
  FileText,
  AlertCircle,
  Filter,
  UserRound,
  BookOpen,
  ArrowUpRight,
} from 'lucide-react';

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [viewTarget, setViewTarget] = useState<Enquiry | null>(null);
  const [convertTarget, setConvertTarget] = useState<Enquiry | null>(null);

  const [convertForm, setConvertForm] = useState<ConvertEnquiryDto>({});
  const [converting, setConverting] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const initialForm = {
    studentName: '',
    dateOfBirth: '',
    parentName: '',
    parentPhone: '',
    parentEmail: '',
    classInterestedIn: '',
    source: 'Walk-in',
    status: 'New',
    priority: 'Medium',
    address: '',
    remarks: '',
  };

  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    fetchEnquiries();
    fetchClasses();
    AcademicYearsApi.getAll().then(setAcademicYears).catch(() => {});
  }, []);

  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      const data = await EnquiriesApi.getAll();
      setEnquiries(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch enquiries:', error);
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
      if (
        !formData.studentName ||
        !formData.parentName ||
        !formData.parentPhone ||
        !formData.classInterestedIn
      ) {
        throw new Error('Please fill all required fields');
      }

      await EnquiriesApi.create({
        studentName: formData.studentName,
        dateOfBirth: formData.dateOfBirth || undefined,
        parentName: formData.parentName,
        parentPhone: formData.parentPhone,
        parentEmail: formData.parentEmail || undefined,
        classInterestedIn: formData.classInterestedIn,
        source: formData.source,
        status: formData.status,
        priority: formData.priority,
        address: formData.address || undefined,
        remarks: formData.remarks || undefined,
        enquiryDate: new Date().toISOString(),
      });

      setSuccess('Enquiry registered successfully!');
      setFormData(initialForm);
      setShowForm(false);
      await fetchEnquiries();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
        err.message ||
        'Failed to register enquiry'
      );
    }
  };

  const openConvertModal = (enquiry: Enquiry) => {
    const nameParts = enquiry.studentName.trim().split(/\s+/);

    const classId =
      typeof enquiry.classInterestedIn === 'object' &&
      enquiry.classInterestedIn !== null
        ? enquiry.classInterestedIn._id
        : enquiry.classInterestedIn;

    setConvertForm({
      firstName: nameParts[0] || '',
      lastName: nameParts.slice(1).join(' '),
      dateOfBirth: enquiry.dateOfBirth
        ? enquiry.dateOfBirth.slice(0, 10)
        : '',
      gender: enquiry.gender,
      classAppliedFor: classId || '',
      academicYearId: academicYears.find(y => y.isCurrent)?._id,
      fatherName: enquiry.parentName,
      fatherPhone: enquiry.parentPhone,
      fatherEmail: enquiry.parentEmail,
      city: enquiry.city,
      state: enquiry.state,
    });

    setConvertTarget(enquiry);
    setViewTarget(null);
    setError('');
  };

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!convertTarget) return;

    setError('');
    setConverting(true);

    try {
      const payload: ConvertEnquiryDto = {};

      Object.entries(convertForm).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          (payload as any)[key] = value;
        }
      });

      const res = await EnquiriesApi.convertToApplication(
        convertTarget._id,
        payload
      );

      setSuccess(
        `Application ${res.application.applicationNumber} created successfully!`
      );

      setConvertTarget(null);
      await fetchEnquiries();

      setTimeout(() => setSuccess(''), 4000);
    } catch (err: any) {
      setError(
        err.message || 'Failed to convert enquiry to application'
      );
    } finally {
      setConverting(false);
    }
  };

  const badge = (bg: string, text: string, ring: string) =>
    `inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset whitespace-nowrap ${bg} ${text} ${ring}`;

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      New: badge('bg-blue-50', 'text-blue-700', 'ring-blue-600/20'),
      Contacted: badge('bg-indigo-50', 'text-indigo-700', 'ring-indigo-600/20'),
      FollowUp: badge('bg-amber-50', 'text-amber-700', 'ring-amber-600/20'),
      Interested: badge('bg-emerald-50', 'text-emerald-700', 'ring-emerald-600/20'),
      NotInterested: badge('bg-rose-50', 'text-rose-700', 'ring-rose-600/20'),
      Converted: badge('bg-purple-50', 'text-purple-700', 'ring-purple-600/20'),
      Closed: badge('bg-slate-100', 'text-slate-600', 'ring-slate-500/20'),
    };

    return colors[status] || badge(
      'bg-slate-50',
      'text-slate-600',
      'ring-slate-500/20'
    );
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      High: badge('bg-rose-50', 'text-rose-700', 'ring-rose-600/20'),
      Medium: badge('bg-amber-50', 'text-amber-700', 'ring-amber-600/20'),
      Low: badge('bg-emerald-50', 'text-emerald-700', 'ring-emerald-600/20'),
    };

    return colors[priority] || badge(
      'bg-slate-50',
      'text-slate-600',
      'ring-slate-500/20'
    );
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '—';

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return '—';

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getClassName = (enquiry: Enquiry) => {
    return typeof enquiry.classInterestedIn === 'object' &&
      enquiry.classInterestedIn !== null
      ? enquiry.classInterestedIn.name || '—'
      : classes.find(c => c._id === enquiry.classInterestedIn)?.name || '—';
  };

  const stats = useMemo(() => [
    {
      label: 'Total Enquiries',
      value: enquiries.length,
      icon: Users,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'New Enquiries',
      value: enquiries.filter(e => e.status === 'New').length,
      icon: UserPlus,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Follow Ups',
      value: enquiries.filter(e => e.status === 'FollowUp').length,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Interested',
      value: enquiries.filter(e => e.status === 'Interested').length,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Converted',
      value: enquiries.filter(
        e => e.status === 'Converted' || !!e.applicationId
      ).length,
      icon: GraduationCap,
      color: 'bg-purple-50 text-purple-600',
    },
  ], [enquiries]);

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter(enquiry => {
      const query = search.toLowerCase();

      const matchesSearch =
        !query ||
        enquiry.studentName?.toLowerCase().includes(query) ||
        enquiry.parentName?.toLowerCase().includes(query) ||
        enquiry.parentPhone?.toLowerCase().includes(query) ||
        enquiry.enquiryNumber?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'All' || enquiry.status === statusFilter;

      const matchesPriority =
        priorityFilter === 'All' || enquiry.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [enquiries, search, statusFilter, priorityFilter]);

  return (
    <div className="min-h-screen space-y-6 bg-[#f5f8ff] p-4 sm:p-6 lg:p-8">

      {/* HEADER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#123477] via-[#174a9c] to-[#2563eb] p-6 shadow-xl shadow-blue-900/10 sm:p-8">
        <div className="absolute -right-12 -top-24 h-72 w-72 rounded-full border-[35px] border-white/5" />
        <div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-white/5" />

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[2px] text-blue-100">
              <GraduationCap size={18} />
              Admission Management
            </div>

            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              Student Enquiries
            </h1>

            <p className="mt-2 max-w-lg text-sm text-blue-100">
              Track admission enquiries, manage parent communication and
              convert prospective students into applications.
            </p>
          </div>

          <Button
            onClick={() => {
              setShowForm(!showForm);
              setError('');
              setViewTarget(null);
            }}
          >
            <span className="flex items-center gap-2">
              {showForm ? <X size={17} /> : <Plus size={17} />}
              {showForm ? 'Cancel' : 'New Enquiry'}
            </span>
          </Button>
        </div>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
          <AlertCircle size={20} />
          <p className="flex-1 text-sm font-medium">{error}</p>
          <button onClick={() => setError('')}>
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
          <CheckCircle2 size={20} />
          <p className="text-sm font-medium">{success}</p>
        </div>
      )}

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {stat.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* NEW ENQUIRY FORM */}
      {showForm && (
        <Card className="overflow-hidden border border-blue-100 shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <UserPlus size={22} />
              </div>
              <div>
                <CardTitle>Register New Enquiry</CardTitle>
                <p className="mt-1 text-sm text-slate-500">
                  Enter student and parent information.
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-blue-700">
                  Student Information
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Student Name *
                    </label>
                    <Input
                      name="studentName"
                      value={formData.studentName}
                      onChange={handleChange}
                      placeholder="Enter student name"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Date of Birth
                    </label>
                    <Input
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Class Interested *
                    </label>
                    <Select
                      name="classInterestedIn"
                      value={formData.classInterestedIn}
                      onChange={handleChange}
                      options={[
                        { value: '', label: 'Select Class' },
                        ...classes.map(c => ({
                          value: c._id,
                          label: c.name,
                        })),
                      ]}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-blue-700">
                  Parent / Guardian Information
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Parent Name *
                    </label>
                    <Input
                      name="parentName"
                      value={formData.parentName}
                      onChange={handleChange}
                      placeholder="Enter parent name"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Parent Phone *
                    </label>
                    <Input
                      name="parentPhone"
                      type="tel"
                      value={formData.parentPhone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Parent Email
                    </label>
                    <Input
                      name="parentEmail"
                      type="email"
                      value={formData.parentEmail}
                      onChange={handleChange}
                      placeholder="Enter email address"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-blue-700">
                  Enquiry Details
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Enquiry Source
                    </label>
                    <Select
                      name="source"
                      value={formData.source}
                      onChange={handleChange}
                      options={[
                        { value: 'Walk-in', label: 'Walk-in' },
                        { value: 'Phone', label: 'Phone' },
                        { value: 'Online', label: 'Online' },
                        { value: 'Reference', label: 'Reference' },
                        { value: 'Advertisement', label: 'Advertisement' },
                        { value: 'Other', label: 'Other' },
                      ]}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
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
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Status
                    </label>
                    <Select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      options={[
                        { value: 'New', label: 'New' },
                        { value: 'Contacted', label: 'Contacted' },
                        { value: 'FollowUp', label: 'Follow Up' },
                        { value: 'Interested', label: 'Interested' },
                        { value: 'NotInterested', label: 'Not Interested' },
                        { value: 'Closed', label: 'Closed' },
                      ]}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Address
                    </label>
                    <Input
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Enter address"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Remarks
                    </label>
                    <textarea
                      name="remarks"
                      value={formData.remarks}
                      onChange={handleChange}
                      placeholder="Additional notes..."
                      rows={3}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  <span className="flex items-center gap-2">
                    <Plus size={17} />
                    Register Enquiry
                  </span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* ENQUIRIES TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              All Enquiries
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage prospective students and admission enquiries.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative sm:w-64">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search student, parent, phone..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={17} className="shrink-0 text-slate-400" />

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400"
              >
                <option value="All">All Status</option>
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="FollowUp">Follow Up</option>
                <option value="Interested">Interested</option>
                <option value="NotInterested">Not Interested</option>
                <option value="Converted">Converted</option>
                <option value="Closed">Closed</option>
              </select>

              <select
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
                className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400"
              >
                <option value="All">All Priority</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {[
                  'Enquiry Details',
                  'Student',
                  'Parent / Contact',
                  'Class',
                  'Priority',
                  'Status',
                  'Actions',
                ].map(header => (
                  <th
                    key={header}
                    className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                      <span className="text-sm text-slate-500">
                        Loading enquiries...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : filteredEnquiries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
                      <FileText size={27} />
                    </div>
                    <p className="font-semibold text-slate-800">
                      No enquiries found
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Try changing your filters or register a new enquiry.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredEnquiries.map(enquiry => (
                  <tr
                    key={enquiry._id}
                    className="transition-colors hover:bg-blue-50/40"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {enquiry.enquiryNumber || '—'}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {formatDate(enquiry.enquiryDate)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-700">
                          {enquiry.studentName?.charAt(0)?.toUpperCase() || 'S'}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">
                            {enquiry.studentName}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Student
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">
                        {enquiry.parentName}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {enquiry.parentPhone}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">
                        {getClassName(enquiry)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className={getPriorityColor(enquiry.priority)}>
                        {enquiry.priority}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className={getStatusColor(enquiry.status)}>
                        {enquiry.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setViewTarget(enquiry)}
                          title="View enquiry"
                          className="flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                        >
                          <Eye size={15} />
                          View
                        </button>

                        {enquiry.status !== 'Converted' &&
                        !enquiry.applicationId ? (
                          <button
                            onClick={() => openConvertModal(enquiry)}
                            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                          >
                            Convert
                            <ArrowRight size={14} />
                          </button>
                        ) : (
                          <span className="rounded-lg bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700">
                            Converted
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Showing <strong className="text-slate-800">{filteredEnquiries.length}</strong> of{' '}
            <strong className="text-slate-800">{enquiries.length}</strong> enquiries
          </p>
          <p className="text-xs text-slate-400">
            Admission Enquiry Management
          </p>
        </div>
      </div>

      {/* VIEW ENQUIRY MODAL */}
      {viewTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-5"
          onClick={() => setViewTarget(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Enquiry Details
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {viewTarget.enquiryNumber || viewTarget._id}
                </p>
              </div>

              <button
                onClick={() => setViewTarget(null)}
                className="rounded-xl bg-slate-100 p-2 text-slate-500 hover:bg-slate-200"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl bg-blue-50 p-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-xl font-bold text-white">
                  {viewTarget.studentName?.charAt(0)?.toUpperCase() || 'S'}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-slate-900">
                    {viewTarget.studentName}
                  </h3>
                  <p className="text-sm text-slate-500">
                    {getClassName(viewTarget)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className={getStatusColor(viewTarget.status)}>
                    {viewTarget.status}
                  </span>
                  <span className={getPriorityColor(viewTarget.priority)}>
                    {viewTarget.priority}
                  </span>
                </div>
              </div>

              <div className="space-y-6">
                <section>
                  <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-blue-700">
                    Student Information
                  </h4>

                  <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-100 p-4 sm:grid-cols-2">
                    <Detail
                      icon={<UserRound size={17} />}
                      label="Student Name"
                      value={viewTarget.studentName}
                    />
                    <Detail
                      icon={<CalendarDays size={17} />}
                      label="Date of Birth"
                      value={formatDate(viewTarget.dateOfBirth)}
                    />
                    <Detail
                      icon={<BookOpen size={17} />}
                      label="Class Interested"
                      value={getClassName(viewTarget)}
                    />
                    <Detail
                      icon={<CalendarDays size={17} />}
                      label="Enquiry Date"
                      value={formatDate(viewTarget.enquiryDate)}
                    />
                  </div>
                </section>

                <section>
                  <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-blue-700">
                    Parent / Guardian Information
                  </h4>

                  <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-100 p-4 sm:grid-cols-2">
                    <Detail
                      icon={<UserRound size={17} />}
                      label="Parent Name"
                      value={viewTarget.parentName}
                    />
                    <Detail
                      icon={<Phone size={17} />}
                      label="Phone Number"
                      value={viewTarget.parentPhone}
                    />
                    <Detail
                      icon={<Mail size={17} />}
                      label="Email Address"
                      value={viewTarget.parentEmail}
                    />
                    <Detail
                      icon={<MapPin size={17} />}
                      label="Address"
                      value={viewTarget.address}
                    />
                  </div>
                </section>

                <section>
                  <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-blue-700">
                    Enquiry Information
                  </h4>

                  <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-100 p-4 sm:grid-cols-2">
                    <Detail
                      icon={<FileText size={17} />}
                      label="Enquiry Source"
                      value={viewTarget.source}
                    />
                    <Detail
                      icon={<AlertCircle size={17} />}
                      label="Priority"
                      value={viewTarget.priority}
                    />
                    <Detail
                      icon={<CheckCircle2 size={17} />}
                      label="Current Status"
                      value={viewTarget.status}
                    />
                    <Detail
                      icon={<GraduationCap size={17} />}
                      label="Application"
                      value={viewTarget.applicationId ? 'Application created' : 'Not converted'}
                    />
                  </div>
                </section>

                <section>
                  <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-blue-700">
                    Remarks / Notes
                  </h4>

                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {viewTarget.remarks || 'No additional remarks available.'}
                    </p>
                  </div>
                </section>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <Button
                  variant="secondary"
                  onClick={() => setViewTarget(null)}
                >
                  Close
                </Button>

                {viewTarget.status !== 'Converted' &&
                !viewTarget.applicationId && (
                  <Button onClick={() => openConvertModal(viewTarget)}>
                    <span className="flex items-center gap-2">
                      Convert to Application
                      <ArrowRight size={16} />
                    </span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONVERT TO APPLICATION MODAL */}
      {convertTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-5"
          onClick={() => !converting && setConvertTarget(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Convert to Application
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {convertTarget.enquiryNumber} — {convertTarget.studentName}
                </p>
              </div>

              <button
                onClick={() => setConvertTarget(null)}
                disabled={converting}
                className="rounded-xl bg-slate-100 p-2 text-slate-500 hover:bg-slate-200 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              <div className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <p className="text-sm leading-6 text-blue-800">
                  Details are prefilled from the enquiry. Complete any missing
                  admission fields before creating the application.
                </p>
              </div>

              <form onSubmit={handleConvert} className="space-y-5">
                <div>
                  <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-blue-700">
                    Student Details
                  </h3>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field label="First Name" required>
                      <Input
                        value={convertForm.firstName || ''}
                        onChange={e =>
                          setConvertForm(f => ({
                            ...f,
                            firstName: e.target.value,
                          }))
                        }
                        required
                      />
                    </Field>

                    <Field label="Last Name" required>
                      <Input
                        value={convertForm.lastName || ''}
                        onChange={e =>
                          setConvertForm(f => ({
                            ...f,
                            lastName: e.target.value,
                          }))
                        }
                        required
                      />
                    </Field>

                    <Field label="Date of Birth" required>
                      <Input
                        type="date"
                        value={convertForm.dateOfBirth || ''}
                        onChange={e =>
                          setConvertForm(f => ({
                            ...f,
                            dateOfBirth: e.target.value,
                          }))
                        }
                        required
                      />
                    </Field>

                    <Field label="Gender" required>
                      <Select
                        value={convertForm.gender || ''}
                        onChange={e =>
                          setConvertForm(f => ({
                            ...f,
                            gender: e.target.value as any,
                          }))
                        }
                        options={[
                          { value: '', label: 'Select Gender' },
                          { value: 'Male', label: 'Male' },
                          { value: 'Female', label: 'Female' },
                          { value: 'Other', label: 'Other' },
                        ]}
                        required
                      />
                    </Field>

                    <Field label="Class Applied For" required>
                      <Select
                        value={convertForm.classAppliedFor || ''}
                        onChange={e =>
                          setConvertForm(f => ({
                            ...f,
                            classAppliedFor: e.target.value,
                          }))
                        }
                        options={[
                          { value: '', label: 'Select Class' },
                          ...classes.map(c => ({
                            value: c._id,
                            label: c.name,
                          })),
                        ]}
                        required
                      />
                    </Field>

                    <Field label="Academic Year">
                      <Select
                        value={convertForm.academicYearId || ''}
                        onChange={e =>
                          setConvertForm(f => ({
                            ...f,
                            academicYearId: e.target.value,
                          }))
                        }
                        options={[
                          { value: '', label: 'Current year (default)' },
                          ...academicYears.map(y => ({
                            value: y._id,
                            label: y.name,
                          })),
                        ]}
                      />
                    </Field>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-blue-700">
                    Parent / Guardian Details
                  </h3>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field label="Father / Guardian Name">
                      <Input
                        value={convertForm.fatherName || ''}
                        onChange={e =>
                          setConvertForm(f => ({
                            ...f,
                            fatherName: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <Field label="Father / Guardian Phone">
                      <Input
                        value={convertForm.fatherPhone || ''}
                        onChange={e =>
                          setConvertForm(f => ({
                            ...f,
                            fatherPhone: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <Field label="Father / Guardian Email">
                      <Input
                        value={convertForm.fatherEmail || ''}
                        onChange={e =>
                          setConvertForm(f => ({
                            ...f,
                            fatherEmail: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <Field label="Mother Name">
                      <Input
                        value={convertForm.motherName || ''}
                        onChange={e =>
                          setConvertForm(f => ({
                            ...f,
                            motherName: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <Field label="Mother Phone">
                      <Input
                        value={convertForm.motherPhone || ''}
                        onChange={e =>
                          setConvertForm(f => ({
                            ...f,
                            motherPhone: e.target.value,
                          }))
                        }
                      />
                    </Field>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-blue-700">
                    Address Information
                  </h3>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <Field label="Address Line 1" required>
                        <Input
                          value={convertForm.addressLine1 || ''}
                          onChange={e =>
                            setConvertForm(f => ({
                              ...f,
                              addressLine1: e.target.value,
                            }))
                          }
                          placeholder="House no, street, area"
                          required
                        />
                      </Field>
                    </div>

                    <Field label="City" required>
                      <Input
                        value={convertForm.city || ''}
                        onChange={e =>
                          setConvertForm(f => ({
                            ...f,
                            city: e.target.value,
                          }))
                        }
                        required
                      />
                    </Field>

                    <Field label="State" required>
                      <Input
                        value={convertForm.state || ''}
                        onChange={e =>
                          setConvertForm(f => ({
                            ...f,
                            state: e.target.value,
                          }))
                        }
                        required
                      />
                    </Field>

                    <Field label="Pincode" required>
                      <Input
                        value={convertForm.pincode || ''}
                        onChange={e =>
                          setConvertForm(f => ({
                            ...f,
                            pincode: e.target.value,
                          }))
                        }
                        required
                      />
                    </Field>
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={converting}
                    onClick={() => setConvertTarget(null)}
                  >
                    Cancel
                  </Button>

                  <Button type="submit" disabled={converting}>
                    <span className="flex items-center gap-2">
                      <ArrowUpRight size={17} />
                      {converting ? 'Converting...' : 'Convert to Application'}
                    </span>
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* Reusable detail component */

function Detail({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="mt-0.5 shrink-0 text-blue-500">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || '—'}
        </p>
      </div>
    </div>
  );
}

/* Reusable form field */

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}
