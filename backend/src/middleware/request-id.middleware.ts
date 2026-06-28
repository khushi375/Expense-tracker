import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

export const requestIdMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  // Capture header if client sent it, otherwise generate a new UUID
  const requestId = (req.header('x-request-id') || crypto.randomUUID()) as string;
  
  req.requestId = requestId;
  res.setHeader('X-Request-ID', requestId);
  
  next();
};
export default requestIdMiddleware;
