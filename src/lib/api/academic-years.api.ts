import { ApiClient } from './client';

export interface AcademicYear {
  _id: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  createdAt: string;
}

export interface CreateAcademicYearDto {
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export const AcademicYearsApi = {
  async getAll() {
    return ApiClient.get<AcademicYear[]>('/academic-years');
  },

  async getCurrent() {
    return ApiClient.get<AcademicYear>('/academic-years/current');
  },

  async getById(id: string) {
    return ApiClient.get<AcademicYear>(`/academic-years/${id}`);
  },

  async create(data: CreateAcademicYearDto) {
    return ApiClient.post<{ message: string; academicYear: AcademicYear }>('/academic-years', data);
  },

  async update(id: string, data: Partial<CreateAcademicYearDto>) {
    return ApiClient.put<{ message: string; academicYear: AcademicYear }>(`/academic-years/${id}`, data);
  },

  async delete(id: string) {
    return ApiClient.delete(`/academic-years/${id}`);
  },

  async setCurrent(id: string) {
    return ApiClient.post<{ message: string; academicYear: AcademicYear }>(`/academic-years/${id}/set-current`, {});
  },
};
