import { Router } from 'express';
import { AnalyticsController } from './analytics.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

const router = Router();
const controller = new AnalyticsController();

router.use(authMiddleware);

/**
 * @openapi
 * /analytics/summary:
 *   get:
 *     summary: Fetch cumulative balance, income, expense, and savings summaries
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Summary aggregates object.
 */
router.get('/summary', controller.getSummary);

/**
 * @openapi
 * /analytics/insights:
 *   get:
 *     summary: Fetch math-generated financial insights, MoM growth rates, and daily averages
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of insights strings and details.
 */
router.get('/insights', controller.getInsights);

/**
 * @openapi
 * /analytics/trends/categories:
 *   get:
 *     summary: Fetch category distribution sums for current month charts
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Category values map.
 */
router.get('/trends/categories', controller.getCategoryTrends);

/**
 * @openapi
 * /analytics/trends/monthly:
 *   get:
 *     summary: Fetch monthly income vs expense comparison details for the last 6 months
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Monthly trend chart values.
 */
router.get('/trends/monthly', controller.getMonthlyTrends);

export default router;
