import { ApiClient } from './client';

export interface FeeStructure {
  _id: string;
  name: string;
  academicYearId: any;
  classId: any;
  totalAmount: number;
  items: Array<{
    name: string;
    amount: number;
    isOptional?: boolean;
  }>;
  dueDate?: string;
  isActive?: boolean;
  createdAt: string;
}

export interface CreateFeeStructureDto {
  name: string;
  academicYearId: string;
  classId: string;
  totalAmount: number;
  items: Array<{
    name: string;
    amount: number;
    isOptional?: boolean;
  }>;
  dueDate?: string;
  isActive?: boolean;
}

export const FeeStructuresApi = {
  async getAll(filters?: {
    academicYearId?: string;
    classId?: string;
  }) {
    const params = new URLSearchParams();
    if (filters?.academicYearId) params.append('academicYearId', filters.academicYearId);
    if (filters?.classId) params.append('classId', filters.classId);

    return ApiClient.get<FeeStructure[]>(`/fee-structures?${params.toString()}`);
  },

  async getById(id: string) {
    return ApiClient.get<FeeStructure>(`/fee-structures/${id}`);
  },

  async create(data: CreateFeeStructureDto) {
    return ApiClient.post<{ message: string; feeStructure: FeeStructure }>('/fee-structures', data);
  },

  async update(id: string, data: Partial<CreateFeeStructureDto>) {
    return ApiClient.put<{ message: string; feeStructure: FeeStructure }>(`/fee-structures/${id}`, data);
  },

  async delete(id: string) {
    await ApiClient.delete(`/fee-structures/${id}`);
  },
};
