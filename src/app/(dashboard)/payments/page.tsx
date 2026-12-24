
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

import { PaymentsApi, Payment } from '@/lib/api/payments.api';
import { StudentsApi, Student } from '@/lib/api/students.api';
import { FeeStructuresApi, FeeStructure } from '@/lib/api/fee-structures.api';

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/Card';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

type PaymentFormData = {
  feeStructureId: string;
  amount: string;
  paymentMode: string;
  paymentDate: string;
  transactionId: string;
  remarks: string;
};

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const createInitialFormData = (): PaymentFormData => ({
  feeStructureId: '',
  amount: '',
  paymentMode: 'Cash',
  paymentDate: getLocalDate(),
  transactionId: '',
  remarks: '',
});

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);

const formatDate = (dateString: string) => {
  if (!dateString) return '—';

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getStudentName = (payment: Payment) => {
  if (!payment.studentId || typeof payment.studentId !== 'object') {
    return 'N/A';
  }

  return `${payment.studentId.firstName || ''} ${
    payment.studentId.lastName || ''
  }`.trim() || 'N/A';
};

const getFeeName = (payment: Payment) => {
  if (
    !payment.feeStructureId ||
    typeof payment.feeStructureId !== 'object'
  ) {
    return 'N/A';
  }

  return payment.feeStructureId.name || 'N/A';
};

const getStudentInitials = (student: Student) => {
  const first = student.firstName?.charAt(0) || '';
  const last = student.lastName?.charAt(0) || '';

  return `${first}${last}`.toUpperCase() || 'ST';
};

const getPaymentModeStyle = (mode: string) => {
  const styles: Record<string, string> = {
    Cash: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    UPI: 'bg-violet-50 text-violet-700 ring-violet-100',
    Card: 'bg-blue-50 text-blue-700 ring-blue-100',
    Online: 'bg-indigo-50 text-indigo-700 ring-indigo-100',
    Cheque: 'bg-amber-50 text-amber-700 ring-amber-100',
    BankTransfer: 'bg-cyan-50 text-cyan-700 ring-cyan-100',
  };

  return styles[mode] || 'bg-slate-100 text-slate-700 ring-slate-200';
};

const getStatusStyle = (status: string) => {
  const normalizedStatus = String(status || '').toLowerCase();

  if (['completed', 'paid', 'success', 'successful'].includes(normalizedStatus)) {
    return 'bg-emerald-50 text-emerald-700';
  }

  if (['pending', 'processing'].includes(normalizedStatus)) {
    return 'bg-amber-50 text-amber-700';
  }

  if (['failed', 'cancelled', 'rejected'].includes(normalizedStatus)) {
    return 'bg-red-50 text-red-700';
  }

  return 'bg-slate-100 text-slate-700';
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (
    error &&
    typeof error === 'object' &&
    'response' in error
  ) {
    const response = (error as {
      response?: { data?: { error?: string; message?: string } };
    }).response;

    return response?.data?.error || response?.data?.message || fallback;
  }

  return fallback;
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [feeStructures, setFeeStructures] = useState<FeeStructure[]>([]);

  const [showForm, setShowForm] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const [historySearch, setHistorySearch] = useState('');

  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState<PaymentFormData>(
    createInitialFormData
  );

  // --------------------------------------------------
  // DATA FETCHING
  // --------------------------------------------------

  const fetchPayments = useCallback(async () => {
    try {
      const data = await PaymentsApi.getAll();
      setPayments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch payments:', err);
      throw err;
    }
  }, []);

  const fetchFeeStructures = useCallback(async () => {
    try {
      const data = await FeeStructuresApi.getAll();
      setFeeStructures(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch fee structures:', err);
      throw err;
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadInitialData = async () => {
      setInitialLoading(true);

      const results = await Promise.allSettled([
        fetchPayments(),
        fetchFeeStructures(),
      ]);

      if (!isMounted) return;

      if (results.every(result => result.status === 'rejected')) {
        setError('Unable to load payment data. Please refresh the page.');
      } else if (results.some(result => result.status === 'rejected')) {
        setError('Some payment information could not be loaded.');
      }

      setInitialLoading(false);
    };

    void loadInitialData();

    return () => {
      isMounted = false;
    };
  }, [fetchPayments, fetchFeeStructures]);

  // --------------------------------------------------
  // STUDENT SEARCH
  // --------------------------------------------------

  const searchStudents = async () => {
    const query = searchQuery.trim();

    if (!query) {
      setError('Please enter a student name or ID.');
      return;
    }

    setLoading(true);
    setError('');
    setSearchResults([]);

    try {
      const response = await StudentsApi.getAll({
        search: query,
        limit: 10,
      });

      const results = response.data || response;
      const safeResults = Array.isArray(results) ? results : [];

      setSearchResults(safeResults);

      if (safeResults.length === 0) {
        setError('No students found. Check the name or student ID.');
      }
    } catch (err) {
      console.error('Failed to search students:', err);
      setError(getErrorMessage(err, 'Failed to search students.'));
    } finally {
      setLoading(false);
    }
  };

  const selectStudent = (student: Student) => {
    setSelectedStudent(student);
    setSearchResults([]);
    setSearchQuery('');
    setError('');
  };

  // --------------------------------------------------
  // FORM HANDLING
  // --------------------------------------------------

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setFormData(previous => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData(createInitialFormData());
    setSelectedStudent(null);
    setSearchResults([]);
    setSearchQuery('');
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    resetForm();
    setError('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!selectedStudent) {
      setError('Please select a student.');
      return;
    }

    if (!formData.feeStructureId || !formData.amount || !formData.paymentDate) {
      setError('Please complete all required payment fields.');
      return;
    }

    const amount = Number(formData.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Please enter a valid payment amount greater than zero.');
      return;
    }

    if (formData.paymentDate > getLocalDate()) {
      setError('Payment date cannot be in the future.');
      return;
    }

    setSaving(true);

    try {
      const paymentData = {
        studentId: selectedStudent._id,
        feeStructureId: formData.feeStructureId,
        amount,
        paymentMode: formData.paymentMode,
        paymentDate: formData.paymentDate,
        transactionId: formData.transactionId.trim(),
        remarks: formData.remarks.trim(),
      };

      const result = await PaymentsApi.create(paymentData);

      setSuccess(
        `Payment collected successfully. Receipt No: ${
          result.receipt?.receiptNumber || 'N/A'
        }`
      );

      resetForm();
      setShowForm(false);

      try {
        await fetchPayments();
      } catch {
        setError(
          'Payment was saved, but the payment history could not be refreshed.'
        );
      }
    } catch (err) {
      console.error('Failed to collect payment:', err);
      setError(getErrorMessage(err, 'Failed to collect payment.'));
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // DERIVED DATA
  // --------------------------------------------------

  const filteredPayments = useMemo(() => {
    const query = historySearch.toLowerCase().trim();

    if (!query) return payments;

    return payments.filter(payment => {
      const studentName = getStudentName(payment).toLowerCase();
      const feeName = getFeeName(payment).toLowerCase();
      const mode = String(payment.paymentMode || '').toLowerCase();
      const status = String(payment.status || '').toLowerCase();

      return (
        studentName.includes(query) ||
        feeName.includes(query) ||
        mode.includes(query) ||
        status.includes(query)
      );
    });
  }, [payments, historySearch]);

  const statistics = useMemo(() => {
    const totalCollection = payments.reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

    const cashCollection = payments
      .filter(payment => payment.paymentMode === 'Cash')
      .reduce((total, payment) => total + Number(payment.amount || 0), 0);

    const digitalCollection = payments
      .filter(payment =>
        ['UPI', 'Online', 'Card', 'BankTransfer'].includes(payment.paymentMode)
      )
      .reduce((total, payment) => total + Number(payment.amount || 0), 0);

    return {
      totalCollection,
      cashCollection,
      digitalCollection,
      transactions: payments.length,
    };
  }, [payments]);

  const stats = [
    {
      label: 'Total Recorded',
      value: formatCurrency(statistics.totalCollection),
      description: 'All payment records',
      icon: '₹',
      iconStyle: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Transactions',
      value: statistics.transactions.toLocaleString('en-IN'),
      description: 'Total payment records',
      icon: '↗',
      iconStyle: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Cash Payments',
      value: formatCurrency(statistics.cashCollection),
      description: 'Collected through cash',
      icon: '₹',
      iconStyle: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Digital Payments',
      value: formatCurrency(statistics.digitalCollection),
      description: 'UPI, card and online',
      icon: '▣',
      iconStyle: 'bg-violet-50 text-violet-700',
    },
  ];

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen space-y-6 bg-slate-50/70 p-3 sm:p-5 lg:p-7">

      {/* PAGE HEADER */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            Finance Management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Fee Payments
          </h1>

          <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">
            Manage student fee collections, monitor transactions and review payment records.
          </p>
        </div>

        <Button
          onClick={() => {
            if (showForm) {
              closeForm();
            } else {
              setShowForm(true);
              setError('');
              setSuccess('');
            }
          }}
          disabled={saving}
        >
          {showForm ? 'Cancel Collection' : '+ Collect Payment'}
        </Button>
      </section>

      {/* ALERTS */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span className="font-bold">!</span>
          <p className="min-w-0">{error}</p>
          <button
            type="button"
            onClick={() => setError('')}
            className="ml-auto shrink-0 font-semibold"
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <span className="font-bold">✓</span>
          <p className="min-w-0">{success}</p>
          <button
            type="button"
            onClick={() => setSuccess('')}
            className="ml-auto shrink-0 font-semibold"
            aria-label="Dismiss success message"
          >
            ✕
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <section className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
        {stats.map(stat => (
          <Card
            key={stat.label}
            className="border border-slate-200 bg-white shadow-sm"
          >
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500 sm:text-sm">
                    {stat.label}
                  </p>

                  <p className="mt-2 break-words text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    {stat.value}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {stat.description}
                  </p>
                </div>

                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${stat.iconStyle}`}
                >
                  {stat.icon}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* COLLECTION FORM */}
      {showForm && (
        <Card className="overflow-hidden border border-blue-100 bg-white shadow-sm">
          <CardHeader className="border-b border-slate-100 bg-blue-50/50 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  New Transaction
                </div>

                <CardTitle className="mt-1 text-lg">
                  Collect Student Payment
                </CardTitle>

                <p className="mt-1 text-sm text-slate-500">
                  Select the student and enter the payment information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
                aria-label="Close payment form"
              >
                ✕
              </button>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 p-4 sm:p-6">

            {/* STUDENT SELECTION */}
            <section>
              <div className="mb-3">
                <h3 className="text-sm font-bold text-slate-900">
                  01. Student Information
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Search using the student name or admission ID.
                </p>
              </div>

              {!selectedStudent ? (
                <div>
                  <form
                    onSubmit={event => {
                      event.preventDefault();
                      void searchStudents();
                    }}
                    className="flex flex-col gap-2 sm:flex-row"
                  >
                    <div className="min-w-0 flex-1">
                      <Input
                        value={searchQuery}
                        onChange={event => setSearchQuery(event.target.value)}
                        placeholder="Enter student name or ID..."
                      />
                    </div>

                    <Button type="submit" disabled={loading}>
                      {loading ? 'Searching...' : 'Search Student'}
                    </Button>
                  </form>

                  {searchResults.length > 0 && (
                    <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
                      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Search Results
                        </p>
                        <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
                          {searchResults.length}
                        </span>
                      </div>

                      <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                        {searchResults.map(student => (
                          <button
                            type="button"
                            key={student._id}
                            onClick={() => selectStudent(student)}
                            className="flex w-full items-center justify-between gap-3 p-3 text-left transition hover:bg-blue-50 sm:p-4"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-blue-700">
                                {getStudentInitials(student)}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-slate-900">
                                  {student.firstName} {student.lastName}
                                </p>

                                <p className="mt-1 truncate text-xs text-slate-500">
                                  ID: {student.studentId || 'N/A'}
                                  {' · '}
                                  Class:{' '}
                                  {student.classId &&
                                  typeof student.classId === 'object'
                                    ? student.classId.name
                                    : 'N/A'}
                                </p>
                              </div>
                            </div>

                            <span className="shrink-0 text-xs font-bold text-blue-700">
                              Select →
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-base font-bold text-white">
                        {getStudentInitials(selectedStudent)}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-900">
                          {selectedStudent.firstName} {selectedStudent.lastName}
                        </p>

                        <p className="mt-1 text-xs text-slate-600">
                          Student ID: {selectedStudent.studentId || 'N/A'}
                        </p>

                        <p className="text-xs text-slate-600">
                          Class:{' '}
                          {selectedStudent.classId &&
                          typeof selectedStudent.classId === 'object'
                            ? selectedStudent.classId.name
                            : 'N/A'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedStudent(null);
                        setError('');
                      }}
                      className="w-full rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100 sm:w-auto"
                    >
                      Change Student
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* PAYMENT DETAILS */}
            {selectedStudent && (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="border-t border-slate-100 pt-5">
                  <h3 className="text-sm font-bold text-slate-900">
                    02. Payment Details
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Enter the fee amount and transaction details.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                  {/* FEE STRUCTURE */}
                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Fee Type <span className="text-red-500">*</span>
                    </label>

                    <Select
                      name="feeStructureId"
                      value={formData.feeStructureId}
                      onChange={event => {
                        const feeStructure = feeStructures.find(
                          fee => fee._id === event.target.value
                        );

                        setFormData(previous => ({
                          ...previous,
                          feeStructureId: event.target.value,
                          amount: feeStructure
                            ? String(feeStructure.totalAmount)
                            : previous.amount,
                        }));
                      }}
                      options={[
                        { value: '', label: 'Select Fee Type' },
                        ...feeStructures.map(fee => ({
                          value: fee._id,
                          label: `${fee.name} - ${formatCurrency(
                            fee.totalAmount
                          )}`,
                        })),
                      ]}
                      required
                    />
                  </div>

                  {/* AMOUNT */}
                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Payment Amount <span className="text-red-500">*</span>
                    </label>

                    <Input
                      type="number"
                      name="amount"
                      value={formData.amount}
                      onChange={handleChange}
                      placeholder="Enter amount"
                      min="0.01"
                      step="0.01"
                      required
                    />
                  </div>

                  {/* PAYMENT MODE */}
                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Payment Mode <span className="text-red-500">*</span>
                    </label>

                    <Select
                      name="paymentMode"
                      value={formData.paymentMode}
                      onChange={handleChange}
                      options={[
                        { value: 'Cash', label: 'Cash' },
                        { value: 'Card', label: 'Card' },
                        { value: 'UPI', label: 'UPI' },
                        { value: 'Cheque', label: 'Cheque' },
                        { value: 'Online', label: 'Online' },
                        { value: 'BankTransfer', label: 'Bank Transfer' },
                      ]}
                      required
                    />
                  </div>

                  {/* PAYMENT DATE */}
                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Payment Date <span className="text-red-500">*</span>
                    </label>

                    <Input
                      type="date"
                      name="paymentDate"
                      value={formData.paymentDate}
                      onChange={handleChange}
                      max={getLocalDate()}
                      required
                    />
                  </div>

                  {/* TRANSACTION ID */}
                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Transaction / Cheque ID
                    </label>

                    <Input
                      name="transactionId"
                      value={formData.transactionId}
                      onChange={handleChange}
                      placeholder="Enter transaction ID"
                    />
                  </div>

                  {/* REMARKS */}
                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Remarks
                    </label>

                    <Input
                      name="remarks"
                      value={formData.remarks}
                      onChange={handleChange}
                      placeholder="Additional notes"
                    />
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={closeForm}
                    disabled={saving}
                  >
                    Cancel
                  </Button>

                  <Button type="submit" disabled={saving}>
                    {saving ? 'Processing Payment...' : 'Collect Payment'}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      {/* PAYMENT HISTORY */}
      <Card className="overflow-hidden border border-slate-200 bg-white shadow-sm">
        <CardHeader className="gap-4 border-b border-slate-100 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="text-lg">Payment History</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                View and search collected payment records.
              </p>
            </div>

            <span className="w-fit rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
              {payments.length} Total Records
            </span>
          </div>

          <div className="relative">
            <Input
              value={historySearch}
              onChange={event => setHistorySearch(event.target.value)}
              placeholder="Search by student, fee type, mode or status..."
            />

            {historySearch && (
              <button
                type="button"
                onClick={() => setHistorySearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 hover:text-slate-700"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <p className="text-xs text-slate-500">
            Showing {filteredPayments.length} of {payments.length} records
          </p>
        </CardHeader>

        <CardContent className="p-0">

          {/* INITIAL LOADING */}
          {initialLoading ? (
            <div className="flex flex-col items-center justify-center px-4 py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading payment records...
              </p>
            </div>
          ) : filteredPayments.length === 0 ? (
            /* EMPTY STATE */
            <div className="px-4 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-600">
                ₹
              </div>

              <h3 className="mt-4 font-bold text-slate-900">
                {payments.length === 0
                  ? 'No Payments Collected Yet'
                  : 'No Matching Payments'}
              </h3>

              <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
                {payments.length === 0
                  ? 'Payment transactions will appear here after you collect a student payment.'
                  : 'No records match your search. Try another student name, fee type or payment mode.'}
              </p>

              {payments.length === 0 && (
                <div className="mt-5">
                  <Button
                    onClick={() => {
                      setShowForm(true);
                      setError('');
                    }}
                  >
                    + Collect First Payment
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[850px] text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      {[
                        'Payment Date',
                        'Student',
                        'Fee Type',
                        'Amount',
                        'Payment Mode',
                        'Status',
                      ].map((heading, index) => (
                        <th
                          key={heading}
                          className={`whitespace-nowrap px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 ${
                            index === 3 ? 'text-right' : ''
                          }`}
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredPayments.map(payment => (
                      <tr
                        key={payment._id}
                        className="transition-colors hover:bg-blue-50/40"
                      >
                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                          {formatDate(payment.paymentDate)}
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">
                            {getStudentName(payment)}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {getFeeName(payment)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-right text-sm font-bold text-slate-900">
                          {formatCurrency(Number(payment.amount || 0))}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${getPaymentModeStyle(
                              payment.paymentMode
                            )}`}
                          >
                            {payment.paymentMode}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                              payment.status
                            )}`}
                          >
                            {payment.status || 'Unknown'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBILE TRANSACTION CARDS */}
              <div className="space-y-3 p-3 md:hidden">
                {filteredPayments.map(payment => (
                  <article
                    key={payment._id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {getStudentName(payment)}
                        </p>

                        <p className="mt-1 truncate text-xs text-slate-500">
                          {getFeeName(payment)}
                        </p>
                      </div>

                      <p className="shrink-0 text-base font-bold text-slate-900">
                        {formatCurrency(Number(payment.amount || 0))}
                      </p>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3">
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">
                          Payment Date
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {formatDate(payment.paymentDate)}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">
                          Payment Mode
                        </p>
                        <span
                          className={`mt-1 inline-flex max-w-full truncate rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getPaymentModeStyle(
                            payment.paymentMode
                          )}`}
                        >
                          {payment.paymentMode}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          payment.status
                        )}`}
                      >
                        {payment.status || 'Unknown'}
                      </span>

                      <span className="text-xs text-slate-400">
                        Payment Record
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
