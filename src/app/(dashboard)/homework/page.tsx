
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

import { HomeworkApi, Homework } from '@/lib/api/homework.api';
import { ClassesApi, Class, Section } from '@/lib/api/classes.api';
import { SubjectsApi, Subject } from '@/lib/api/subjects.api';

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/Card';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

type HomeworkFormData = {
  title: string;
  description: string;
  classId: string;
  sectionId: string;
  subjectId: string;
  assignedDate: string;
  dueDate: string;
  attachments: string[];
};

const getLocalDate = () => {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const createInitialFormData = (): HomeworkFormData => ({
  title: '',
  description: '',
  classId: '',
  sectionId: '',
  subjectId: '',
  assignedDate: getLocalDate(),
  dueDate: '',
  attachments: [],
});

const formatDate = (dateString: string) => {
  if (!dateString) return '—';

  // Parse date-only values as local dates to avoid timezone shifts.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateString)
    ? new Date(`${dateString}T00:00:00`)
    : new Date(dateString);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getDaysRemaining = (dueDate: string) => {
  if (!dueDate) {
    return {
      text: 'No due date',
      style: 'bg-slate-100 text-slate-600',
    };
  }

  const today = new Date(`${getLocalDate()}T00:00:00`);
  const due = new Date(`${dueDate.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(due.getTime())) {
    return {
      text: 'Invalid date',
      style: 'bg-slate-100 text-slate-600',
    };
  }

  const diffDays = Math.round(
    (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays < 0) {
    return {
      text: 'Overdue',
      style: 'bg-red-50 text-red-700',
    };
  }

  if (diffDays === 0) {
    return {
      text: 'Due Today',
      style: 'bg-orange-50 text-orange-700',
    };
  }

  if (diffDays === 1) {
    return {
      text: 'Due Tomorrow',
      style: 'bg-amber-50 text-amber-700',
    };
  }

  return {
    text: `${diffDays} days left`,
    style: 'bg-emerald-50 text-emerald-700',
  };
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (error && typeof error === 'object' && 'response' in error) {
    const response = (
      error as {
        response?: {
          data?: {
            error?: string;
            message?: string;
          };
        };
      }
    ).response;

    return (
      response?.data?.error ||
      response?.data?.message ||
      fallback
    );
  }

  return fallback;
};

export default function HomeworkPage() {
  const [homework, setHomework] = useState<Homework[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sectionsLoading, setSectionsLoading] = useState(false);
  const [subjectsLoading, setSubjectsLoading] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState<HomeworkFormData>(
    createInitialFormData
  );

  // --------------------------------------------------
  // FETCH HOMEWORK
  // --------------------------------------------------

  const fetchHomework = useCallback(async () => {
    const data = await HomeworkApi.getAll();

    setHomework(Array.isArray(data) ? data : []);
  }, []);

  // --------------------------------------------------
  // INITIAL DATA
  // --------------------------------------------------

  useEffect(() => {
    let active = true;

    const loadInitialData = async () => {
      setLoading(true);

      const results = await Promise.allSettled([
        ClassesApi.getAllClasses(),
        fetchHomework(),
      ]);

      if (!active) return;

      const classResult = results[0];

      if (classResult.status === 'fulfilled') {
        setClasses(
          Array.isArray(classResult.value) ? classResult.value : []
        );
      } else {
        setError('Unable to load classes. Please refresh the page.');
        console.error('Failed to fetch classes:', classResult.reason);
      }

      if (results[1].status === 'rejected') {
        setError('Unable to load homework assignments.');
        console.error('Failed to fetch homework:', results[1].reason);
      }

      setLoading(false);
    };

    void loadInitialData();

    return () => {
      active = false;
    };
  }, [fetchHomework]);

  // --------------------------------------------------
  // CLASS-DEPENDENT DATA
  // --------------------------------------------------

  useEffect(() => {
    if (!formData.classId) {
      setSections([]);
      setSubjects([]);
      return;
    }

    let active = true;

    const loadClassData = async () => {
      setSectionsLoading(true);
      setSubjectsLoading(true);

      const results = await Promise.allSettled([
        ClassesApi.getAllSections(formData.classId),
        SubjectsApi.getAll(formData.classId),
      ]);

      if (!active) return;

      if (results[0].status === 'fulfilled') {
        setSections(
          Array.isArray(results[0].value) ? results[0].value : []
        );
      } else {
        setSections([]);
        setError('Unable to load sections for the selected class.');
        console.error('Failed to fetch sections:', results[0].reason);
      }

      if (results[1].status === 'fulfilled') {
        setSubjects(
          Array.isArray(results[1].value) ? results[1].value : []
        );
      } else {
        setSubjects([]);
        setError('Unable to load subjects for the selected class.');
        console.error('Failed to fetch subjects:', results[1].reason);
      }

      setSectionsLoading(false);
      setSubjectsLoading(false);
    };

    void loadClassData();

    return () => {
      active = false;
    };
  }, [formData.classId]);

  // --------------------------------------------------
  // FORM HANDLING
  // --------------------------------------------------

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData(previous => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleClassChange = (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    const classId = event.target.value;

    setFormData(previous => ({
      ...previous,
      classId,
      sectionId: '',
      subjectId: '',
    }));

    setSections([]);
    setSubjects([]);
    setError('');
  };

  const resetForm = () => {
    setFormData(createInitialFormData());
    setSections([]);
    setSubjects([]);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    resetForm();
    setError('');
  };

  // --------------------------------------------------
  // SUBMIT HOMEWORK
  // --------------------------------------------------

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (saving) return;

    const title = formData.title.trim();
    const description = formData.description.trim();

    if (
      !title ||
      !description ||
      !formData.classId ||
      !formData.sectionId ||
      !formData.subjectId ||
      !formData.dueDate
    ) {
      setError('Please complete all required fields.');
      return;
    }

    if (formData.dueDate < formData.assignedDate) {
      setError('Due date cannot be earlier than the assigned date.');
      return;
    }

    if (sectionsLoading || subjectsLoading) {
      setError('Please wait until class information has finished loading.');
      return;
    }

    const sectionExists = sections.some(
      section => section._id === formData.sectionId
    );

    const subjectExists = subjects.some(
      subject => subject._id === formData.subjectId
    );

    if (!sectionExists || !subjectExists) {
      setError('Please select a valid section and subject.');
      return;
    }

    setSaving(true);

    try {
      await HomeworkApi.create({
        title,
        description,
        classId: formData.classId,
        sectionId: formData.sectionId,
        subjectId: formData.subjectId,
        assignedDate: formData.assignedDate,
        dueDate: formData.dueDate,
        attachments: formData.attachments,
      });

      
      setSuccess('Homework assigned successfully!');

      setShowForm(false);
      resetForm();

      try {
        await fetchHomework();
      } catch (refreshError) {
        console.error('Homework saved, but refresh failed:', refreshError);
        setError(
          'Homework was assigned, but the list could not be refreshed.'
        );
      }
    } catch (err) {
      console.error('Failed to assign homework:', err);
      setError(
        getErrorMessage(err, 'Failed to assign homework. Please try again.')
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // FILTERED HOMEWORK
  // --------------------------------------------------

  const filteredHomework = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return homework;

    return homework.filter(item => {
      const title = String(item.title || '').toLowerCase();
      const description = String(item.description || '').toLowerCase();

      const subject =
        item.subjectId && typeof item.subjectId === 'object'
          ? String(item.subjectId.name || '').toLowerCase()
          : '';

      const section =
        item.sectionId && typeof item.sectionId === 'object'
          ? String(item.sectionId.name || '').toLowerCase()
          : '';

      return (
        title.includes(query) ||
        description.includes(query) ||
        subject.includes(query) ||
        section.includes(query)
      );
    });
  }, [homework, searchQuery]);

  const dueTodayCount = homework.filter(item => {
    return item.dueDate?.slice(0, 10) === getLocalDate();
  }).length;

  const overdueCount = homework.filter(item => {
    return getDaysRemaining(item.dueDate).text === 'Overdue';
  }).length;

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen space-y-6 bg-slate-50/70 p-3 sm:p-5 lg:p-7">

      {/* HEADER */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            Academic Management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Homework Management
          </h1>

          <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">
            Create assignments, manage class-wise homework and track upcoming deadlines.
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
          {showForm ? 'Cancel' : '+ Assign Homework'}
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
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <span className="font-bold">✓</span>
          <p className="min-w-0">{success}</p>

          <button
            type="button"
            onClick={() => setSuccess('')}
            className="ml-auto shrink-0 font-semibold"
            aria-label="Dismiss success"
          >
            ✕
          </button>
        </div>
      )}

      {/* SUMMARY */}
      <section className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-3">
        <Card className="border border-slate-200 bg-white shadow-sm">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Assignments
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {homework.length}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  All homework records
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-700">
                ▤
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 bg-white shadow-sm">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Due Today
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {dueTodayCount}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Assignments due today
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-700">
                ◷
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 bg-white shadow-sm">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Overdue
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {overdueCount}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Past due date
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-xl text-red-700">
                !
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* ASSIGN HOMEWORK FORM */}
      {showForm && (
        <Card className="overflow-hidden border border-blue-100 bg-white shadow-sm">
          <CardHeader className="border-b border-slate-100 bg-blue-50/50 p-4 sm:p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                New Assignment
              </p>

              <CardTitle className="mt-1 text-lg">
                Assign Homework
              </CardTitle>

              <p className="mt-1 text-sm text-slate-500">
                Enter the assignment details and select the target class.
              </p>
            </div>
          </CardHeader>

          <CardContent className="p-4 sm:p-6">
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* ASSIGNMENT INFORMATION */}
              <section className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    01. Assignment Information
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Provide a title and clear instructions for students.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Homework Title <span className="text-red-500">*</span>
                    </label>

                    <Input
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="Example: Chapter 5 - Exercise Questions"
                      required
                      maxLength={150}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Description <span className="text-red-500">*</span>
                    </label>

                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Write detailed homework instructions for students..."
                      rows={5}
                      required
                      maxLength={5000}
                      className="block w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />

                    <p className="mt-1 text-right text-xs text-slate-400">
                      {formData.description.length}/5000
                    </p>
                  </div>
                </div>
              </section>

              <div className="border-t border-slate-100" />

              {/* CLASS AND SUBJECT */}
              <section className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    02. Class & Subject
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Choose the class, section and subject for this assignment.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Class <span className="text-red-500">*</span>
                    </label>

                    <Select
                      name="classId"
                      value={formData.classId}
                      onChange={handleClassChange}
                      options={[
                        { value: '', label: 'Select Class' },
                        ...classes.map(item => ({
                          value: item._id,
                          label: item.name,
                        })),
                      ]}
                      required
                    />
                  </div>

                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Section <span className="text-red-500">*</span>
                    </label>

                    <Select
                      name="sectionId"
                      value={formData.sectionId}
                      onChange={handleChange}
                      disabled={
                        !formData.classId ||
                        sectionsLoading ||
                        sections.length === 0
                      }
                      options={[
                        {
                          value: '',
                          label: sectionsLoading
                            ? 'Loading sections...'
                            : 'Select Section',
                        },
                        ...sections.map(section => ({
                          value: section._id,
                          label: section.name,
                        })),
                      ]}
                      required
                    />

                    {formData.classId &&
                      !sectionsLoading &&
                      sections.length === 0 && (
                        <p className="mt-1 text-xs text-amber-600">
                          No sections available for this class.
                        </p>
                      )}
                  </div>

                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Subject <span className="text-red-500">*</span>
                    </label>

                    <Select
                      name="subjectId"
                      value={formData.subjectId}
                      onChange={handleChange}
                      disabled={
                        !formData.classId ||
                        subjectsLoading ||
                        subjects.length === 0
                      }
                      options={[
                        {
                          value: '',
                          label: subjectsLoading
                            ? 'Loading subjects...'
                            : 'Select Subject',
                        },
                        ...subjects.map(subject => ({
                          value: subject._id,
                          label: subject.name,
                        })),
                      ]}
                      required
                    />

                    {formData.classId &&
                      !subjectsLoading &&
                      subjects.length === 0 && (
                        <p className="mt-1 text-xs text-amber-600">
                          No subjects available for this class.
                        </p>
                      )}
                  </div>
                </div>
              </section>

              <div className="border-t border-slate-100" />

              {/* SCHEDULE */}
              <section className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    03. Assignment Schedule
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Set when the homework is assigned and when it must be completed.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Assigned Date
                    </label>

                    <Input
                      type="date"
                      name="assignedDate"
                      value={formData.assignedDate}
                      onChange={handleChange}
                      max={getLocalDate()}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Due Date <span className="text-red-500">*</span>
                    </label>

                    <Input
                      type="date"
                      name="dueDate"
                      value={formData.dueDate}
                      onChange={handleChange}
                      min={formData.assignedDate}
                      required
                    />
                  </div>
                </div>
              </section>

              {/* FORM ACTIONS */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  disabled={saving || sectionsLoading || subjectsLoading}
                >
                  {saving ? 'Assigning Homework...' : 'Assign Homework'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* HOMEWORK LIST */}
      <Card className="overflow-hidden border border-slate-200 bg-white shadow-sm">
        <CardHeader className="gap-4 border-b border-slate-100 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="text-lg">
                All Homework Assignments
              </CardTitle>

              <p className="mt-1 text-sm text-slate-500">
                Manage and monitor assignments across classes.
              </p>
            </div>

            <span className="w-fit rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
              {homework.length} Assignments
            </span>
          </div>

          <Input
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            placeholder="Search homework, subject or section..."
          />

          <p className="text-xs text-slate-500">
            Showing {filteredHomework.length} of {homework.length} assignments
          </p>
        </CardHeader>

        <CardContent className="p-0">

          {/* LOADING */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading homework assignments...
              </p>
            </div>
          ) : filteredHomework.length === 0 ? (
            /* EMPTY STATE */
            <div className="px-4 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-700">
                ▤
              </div>

              <h3 className="mt-4 font-bold text-slate-900">
                {homework.length === 0
                  ? 'No Homework Assigned Yet'
                  : 'No Matching Assignments'}
              </h3>

              <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
                {homework.length === 0
                  ? 'Create your first homework assignment to get started.'
                  : 'Try searching with another title, subject or section.'}
              </p>

              {homework.length === 0 && (
                <div className="mt-5">
                  <Button
                    onClick={() => {
                      setShowForm(true);
                      setError('');
                    }}
                  >
                    + Assign First Homework
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredHomework.map(item => {
                const dueStatus = getDaysRemaining(item.dueDate);

                const section =
                  item.sectionId && typeof item.sectionId === 'object'
                    ? item.sectionId
                    : null;

                const subject =
                  item.subjectId && typeof item.subjectId === 'object'
                    ? item.subjectId
                    : null;

                const className =
                  section?.classId &&
                  typeof section.classId === 'object'
                    ? section.classId.name
                    : 'N/A';

                return (
                  <article
                    key={item._id}
                    className="p-4 transition-colors hover:bg-slate-50/70 sm:p-5"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">

                      {/* ASSIGNMENT DETAILS */}
                      <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg font-bold text-blue-700 sm:h-12 sm:w-12">
                          HW
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="break-words text-base font-bold text-slate-900 sm:text-lg">
                            {item.title}
                          </h3>

                          <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                            {item.description}
                          </p>

                          {/* METADATA */}
                          <div className="mt-4 flex flex-wrap gap-2">
                            <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                              {className} - {section?.name || 'N/A'}
                            </span>

                            <span className="rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                              {subject?.name || 'N/A'}
                            </span>
                          </div>

                          {/* DATES */}
                          <div className="mt-4 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:gap-6">
                            <div>
                              <p className="text-xs text-slate-400">
                                Assigned Date
                              </p>
                              <p className="mt-1 text-sm font-semibold text-slate-700">
                                {formatDate(item.assignedDate)}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-slate-400">
                                Due Date
                              </p>
                              <p className="mt-1 text-sm font-semibold text-slate-700">
                                {formatDate(item.dueDate)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* DEADLINE STATUS */}
                      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 pt-3 lg:flex-col lg:items-end lg:border-0 lg:pt-0">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${dueStatus.style}`}
                        >
                          {dueStatus.text}
                        </span>

                        <span className="text-xs text-slate-400">
                          Homework Assignment
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
