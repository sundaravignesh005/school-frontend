import { ApiClient } from './client';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    studentId?: string | null;
    requirePasswordChange?: boolean;
  };
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export const AuthApi = {
  async login(credentials: LoginRequest) {
    return ApiClient.post<LoginResponse>('/auth/login', credentials);
  },

  async changePassword(data: ChangePasswordRequest, token?: string) {
    return ApiClient.post<{ message: string }>(
      '/auth/change-password',
      data,
      token
    );
  },

  async logout(refreshToken: string) {
    return ApiClient.post<{ message: string }>('/auth/logout', {
      refreshToken,
    });
  },

  async refreshToken(refreshToken: string) {
    return ApiClient.post<{ accessToken: string }>('/auth/refresh', {
      refreshToken,
    });
  },
};
