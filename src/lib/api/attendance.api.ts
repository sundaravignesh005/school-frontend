import { ApiClient } from './client';

export interface AttendanceRecord {
  studentId: string;
  status: 'Present' | 'Absent' | 'Late' | 'HalfDay' | 'Leave';
  remarks?: string;
}

export interface Attendance {
  _id: string;
  date: string;
  sectionId: any;
  studentId: any;
  status: string;
  markedBy: any;
  createdAt: string;
}

export interface CreateAttendanceDto {
  date: string;
  sectionId: string;
  students: Array<{
    studentId: string;
    status: string;
    remarks?: string;
  }>;
}

export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  halfDay: number;
  leave: number;
  attendancePercentage: number;
}

export const AttendanceApi = {
  async mark(data: CreateAttendanceDto) {
    return ApiClient.post<{ message: string; count: number; attendance: any[] }>('/attendance', data);
  },

  async update(id: string, data: { status?: string; remarks?: string }) {
    return ApiClient.patch<{ message: string; attendance: Attendance }>(`/attendance/${id}`, data);
  },

  async getBySection(sectionId: string, date: string) {
    return ApiClient.get<Attendance[]>(`/attendance/section/${sectionId}?date=${date}`);
  },

  async getByStudent(studentId: string, filters?: {
    startDate?: string;
    endDate?: string;
  }) {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    return ApiClient.get<Attendance[]>(`/attendance/student/${studentId}?${params.toString()}`);
  },

  async getSummary(studentId: string, filters?: {
    startDate?: string;
    endDate?: string;
  }) {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    return ApiClient.get<AttendanceSummary>(
      `/attendance/student/${studentId}/summary?${params.toString()}`
    );
  },

  async delete(id: string) {
    await ApiClient.delete(`/attendance/${id}`);
  },
};
