export type Currency = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'JPY';

export type PaymentMethod = 'CASH' | 'CARD' | 'UPI' | 'NET_BANKING' | 'OTHER';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  currency: Currency;
  theme: 'dark' | 'light';
  notifications: {
    email: boolean;
    push: boolean;
    weeklyReports: boolean;
  };
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Expense {
  id: string;
  user: string; // User ID
  amount: number;
  currency: Currency;
  category: string;
  date: Date;
  paymentMethod: PaymentMethod;
  notes?: string;
  tags?: string[];
  receipt?: string; // Cloudinary URL
  isRecurring: boolean;
  recurringPeriod?: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  createdAt: Date;
  updatedAt: Date;
}

export interface Income {
  id: string;
  user: string; // User ID
  amount: number;
  currency: Currency;
  category: string;
  date: Date;
  notes?: string;
  isRecurring: boolean;
  recurringPeriod?: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  createdAt: Date;
  updatedAt: Date;
}

export interface Budget {
  id: string;
  user: string;
  amount: number;
  currency: Currency;
  category?: string; // If undefined, applies to overall budget
  period: 'WEEKLY' | 'MONTHLY';
  alertThreshold: number; // e.g. 0.8 for 80%
  createdAt: Date;
  updatedAt: Date;
}

export interface Goal {
  id: string;
  user: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  currency: Currency;
  deadline: Date;
  milestones: {
    name: string;
    amount: number;
    isCompleted: boolean;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditLog {
  id: string;
  user: string;
  action: string; // e.g., 'USER_LOGIN', 'EXPENSE_CREATED'
  details: string;
  requestId: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}
