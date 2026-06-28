import { Router } from 'express';
import { BudgetController } from './budget.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

const router = Router();
const controller = new BudgetController();

router.use(authMiddleware);

/**
 * @openapi
 * /budgets:
 *   get:
 *     summary: Fetch user budget thresholds
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of budget documents.
 */
router.get('/', controller.listBudgets);

/**
 * @openapi
 * /budgets:
 *   post:
 *     summary: Create or overwrite a budget setting
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Budget created.
 */
router.post('/', controller.createBudget);

/**
 * @openapi
 * /budgets/{id}:
 *   put:
 *     summary: Update an existing budget threshold
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Budget updated.
 */
router.put('/:id', controller.updateBudget);

/**
 * @openapi
 * /budgets/{id}:
 *   delete:
 *     summary: Remove a budget threshold
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Budget deleted.
 */
router.delete('/:id', controller.deleteBudget);

export default router;
