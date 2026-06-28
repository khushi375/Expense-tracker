import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/errors.js';
import { logger } from '../config/logger.js';

export const errorMiddleware = (
  err: any,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void => {
  const requestId = req.requestId || 'unknown';
  let statusCode = 500;
  let message = 'Internal Server Error';
  let errors: any[] | undefined = undefined;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err.name === 'ValidationError') {
    // Mongoose validation errors
    statusCode = 400;
    message = err.message;
  } else if (err.name === 'MongoServerError' && err.code === 11000) {
    // Mongoose duplicate key errors
    statusCode = 409;
    message = 'Resource already exists';
  }

  // Log error using Winston with context
  if (statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} - Error: ${err.message}`, {
      requestId,
      stack: err.stack,
    });
  } else {
    logger.warn(`${req.method} ${req.originalUrl} - ClientError: ${message}`, {
      requestId,
      statusCode,
      errors,
    });
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors,
    requestId,
    timestamp: new Date().toISOString(),
  });
};

export default errorMiddleware;
