import { Router } from 'express';
import { GoalController } from './goal.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

const router = Router();
const controller = new GoalController();

router.use(authMiddleware);

/**
 * @openapi
 * /goals:
 *   get:
 *     summary: Fetch user savings goals
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of goal documents.
 */
router.get('/', controller.listGoals);

/**
 * @openapi
 * /goals:
 *   post:
 *     summary: Log a new savings goal target
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Goal created.
 */
router.post('/', controller.createGoal);

/**
 * @openapi
 * /goals/{id}:
 *   put:
 *     summary: Edit progress or description of a savings goal
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Goal updated.
 */
router.put('/:id', controller.updateGoal);

/**
 * @openapi
 * /goals/{id}:
 *   delete:
 *     summary: Remove a savings goal
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Goal deleted.
 */
router.delete('/:id', controller.deleteGoal);

export default router;
