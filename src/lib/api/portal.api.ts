import { ApiClient } from './client';

export interface PortalStudent {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  class: { _id: string; name: string };
  section: { _id: string; name: string };
  rollNumber?: string;
  academicYear: { _id: string; name: string; startDate: string; endDate: string };
  phone: string;
  email?: string;
  status: string;
}

export interface PortalGuardian {
  name: string;
  email: string;
  phone: string;
  relationship: string;
}

export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  percentage: number;
}

export interface DashboardData {
  student: PortalStudent;
  guardian: PortalGuardian | null;
  attendanceSummary: AttendanceSummary;
  latestHomework: any[];
  latestNotices: any[];
}

export interface AttendanceRecord {
  _id: string;
  date: string;
  status: 'Present' | 'Absent' | 'Late' | 'HalfDay' | 'Leave';
  remarks?: string;
  sectionId: { _id: string; name: string };
}

export interface AttendanceData {
  attendance: AttendanceRecord[];
  summary: AttendanceSummary & {
    halfDay: number;
    leave: number;
  };
}

export interface MarksRecord {
  _id: string;
  examId: { _id: string; name: string; startDate?: string };
  subjectId: { _id: string; name: string; code: string; maxMarks: number };
  theoryMarks?: number;
  practicalMarks?: number;
  totalMarks: number;
  grade?: string;
  result?: 'Pass' | 'Fail' | 'Absent';
  remarks?: string;
}

export interface HomeworkRecord {
  _id: string;
  title: string;
  description: string;
  subjectId: { _id: string; name: string; code: string };
  createdBy: { _id: string; firstName: string; lastName: string } | null;
  assignedDate: string;
  dueDate: string;
  attachments?: string[];
}

export interface NoticeRecord {
  _id: string;
  title: string;
  content: string;
  category?: string;
  targetAudience: string;
  isActive: boolean;
  publishDate: string;
  createdBy: { _id: string; firstName: string; lastName: string } | null;
  attachments?: string[];
}

export interface PortalTimetableSlot {
  _id: string;
  day: number;
  period: number;
  subject: string;
  teacherId: { _id: string; firstName: string; lastName: string };
}

export interface PortalTimetableData {
  className: string;
  sectionName: string;
  slots: PortalTimetableSlot[];
}

export interface ProfileData {
  student: PortalStudent;
  guardians: Array<{
    id: string;
    name: string;
    relationship: string;
    phone: string;
    email: string;
    occupation?: string;
    isPrimary: boolean;
  }>;
}

export const PortalApi = {
  async getDashboard() {
    return ApiClient.get<DashboardData>('/portal/dashboard');
  },

  async getProfile() {
    return ApiClient.get<ProfileData>('/portal/profile');
  },

  async getAttendance(month?: number, year?: number) {
    let endpoint = '/portal/attendance';
    if (month && year) {
      endpoint += `?month=${month}&year=${year}`;
    }
    return ApiClient.get<AttendanceData>(endpoint);
  },

  async getMarks() {
    return ApiClient.get<MarksRecord[]>('/portal/marks');
  },

  async getHomework() {
    return ApiClient.get<HomeworkRecord[]>('/portal/homework');
  },

  async getNotices() {
    return ApiClient.get<NoticeRecord[]>('/portal/notices');
  },

  async getTimetable() {
    return ApiClient.get<PortalTimetableData>('/portal/timetable');
  },
};
