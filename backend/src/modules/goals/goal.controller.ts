import { Request, Response, NextFunction } from 'express';
import { GoalService } from './goal.service.js';
import { AuditService } from '../audits/audit.service.js';
import { AuthenticationError } from '../../utils/errors.js';

const goalService = new GoalService();

export class GoalController {
  async listGoals(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const goals = await goalService.getGoals(req.user.id);
      
      res.status(200).json({
        success: true,
        data: goals,
      });
    } catch (error) {
      next(error);
    }
  }

  async createGoal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const goal = await goalService.createGoal(req.user.id, req.body);

      await AuditService.logAction(
        req.user.id,
        'GOAL_CREATED',
        `Configured savings goal: ${goal.name} - Target: ${goal.targetAmount} ${goal.currency}`,
        req
      );

      res.status(201).json({
        success: true,
        data: goal,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateGoal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const updated = await goalService.updateGoal(req.params.id, req.user.id, req.body);

      await AuditService.logAction(
        req.user.id,
        'GOAL_UPDATED',
        `Modified savings goal: ${updated.name} - Progress: ${updated.currentAmount}/${updated.targetAmount} ${updated.currency}`,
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

  async deleteGoal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const deleted = await goalService.deleteGoal(req.params.id, req.user.id);

      await AuditService.logAction(
        req.user.id,
        'GOAL_DELETED',
        `Deleted savings goal: ${deleted.name}`,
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

export default GoalController;
