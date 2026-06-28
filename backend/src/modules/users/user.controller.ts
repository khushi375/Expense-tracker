import { Request, Response, NextFunction } from 'express';
import { UserService } from './user.service.js';
import { AuditService } from '../audits/audit.service.js';
import { AuthenticationError } from '../../utils/errors.js';

const userService = new UserService();

export class UserController {
  async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AuthenticationError();
      }

      const profile = await userService.getProfile(req.user.id);
      
      res.status(200).json({
        success: true,
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AuthenticationError();
      }

      const updated = await userService.updateProfile(req.user.id, req.body);

      await AuditService.logAction(
        req.user.id,
        'USER_UPDATE_PROFILE',
        'Updated configuration settings or profile preferences',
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
}

export default UserController;
