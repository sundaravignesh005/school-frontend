import { ApiClient } from './client';

export interface Student {
  _id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  classId: any;
  sectionId: any;
  academicYearId: any;
  rollNumber?: string;
  status: 'Active' | 'Left' | 'Graduated' | 'Suspended';
  phone: string;
  email?: string;
  addressLine1: string;
  city: string;
  state: string;
  pincode: string;
  createdAt: string;
}

export interface CreateStudentDto {
  applicationId?: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  placeOfBirth?: string;
  motherTongue?: string;
  religion?: string;
  caste?: string;
  nationality?: string;
  aadharNumber?: string;
  admissionDate: string;
  academicYearId: string;
  classId: string;
  sectionId: string;
  rollNumber?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email?: string;
  // Parent/Guardian Information (NEW - Required)
  parentFirstName: string;
  parentLastName: string;
  parentEmail: string;
  parentPhone: string;
  parentRelationship: 'Father' | 'Mother' | 'Guardian' | 'Other';
  parentOccupation?: string;
  parentAadharNumber?: string;
}

export const StudentsApi = {
  async getAll(filters?: {
    status?: string;
    classId?: string;
    sectionId?: string;
    academicYearId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.classId) params.append('classId', filters.classId);
    if (filters?.sectionId) params.append('sectionId', filters.sectionId);
    if (filters?.academicYearId) params.append('academicYearId', filters.academicYearId);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await ApiClient.get<{ data: Student[]; total: number }>(
      `/students?${params.toString()}`
    );
    return response;
  },

  async getById(id: string) {
    return ApiClient.get<Student>(`/students/${id}`);
  },

  async create(data: CreateStudentDto) {
    return ApiClient.post<Student>('/students', data);
  },

  async update(id: string, data: Partial<CreateStudentDto>) {
    return ApiClient.patch<Student>(`/students/${id}`, data);
  },

  async delete(id: string) {
    await ApiClient.delete(`/students/${id}`);
  },

  async resendCredentials(id: string) {
    return ApiClient.post<{ message: string; emailSent: boolean; recipientEmail: string }>(
      `/students/${id}/resend-credentials`,
      {}
    );
  },
};
