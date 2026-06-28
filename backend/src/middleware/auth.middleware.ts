import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AuthenticationError } from '../utils/errors.js';

interface TokenPayload {
  id: string;
  email: string;
  isDemo: boolean;
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AuthenticationError('Authorization header must start with Bearer'));
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return next(new AuthenticationError('Authentication token not found'));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    
    req.user = {
      id: decoded.id,
      email: decoded.email,
      isDemo: decoded.isDemo,
    };
    
    next();
  } catch (error: any) {
    return next(new AuthenticationError('Token is invalid or expired'));
  }
};

export default authMiddleware;
