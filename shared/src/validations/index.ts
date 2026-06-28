import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name must not exceed 50 characters'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const expenseSchema = z.object({
  amount: z.number({ required_error: 'Amount is required' }).positive('Amount must be positive'),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP', 'AED', 'JPY'], { required_error: 'Currency is required' }),
  category: z.string().min(1, 'Category is required'),
  date: z.preprocess((val) => (typeof val === 'string' ? new Date(val) : val), z.date({ required_error: 'Date is required' })),
  paymentMethod: z.enum(['CASH', 'CARD', 'UPI', 'NET_BANKING', 'OTHER'], { required_error: 'Payment method is required' }),
  notes: z.string().max(200, 'Notes must not exceed 200 characters').optional(),
  tags: z.array(z.string()).optional(),
  receipt: z.string().optional(),
  isRecurring: z.boolean().default(false),
  recurringPeriod: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY']).optional(),
}).refine(data => !data.isRecurring || data.recurringPeriod, {
  message: "Recurring period is required when 'isRecurring' is enabled",
  path: ["recurringPeriod"]
});

export const incomeSchema = z.object({
  amount: z.number({ required_error: 'Amount is required' }).positive('Amount must be positive'),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP', 'AED', 'JPY'], { required_error: 'Currency is required' }),
  category: z.string().min(1, 'Category is required'),
  date: z.preprocess((val) => (typeof val === 'string' ? new Date(val) : val), z.date({ required_error: 'Date is required' })),
  notes: z.string().max(200, 'Notes must not exceed 200 characters').optional(),
  isRecurring: z.boolean().default(false),
  recurringPeriod: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY']).optional(),
}).refine(data => !data.isRecurring || data.recurringPeriod, {
  message: "Recurring period is required when 'isRecurring' is enabled",
  path: ["recurringPeriod"]
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
export type IncomeInput = z.infer<typeof incomeSchema>;
