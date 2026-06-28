import { Request, Response, NextFunction } from 'express';
import { CategoryService } from './category.service.js';
import { AuditService } from '../audits/audit.service.js';
import { AuthenticationError } from '../../utils/errors.js';

const categoryService = new CategoryService();

export class CategoryController {
  async listCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const categories = await categoryService.getCategories(req.user.id);
      
      res.status(200).json({
        success: true,
        data: categories,
      });
    } catch (error) {
      next(error);
    }
  }

  async createCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const category = await categoryService.createCategory(req.user.id, req.body);

      await AuditService.logAction(
        req.user.id,
        'CATEGORY_CREATED',
        `Created custom transaction tag: ${category.name} (${category.type})`,
        req
      );

      res.status(201).json({
        success: true,
        data: category,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) throw new AuthenticationError();

      const deleted = await categoryService.deleteCategory(req.params.id, req.user.id);

      await AuditService.logAction(
        req.user.id,
        'CATEGORY_DELETED',
        `Deleted custom transaction tag: ${deleted.name}`,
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

export default CategoryController;
