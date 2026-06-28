import { Router } from 'express';
import { IncomeController } from './income.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

const router = Router();
const controller = new IncomeController();

router.use(authMiddleware);

/**
 * @openapi
 * /income:
 *   get:
 *     summary: Fetch user income list with search, sorting, and pagination
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of income documents.
 */
router.get('/', controller.listIncomes);

/**
 * @openapi
 * /income/{id}:
 *   get:
 *     summary: Fetch single income details
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Income document.
 */
router.get('/:id', controller.getIncome);

/**
 * @openapi
 * /income:
 *   post:
 *     summary: Log a new income transaction
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - currency
 *               - category
 *               - date
 *             properties:
 *               amount:
 *                 type: number
 *               currency:
 *                 type: string
 *               category:
 *                 type: string
 *               date:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Income logged.
 */
router.post('/', controller.createIncome);

/**
 * @openapi
 * /income/{id}:
 *   put:
 *     summary: Edit an existing income transaction
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Income updated.
 */
router.put('/:id', controller.updateIncome);

/**
 * @openapi
 * /income/{id}:
 *   delete:
 *     summary: Remove an income transaction
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Income deleted.
 */
router.delete('/:id', controller.deleteIncome);

export default router;
