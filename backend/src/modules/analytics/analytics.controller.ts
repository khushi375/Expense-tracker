import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from './analytics.service.js';
import { AuthenticationError } from '../../utils/errors.js';

const analyticsService = new AnalyticsService();

export class AnalyticsController {
  async getSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const summary = await analyticsService.getSummary(req.user.id);
      
      res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  }

  async getInsights(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const insights = await analyticsService.getInsights(req.user.id);
      
      res.status(200).json({
        success: true,
        data: insights,
      });
    } catch (error) {
      next(error);
    }
  }

  async getCategoryTrends(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const trends = await analyticsService.getCategoryTrends(req.user.id);
      
      res.status(200).json({
        success: true,
        data: trends,
      });
    } catch (error) {
      next(error);
    }
  }

  async getMonthlyTrends(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const trends = await analyticsService.getMonthlyTrends(req.user.id);
      
      res.status(200).json({
        success: true,
        data: trends,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default AnalyticsController;
