import { ApiClient } from './client';

export interface Payment {
  _id: string;
  studentId: any;
  feeStructureId: any;
  amount: number;
  paymentMode: 'Cash' | 'Card' | 'UPI' | 'Cheque' | 'Online' | 'BankTransfer';
  transactionId?: string;
  paymentDate: string;
  status: 'Completed' | 'Pending' | 'Failed' | 'Refunded';
  remarks?: string;
  collectedBy: any;
  createdAt: string;
}

export interface Receipt {
  _id: string;
  receiptNumber: string;
  studentId: any;
  paymentId: string;
  amount: number;
  paymentMode: string;
  receiptDate: string;
  academicYearId: any;
  issuedBy: any;
  createdAt: string;
}

export interface CreatePaymentDto {
  studentId: string;
  feeStructureId: string;
  amount: number;
  paymentMode: string;
  paymentDate: string;
  transactionId?: string;
  remarks?: string;
}

export const PaymentsApi = {
  async create(data: CreatePaymentDto) {
    return ApiClient.post<{ message: string; payment: Payment; receipt: Receipt }>('/payments', data);
  },

  async getAll(filters?: { studentId?: string; status?: string }) {
    const params = new URLSearchParams();
    if (filters?.studentId) params.append('studentId', filters.studentId);
    if (filters?.status) params.append('status', filters.status);
    
    return ApiClient.get<Payment[]>(`/payments?${params.toString()}`);
  },

  async getById(id: string) {
    return ApiClient.get<Payment>(`/payments/${id}`);
  },

  async getByStudent(studentId: string) {
    return ApiClient.get<Payment[]>(`/payments/student/${studentId}`);
  },

  async getReceipt(id: string) {
    return ApiClient.get<Receipt>(`/receipts/${id}`);
  },

  async getReceiptsByStudent(studentId: string) {
    return ApiClient.get<Receipt[]>(`/receipts/student/${studentId}`);
  },
};
