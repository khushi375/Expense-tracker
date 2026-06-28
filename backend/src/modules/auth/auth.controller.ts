import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service.js';
import { AuditService } from '../audits/audit.service.js';
import { loginSchema, registerSchema } from '@expense-tracker/shared';
import { ValidationError } from '../../utils/errors.js';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError('Validation failed', parsed.error.errors);
      }

      const { user, token } = await authService.register(parsed.data);

      await AuditService.logAction(
        user._id.toString(),
        'USER_REGISTER',
        `Successfully registered account with email: ${user.email}`,
        req
      );

      res.status(201).json({
        success: true,
        data: {
          user,
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError('Validation failed', parsed.error.errors);
      }

      const { user, token } = await authService.login(parsed.data.email, parsed.data.password);

      await AuditService.logAction(
        user._id.toString(),
        'USER_LOGIN',
        `Successfully logged into profile. Email: ${user.email}`,
        req
      );

      res.status(200).json({
        success: true,
        data: {
          user,
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async loginDemo(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { user, token } = await authService.loginDemo();

      await AuditService.logAction(
        user._id.toString(),
        'USER_LOGIN_DEMO',
        `Successfully initiated Guest Recruiter Demo Session. Email: ${user.email}`,
        req
      );

      res.status(200).json({
        success: true,
        data: {
          user,
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default AuthController;
