import { ApiClient } from './client';

export interface Homework {
  _id: string;
  title: string;
  description: string;
  classId: any;
  sectionId: any;
  subjectId: any;
  assignedDate: string;
  dueDate: string;
  attachments?: string[];
  createdBy: any;
  createdAt: string;
}

export interface CreateHomeworkDto {
  title: string;
  description: string;
  classId: string;
  sectionId: string;
  subjectId: string;
  assignedDate: string;
  dueDate: string;
  attachments?: string[];
}

export const HomeworkApi = {
  async create(data: CreateHomeworkDto) {
    return ApiClient.post<Homework>('/homework', data);
  },

  async getAll(filters?: {
    classId?: string;
    sectionId?: string;
    subjectId?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const params = new URLSearchParams();
    if (filters?.classId) params.append('classId', filters.classId);
    if (filters?.sectionId) params.append('sectionId', filters.sectionId);
    if (filters?.subjectId) params.append('subjectId', filters.subjectId);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    return ApiClient.get<Homework[]>(`/homework?${params.toString()}`);
  },

  async getById(id: string) {
    return ApiClient.get<Homework>(`/homework/${id}`);
  },

  async update(id: string, data: Partial<CreateHomeworkDto>) {
    return ApiClient.patch<Homework>(`/homework/${id}`, data);
  },

  async delete(id: string) {
    await ApiClient.delete(`/homework/${id}`);
  },

  async getByStudent(studentId: string) {
    return ApiClient.get<Homework[]>(`/homework/student/${studentId}`);
  },
};
