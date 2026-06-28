import { Request, Response, NextFunction } from 'express';
import { BudgetService } from './budget.service.js';
import { AuditService } from '../audits/audit.service.js';
import { AuthenticationError } from '../../utils/errors.js';

const budgetService = new BudgetService();

export class BudgetController {
  async listBudgets(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const budgets = await budgetService.getBudgets(req.user.id);
      
      res.status(200).json({
        success: true,
        data: budgets,
      });
    } catch (error) {
      next(error);
    }
  }

  async createBudget(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const budget = await budgetService.createBudget(req.user.id, req.body);

      await AuditService.logAction(
        req.user.id,
        'BUDGET_CREATED',
        `Configured budget limit: ${budget.category || 'Overall'} - ${budget.amount} ${budget.currency}`,
        req
      );

      res.status(201).json({
        success: true,
        data: budget,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateBudget(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const updated = await budgetService.updateBudget(req.params.id, req.user.id, req.body);

      await AuditService.logAction(
        req.user.id,
        'BUDGET_UPDATED',
        `Modified budget limit: ${updated.category || 'Overall'} - ${updated.amount} ${updated.currency}`,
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

  async deleteBudget(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const deleted = await budgetService.deleteBudget(req.params.id, req.user.id);

      await AuditService.logAction(
        req.user.id,
        'BUDGET_DELETED',
        `Deleted budget limit: ${deleted.category || 'Overall'} - ${deleted.amount} ${deleted.currency}`,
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

export default BudgetController;
