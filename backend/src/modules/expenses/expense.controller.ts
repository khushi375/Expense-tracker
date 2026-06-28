import { Request, Response, NextFunction } from 'express';
import { ExpenseService } from './expense.service.js';
import { AuditService } from '../audits/audit.service.js';
import { expenseSchema } from '@expense-tracker/shared';
import { ValidationError, AuthenticationError } from '../../utils/errors.js';
import { cloudinary, isCloudinaryConfigured } from '../../config/cloudinary.js';
import { logger } from '../../config/logger.js';

import { z } from 'zod';

const expenseService = new ExpenseService();

const partialExpenseSchema = z.object({
  amount: z.number().positive().optional(),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP', 'AED', 'JPY']).optional(),
  category: z.string().min(1).optional(),
  date: z.preprocess((val) => (typeof val === 'string' ? new Date(val) : val), z.date()).optional(),
  paymentMethod: z.enum(['CASH', 'CARD', 'UPI', 'NET_BANKING', 'OTHER']).optional(),
  notes: z.string().max(200).optional(),
  tags: z.array(z.string()).optional(),
  receipt: z.string().optional(),
  isRecurring: z.boolean().optional(),
  recurringPeriod: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY']).optional(),
});

export class ExpenseController {
  async listExpenses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const { startDate, endDate, category, paymentMethod, search, page, limit, sortBy, sortOrder } = req.query;

      const filters = {
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        category: category as string,
        paymentMethod: paymentMethod as string,
        search: search as string,
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
        sortBy: sortBy as string,
        sortOrder: sortOrder as 'asc' | 'desc',
      };

      const result = await expenseService.getExpenses(req.user.id, filters);

      res.status(200).json({
        success: true,
        data: result.expenses,
        total: result.total,
        page: filters.page || 1,
        limit: filters.limit || 10,
      });
    } catch (error) {
      next(error);
    }
  }

  async getExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const expense = await expenseService.getExpenseById(req.params.id, req.user.id);
      
      res.status(200).json({
        success: true,
        data: expense,
      });
    } catch (error) {
      next(error);
    }
  }

  async createExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const parsed = expenseSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError('Validation failed', parsed.error.errors);
      }

      let receiptUrl = '';
      const receiptData = req.body.receipt;

      if (receiptData && receiptData.startsWith('data:')) {
        try {
          if (isCloudinaryConfigured) {
            const uploadRes = await cloudinary.uploader.upload(receiptData, {
              folder: 'expense_receipts',
            });
            receiptUrl = uploadRes.secure_url;
          } else {
            logger.warn('Cloudinary not configured. Fallback to empty receipt string.');
            receiptUrl = '';
          }
        } catch (uploadError: any) {
          logger.error(`Cloudinary upload failed: ${uploadError.message}. Setting empty receipt.`);
          receiptUrl = '';
        }
      }

      const expense = await expenseService.createExpense(req.user.id, {
        ...parsed.data,
        receipt: receiptUrl,
      });

      await AuditService.logAction(
        req.user.id,
        'EXPENSE_CREATED',
        `Logged expense transaction: ${expense.category} - ${expense.amount} ${expense.currency}`,
        req
      );

      res.status(201).json({
        success: true,
        data: expense,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const parsed = partialExpenseSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError('Validation failed', parsed.error.errors);
      }

      let receiptUrl = req.body.receipt;
      const receiptData = req.body.receipt;

      if (receiptData && receiptData.startsWith('data:')) {
        try {
          if (isCloudinaryConfigured) {
            const uploadRes = await cloudinary.uploader.upload(receiptData, {
              folder: 'expense_receipts',
            });
            receiptUrl = uploadRes.secure_url;
          } else {
            receiptUrl = '';
          }
        } catch (uploadError: any) {
          logger.error(`Cloudinary upload failed: ${uploadError.message}. Setting empty receipt.`);
          receiptUrl = '';
        }
      }

      const updated = await expenseService.updateExpense(req.params.id, req.user.id, {
        ...parsed.data,
        receipt: receiptUrl,
      });

      await AuditService.logAction(
        req.user.id,
        'EXPENSE_UPDATED',
        `Modified expense transaction: ${updated.category} - ${updated.amount} ${updated.currency}`,
        req
      );

      res.status(200).json({
        success: true,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const deleted = await expenseService.deleteExpense(req.params.id, req.user.id);

      await AuditService.logAction(
        req.user.id,
        'EXPENSE_DELETED',
        `Deleted expense transaction: ${deleted.category} - ${deleted.amount} ${deleted.currency}`,
        req
      );

      res.status(200).json({
        success: true,
        data: deleted,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default ExpenseController;
