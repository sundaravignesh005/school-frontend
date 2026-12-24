import { ApiClient } from './client';

export interface Subject {
  _id: string;
  name: string;
  code: string;
  classId: any;
  type: 'Theory' | 'Practical' | 'Both';
  maxMarks: number;
  passingMarks: number;
  isOptional?: boolean;
  createdAt: string;
}

export interface CreateSubjectDto {
  name: string;
  code: string;
  classId: string;
  type: 'Theory' | 'Practical' | 'Both';
  maxMarks: number;
  passingMarks: number;
  isOptional?: boolean;
}

export const SubjectsApi = {
  async getAll(classId?: string) {
    const url = classId ? `/subjects?classId=${classId}` : '/subjects';
    return ApiClient.get<Subject[]>(url);
  },

  async getById(id: string) {
    return ApiClient.get<Subject>(`/subjects/${id}`);
  },

  async create(data: CreateSubjectDto) {
    return ApiClient.post<Subject>('/subjects', data);
  },

  async update(id: string, data: Partial<CreateSubjectDto>) {
    return ApiClient.patch<Subject>(`/subjects/${id}`, data);
  },

  async delete(id: string) {
    await ApiClient.delete(`/subjects/${id}`);
  },
};
