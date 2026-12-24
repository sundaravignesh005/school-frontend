import { ApiClient } from './client';

export interface Exam {
  _id: string;
  name: string;
  code: string;
  examType: 'Term' | 'UnitTest' | 'Quarterly' | 'HalfYearly' | 'Annual' | 'Model';
  academicYearId: any;
  classIds: string[];
  startDate: string;
  endDate: string;
  isActive?: boolean;
  createdAt: string;
}

export interface CreateExamDto {
  name: string;
  code: string;
  examType: 'Term' | 'UnitTest' | 'Quarterly' | 'HalfYearly' | 'Annual' | 'Model';
  academicYearId: string;
  classIds: string[];
  startDate: string;
  endDate: string;
  isActive?: boolean;
}

export const ExamsApi = {
  async create(data: CreateExamDto) {
    return ApiClient.post<Exam>('/exams', data);
  },

  async getAll(filters?: {
    academicYearId?: string;
    classId?: string;
    type?: string;
  }) {
    const params = new URLSearchParams();
    if (filters?.academicYearId) params.append('academicYearId', filters.academicYearId);
    if (filters?.classId) params.append('classId', filters.classId);
    if (filters?.type) params.append('type', filters.type);

    return ApiClient.get<Exam[]>(`/exams?${params.toString()}`);
  },

  async getById(id: string) {
    return ApiClient.get<Exam>(`/exams/${id}`);
  },

  async update(id: string, data: Partial<CreateExamDto>) {
    return ApiClient.patch<Exam>(`/exams/${id}`, data);
  },

  async delete(id: string) {
    await ApiClient.delete(`/exams/${id}`);
  },
};
