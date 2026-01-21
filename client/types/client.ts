export type PaymentType = "due" | "paid" | "prepaid";
export type SalaryStatus = "pending" | "paid" | "none";

export interface Client {
  id: string;
  name: string;
  phone: string;
  whatsapp: string;
  totalAmount: number;
  paidAmount: number;
  paymentType: PaymentType;
  isSalary: boolean;
  salaryStatus: SalaryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalDue: number;
  totalReceived: number;
  dueClientsCount: number;
  paidClientsCount: number;
  prepaidClientsCount: number;
  salaryPendingCount: number;
}

export type ClientFilter = "all" | "due" | "paid" | "prepaid" | "salary_pending" | "salary_paid";
