import { Request, Response, NextFunction } from 'express';
import { IncomeService } from './income.service.js';
import { AuditService } from '../audits/audit.service.js';
import { incomeSchema } from '@expense-tracker/shared';
import { ValidationError, AuthenticationError } from '../../utils/errors.js';

import { z } from 'zod';

const incomeService = new IncomeService();

const partialIncomeSchema = z.object({
  amount: z.number().positive().optional(),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP', 'AED', 'JPY']).optional(),
  category: z.string().min(1).optional(),
  date: z.preprocess((val) => (typeof val === 'string' ? new Date(val) : val), z.date()).optional(),
  notes: z.string().max(200).optional(),
  isRecurring: z.boolean().optional(),
  recurringPeriod: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY']).optional(),
});

export class IncomeController {
  async listIncomes(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const { startDate, endDate, category, search, page, limit, sortBy, sortOrder } = req.query;

      const filters = {
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        category: category as string,
        search: search as string,
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
        sortBy: sortBy as string,
        sortOrder: sortOrder as 'asc' | 'desc',
      };

      const result = await incomeService.getIncomes(req.user.id, filters);

      res.status(200).json({
        success: true,
        data: result.incomes,
        total: result.total,
        page: filters.page || 1,
        limit: filters.limit || 10,
      });
    } catch (error) {
      next(error);
    }
  }

  async getIncome(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const income = await incomeService.getIncomeById(req.params.id, req.user.id);
      
      res.status(200).json({
        success: true,
        data: income,
      });
    } catch (error) {
      next(error);
    }
  }

  async createIncome(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const parsed = incomeSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError('Validation failed', parsed.error.errors);
      }

      const income = await incomeService.createIncome(req.user.id, parsed.data);

      await AuditService.logAction(
        req.user.id,
        'INCOME_CREATED',
        `Logged income transaction: ${income.category} - ${income.amount} ${income.currency}`,
        req
      );

      res.status(201).json({
        success: true,
        data: income,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateIncome(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const parsed = partialIncomeSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError('Validation failed', parsed.error.errors);
      }

      const updated = await incomeService.updateIncome(req.params.id, req.user.id, parsed.data);

      await AuditService.logAction(
        req.user.id,
        'INCOME_UPDATED',
        `Modified income transaction: ${updated.category} - ${updated.amount} ${updated.currency}`,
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

  async deleteIncome(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const deleted = await incomeService.deleteIncome(req.params.id, req.user.id);

      await AuditService.logAction(
        req.user.id,
        'INCOME_DELETED',
        `Deleted income transaction: ${deleted.category} - ${deleted.amount} ${deleted.currency}`,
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

export default IncomeController;
