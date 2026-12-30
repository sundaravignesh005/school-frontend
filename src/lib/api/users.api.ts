import { ApiClient } from './client';

export interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  // Mongoose may return an unpopulated ID or null when the referenced role
  // was removed, so callers must not assume this is always a role object.
  roleId?: string | {
    _id: string;
    name: string;
    description: string;
    permissions: string[];
  } | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateUserDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roleId: string;
  isActive?: boolean;
}

export const UsersApi = {
  async create(data: CreateUserDto) {
    return ApiClient.post<User>('/users', data);
  },

  async getAll(filters?: {
    roleId?: string;
    isActive?: boolean;
    search?: string;
  }) {
    const params = new URLSearchParams();
    if (filters?.roleId) params.append('roleId', filters.roleId);
    if (filters?.isActive !== undefined) {
      params.append('isActive', filters.isActive.toString());
    }
    if (filters?.search) params.append('search', filters.search);

    return ApiClient.get<User[]>(`/users?${params.toString()}`);
  },

  async getById(id: string) {
    return ApiClient.get<User>(`/users/${id}`);
  },

  async delete(id: string) {
    await ApiClient.delete(`/users/${id}`);
  },
};
