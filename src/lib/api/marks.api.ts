import { ApiClient } from './client';

export interface Marks {
  _id: string;
  studentId: any;
  examId: any;
  subjectId: any;
  theoryMarks: number;
  practicalMarks: number;
  totalMarks: number;
  grade?: string;
  result?: 'Pass' | 'Fail';
  remarks?: string;
  isFinalized: boolean;
  enteredBy: any;
  finalizedBy?: any;
  finalizedAt?: string;
  createdAt: string;
}

export interface CreateMarkDto {
  studentId: string;
  examId: string;
  subjectId: string;
  theoryMarks: number;
  practicalMarks: number;
  totalMarks: number;
  grade?: string;
  result?: 'Pass' | 'Fail';
  remarks?: string;
}

export const MarksApi = {
  async create(data: CreateMarkDto) {
    return ApiClient.post<{ message: string; marks: Marks }>('/marks', data);
  },

  async getAll(filters?: {
    examId?: string;
    studentId?: string;
    subjectId?: string;
    isFinalized?: boolean;
  }) {
    const params = new URLSearchParams();
    if (filters?.examId) params.append('examId', filters.examId);
    if (filters?.studentId) params.append('studentId', filters.studentId);
    if (filters?.subjectId) params.append('subjectId', filters.subjectId);
    if (filters?.isFinalized !== undefined) {
      params.append('isFinalized', filters.isFinalized.toString());
    }

    return ApiClient.get<Marks[]>(`/marks?${params.toString()}`);
  },

  async getById(id: string) {
    return ApiClient.get<Marks>(`/marks/${id}`);
  },

  async update(id: string, data: Partial<CreateMarkDto>) {
    return ApiClient.put<{ message: string; marks: Marks }>(`/marks/${id}`, data);
  },

  async delete(id: string) {
    await ApiClient.delete(`/marks/${id}`);
  },

  async finalize(id: string) {
    return ApiClient.post<{ message: string; marks: Marks }>(`/marks/${id}/finalize`, {});
  },

  async getByStudent(studentId: string) {
    return ApiClient.get<Marks[]>(`/marks/student/${studentId}`);
  },
};
