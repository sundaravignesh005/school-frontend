import { ApiClient } from './client';

export type NotificationType = 'Notice' | 'Admission' | 'Application' | 'Enquiry' | 'Payment' | 'General';

export interface AppNotification {
  _id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message?: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export const NotificationsApi = {
  async getAll() {
    return ApiClient.get<AppNotification[]>('/notifications');
  },

  async getUnreadCount() {
    const res = await ApiClient.get<{ count: number }>('/notifications/unread-count');
    return res.count;
  },

  async markRead(id: string) {
    return ApiClient.post<{ message: string }>(`/notifications/${id}/read`, {});
  },

  async markAllRead() {
    return ApiClient.post<{ message: string }>('/notifications/read-all', {});
  },
};
