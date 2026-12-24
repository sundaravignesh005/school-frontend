import { ApiClient } from './client';

export interface Class {
  _id: string;
  name: string;
  displayOrder: number;
  createdAt: string;
}

export interface Section {
  _id: string;
  classId: string | Class;
  name: string;
  capacity: number;
  currentEnrollment: number;
  createdAt: string;
}

export const ClassesApi = {
  async getAllClasses() {
    return ApiClient.get<Class[]>('/classes');
  },

  async getClassById(id: string) {
    return ApiClient.get<Class>(`/classes/${id}`);
  },

  async createClass(data: { name: string; displayOrder: number }) {
    return ApiClient.post<{ message: string; class: Class }>('/classes', data);
  },

  async updateClass(id: string, data: { name: string; displayOrder: number }) {
    return ApiClient.put<{ message: string; class: Class }>(`/classes/${id}`, data);
  },

  async deleteClass(id: string) {
    return ApiClient.delete(`/classes/${id}`);
  },

  async getAllSections(classId?: string) {
    const url = classId ? `/sections?classId=${classId}` : '/sections';
    return ApiClient.get<Section[]>(url);
  },

  async createSection(data: { classId: string; name: string; capacity: number }) {
    return ApiClient.post<{ message: string; section: Section }>('/sections', data);
  },

  async updateSection(id: string, data: { name?: string; capacity?: number }) {
    return ApiClient.put<{ message: string; section: Section }>(`/sections/${id}`, data);
  },

  async deleteSection(id: string) {
    return ApiClient.delete(`/sections/${id}`);
  },
};
