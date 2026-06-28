import rateLimit from 'express-rate-limit';
import { ApiError } from '../utils/errors.js';

export const rateLimiterMiddleware = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: 'draft-7', // combined RateLimit headers
  legacyHeaders: false, // Disable X-RateLimit-* headers
  handler: (req, res, next) => {
    next(new ApiError('Too many requests, please try again later.', 429));
  },
});

export default rateLimiterMiddleware;
