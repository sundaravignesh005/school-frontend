import { ApiClient } from './client';

export type AdmissionStatus = 'Pending' | 'Confirmed' | 'Cancelled';

export interface Admission {
  _id: string;
  admissionNumber: string;
  applicationId: any;
  studentId?: any;
  academicYearId: any;
  classId: any;
  sectionId?: any;
  rollNumber?: string;
  admissionDate: string;
  status: AdmissionStatus;
  guardianIds?: any[];
  confirmedAt?: string;
  confirmedBy?: any;
  remarks?: string;
  createdBy?: any;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAdmissionDto {
  applicationId: string;
  sectionId?: string;
  rollNumber?: string;
  admissionDate?: string;
  remarks?: string;
}

export interface ConfirmAdmissionDto {
  sectionId?: string;
  rollNumber?: string;
  phone?: string;
  email?: string;
}

export const AdmissionsApi = {
  async getAll(filters?: {
    status?: string;
    classId?: string;
    academicYearId?: string;
  }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.classId) params.append('classId', filters.classId);
    if (filters?.academicYearId) params.append('academicYearId', filters.academicYearId);

    const qs = params.toString();
    return ApiClient.get<Admission[]>(`/admissions${qs ? `?${qs}` : ''}`);
  },

  async getById(id: string) {
    return ApiClient.get<Admission>(`/admissions/${id}`);
  },

  async create(data: CreateAdmissionDto) {
    return ApiClient.post<{ message: string; admission: Admission }>('/admissions', data);
  },

  async confirm(id: string, data: ConfirmAdmissionDto = {}) {
    return ApiClient.post<{
      message: string;
      admission: Admission;
      student: any;
    }>(`/admissions/${id}/confirm`, data);
  },

  async cancel(id: string, remarks?: string) {
    return ApiClient.post<{ message: string; admission: Admission }>(
      `/admissions/${id}/cancel`,
      { remarks }
    );
  },
};
