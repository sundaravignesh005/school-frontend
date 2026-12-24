const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

interface ApiClientOptions {
  method?: string;
  body?: any;
  headers?: Record<string, string>;
  token?: string;
}

// Helper to get token from localStorage (Zustand persist storage)
const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    const authStorage = localStorage.getItem('auth-storage');
    if (authStorage) {
      const { state } = JSON.parse(authStorage);
      return state?.accessToken || null;
    }
  } catch (error) {
    console.error('Failed to get token:', error);
  }
  return null;
};

export class ApiClient {
  private static getHeaders(token?: string): HeadersInit {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Use provided token or get from storage
    const authToken = token || getToken();
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    return headers;
  }

  static async request<T>(
    endpoint: string,
    options: ApiClientOptions = {}
  ): Promise<T> {
    const { method = 'GET', body, token } = options;

    const config: RequestInit = {
      method,
      headers: this.getHeaders(token),
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    const url = `${API_URL}${endpoint}`;
    const response = await fetch(url, config);

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        message: 'An error occurred',
      }));
      const validationMessage = Array.isArray(error.errors)
        ? error.errors.map((item: { msg?: string }) => item.msg).filter(Boolean).join(', ')
        : '';
      throw new Error(error.message || error.error || validationMessage || 'Request failed');
    }

    return response.json();
  }

  static async get<T>(endpoint: string, token?: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', token });
  }

  static async post<T>(
    endpoint: string,
    body: any,
    token?: string
  ): Promise<T> {
    return this.request<T>(endpoint, { method: 'POST', body, token });
  }

  static async put<T>(
    endpoint: string,
    body: any,
    token?: string
  ): Promise<T> {
    return this.request<T>(endpoint, { method: 'PUT', body, token });
  }

  static async patch<T>(
    endpoint: string,
    body: any,
    token?: string
  ): Promise<T> {
    return this.request<T>(endpoint, { method: 'PATCH', body, token });
  }

  static async delete<T>(endpoint: string, token?: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE', token });
  }
}
