import { ApiClient } from './client';

export interface Notice {
  _id: string;
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  targetAudience: 'All' | 'Students' | 'Parents' | 'Teachers' | 'Staff';
  validFrom: string;
  validUntil?: string;
  postedBy?: any;
  createdAt: string;
}

export interface CreateNoticeDto {
  title: string;
  content: string;
  category: string;
  targetAudience: string;
  publishDate: string;
  expiryDate?: string;
  isActive: boolean;
  targetClasses: string[];
}

export const NoticesApi = {
  async getAll() {
    return ApiClient.get<Notice[]>('/notices');
  },

  async getById(id: string) {
    return ApiClient.get<Notice>(`/notices/${id}`);
  },

  async create(data: CreateNoticeDto) {
    return ApiClient.post<{ message: string; notice: Notice }>('/notices', data);
  },

  async update(id: string, data: Partial<CreateNoticeDto>) {
    return ApiClient.put<{ message: string; notice: Notice }>(`/notices/${id}`, data);
  },

  async delete(id: string) {
    await ApiClient.delete(`/notices/${id}`);
  },
};
