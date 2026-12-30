import { ApiClient } from './client';
import { Application } from './applications.api';

export interface Enquiry {
  _id: string;
  enquiryNumber: string;
  studentName: string;
  dateOfBirth?: string;
  gender?: 'Male' | 'Female' | 'Other';
  classInterestedIn: any;
  parentName: string;
  parentPhone: string;
  parentEmail?: string;
  address?: string;
  city?: string;
  state?: string;
  enquiryDate: string;
  source: 'Walk-in' | 'Phone' | 'Email' | 'Website' | 'Reference' | 'Advertisement';
  status: 'New' | 'Contacted' | 'FollowUp' | 'Interested' | 'NotInterested' | 'Converted' | 'Closed';
  priority: 'Low' | 'Medium' | 'High';
  nextFollowUpDate?: string;
  remarks?: string;
  applicationId?: any;
  convertedAt?: string;
  assignedTo?: any;
  createdBy?: any;
  createdAt: string;
}

export interface CreateEnquiryDto {
  studentName: string;
  dateOfBirth?: string;
  gender?: 'Male' | 'Female' | 'Other';
  parentName: string;
  parentPhone: string;
  parentEmail?: string;
  classInterestedIn: string;
  city?: string;
  state?: string;
  address?: string;
  enquiryDate?: string;
  source?: string;
  status?: string;
  priority?: string;
  nextFollowUpDate?: string;
  remarks?: string;
}

// Fields staff may supply when converting an enquiry to an application,
// to complete details the enquiry did not capture.
export interface ConvertEnquiryDto {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  gender?: 'Male' | 'Female' | 'Other';
  classAppliedFor?: string;
  academicYearId?: string;
  fatherName?: string;
  fatherPhone?: string;
  fatherEmail?: string;
  motherName?: string;
  motherPhone?: string;
  motherEmail?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  remarks?: string;
}

export interface ConvertEnquiryResponse {
  message: string;
  application: Application;
  enquiry: {
    _id: string;
    enquiryNumber: string;
    status: string;
    convertedAt: string;
  };
}

export const EnquiriesApi = {
  async getAll(filters?: {
    status?: string;
    priority?: string;
    limit?: number;
  }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.priority) params.append('priority', filters.priority);
    if (filters?.limit) params.append('limit', filters.limit.toString());

    return ApiClient.get<Enquiry[]>(`/enquiries?${params.toString()}`);
  },

  async getById(id: string) {
    return ApiClient.get<Enquiry>(`/enquiries/${id}`);
  },

  async create(data: CreateEnquiryDto) {
    return ApiClient.post<{ message: string; enquiry: Enquiry }>('/enquiries', data);
  },

  async update(id: string, data: Partial<CreateEnquiryDto>) {
    return ApiClient.put<{ message: string; enquiry: Enquiry }>(`/enquiries/${id}`, data);
  },

  async delete(id: string) {
    await ApiClient.delete(`/enquiries/${id}`);
  },

  async convertToApplication(id: string, data: ConvertEnquiryDto = {}) {
    return ApiClient.post<ConvertEnquiryResponse>(`/enquiries/${id}/convert-to-application`, data);
  },
};
