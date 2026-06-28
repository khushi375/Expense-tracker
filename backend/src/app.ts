import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import mongoose from 'mongoose';

import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { corsOptions } from './config/cors.js';
import { connectDatabase } from './config/database.js';
import { swaggerSpec } from './config/swagger.js';

import { requestIdMiddleware } from './middleware/request-id.middleware.js';
import { rateLimiterMiddleware } from './middleware/rate-limiter.middleware.js';
import { errorMiddleware } from './middleware/error.middleware.js';

import authRoutes from './modules/auth/auth.routes.js';
import userRoutes from './modules/users/user.routes.js';
import expenseRoutes from './modules/expenses/expense.routes.js';
import incomeRoutes from './modules/income/income.routes.js';
import budgetRoutes from './modules/budgets/budget.routes.js';
import goalRoutes from './modules/goals/goal.routes.js';
import notificationRoutes from './modules/notifications/notification.routes.js';
import categoryRoutes from './modules/categories/category.routes.js';
import analyticsRoutes from './modules/analytics/analytics.routes.js';

const app = express();

// Security Middlewares
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());

// Request Tracking Middleware
app.use(requestIdMiddleware);

// Rate Limiter
app.use(rateLimiterMiddleware);

// API Documentation
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Mount Feature Routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/expenses', expenseRoutes);
app.use('/api/v1/income', incomeRoutes);
app.use('/api/v1/budgets', budgetRoutes);
app.use('/api/v1/goals', goalRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/analytics', analyticsRoutes);

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     description: Verify if the node server is running.
 *     responses:
 *       200:
 *         description: Server is online.
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
  });
});

/**
 * @openapi
 * /ready:
 *   get:
 *     summary: Database connection status check
 *     description: Verify if database is connected and server is ready to accept queries.
 *     responses:
 *       200:
 *         description: Database is connected.
 *       503:
 *         description: Database is disconnected.
 */
app.get('/ready', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  const dbStatus = isConnected ? 'UP' : 'DOWN';
  
  res.status(isConnected ? 200 : 503).json({
    status: dbStatus,
    db: dbStatus,
    uptime: process.uptime(),
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Base API Details Info route
app.get('/api/v1', (req, res) => {
  res.status(200).json({
    message: 'Welcome to Expense Tracker Pro API v1',
    documentation: '/api/docs',
    requestId: req.requestId,
  });
});

// Central Error Interceptor
app.use(errorMiddleware);

// Server Listen (Only in non-testing scenarios)
if (env.NODE_ENV !== 'test') {
  connectDatabase().then(() => {
    app.listen(env.PORT, () => {
      logger.info(`🚀 Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
      logger.info(`Docs available at http://localhost:${env.PORT}/api/docs`);
    });
  }).catch((err) => {
    logger.error(`Failed to boot application server: ${err.message}`);
    process.exit(1);
  });
}

export { app };
export default app;
