import { ApiClient } from './client';

export type ApplicationStatus = 'Submitted' | 'UnderReview' | 'Approved' | 'Rejected' | 'Withdrawn';

export interface StatusHistoryEntry {
  status: ApplicationStatus;
  changedBy?: any;
  changedAt: string;
  remarks?: string;
}

export interface ApplicationDocument {
  name: string;
  url: string;
  uploadedAt?: string;
}

export interface Application {
  _id: string;
  applicationNumber: string;
  enquiryId?: any;
  admissionId?: any;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  classAppliedFor: any;
  academicYearId: any;
  fatherName?: string;
  fatherPhone?: string;
  fatherEmail?: string;
  fatherOccupation?: string;
  motherName?: string;
  motherPhone?: string;
  motherEmail?: string;
  motherOccupation?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  status: ApplicationStatus;
  applicationDate: string;
  reviewedBy?: any;
  reviewedAt?: string;
  remarks?: string;
  statusHistory?: StatusHistoryEntry[];
  documents?: ApplicationDocument[];
  createdBy?: any;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationListResponse {
  data: Application[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateApplicationDto {
  enquiryId?: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  classAppliedFor: string;
  academicYearId: string;
  fatherName?: string;
  fatherPhone?: string;
  fatherEmail?: string;
  fatherOccupation?: string;
  motherName?: string;
  motherPhone?: string;
  motherEmail?: string;
  motherOccupation?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  remarks?: string;
}

export const ApplicationsApi = {
  // Returns a paginated response when any filter param is provided,
  // otherwise falls back to the plain array returned by the backend.
  async getAll(filters?: {
    status?: string;
    classAppliedFor?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.classAppliedFor) params.append('classAppliedFor', filters.classAppliedFor);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const qs = params.toString();
    const result = await ApiClient.get<Application[] | ApplicationListResponse>(
      `/applications${qs ? `?${qs}` : ''}`
    );

    if (Array.isArray(result)) {
      return { data: result, total: result.length, page: 1, limit: result.length };
    }
    return result;
  },

  async getById(id: string) {
    return ApiClient.get<Application>(`/applications/${id}`);
  },

  async create(data: CreateApplicationDto) {
    return ApiClient.post<{ message: string; application: Application }>('/applications', data);
  },

  async update(id: string, data: Partial<CreateApplicationDto>) {
    return ApiClient.put<{ message: string; application: Application }>(`/applications/${id}`, data);
  },

  async delete(id: string) {
    await ApiClient.delete(`/applications/${id}`);
  },

  // Approve / Reject (review endpoint)
  async review(id: string, status: 'Approved' | 'Rejected', remarks?: string) {
    return ApiClient.post<{ message: string; application: Application }>(
      `/applications/${id}/review`,
      { status, remarks }
    );
  },

  // Generic status transition (Submitted / UnderReview / Approved / Rejected / Withdrawn)
  async setStatus(id: string, status: ApplicationStatus, remarks?: string) {
    return ApiClient.post<{ message: string; application: Application }>(
      `/applications/${id}/status`,
      { status, remarks }
    );
  },

  async addDocument(id: string, document: { name: string; url: string }) {
    return ApiClient.post<{ message: string; application: Application }>(
      `/applications/${id}/documents`,
      document
    );
  },
};
