import { Router } from 'express';
import { ExpenseController } from './expense.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

const router = Router();
const controller = new ExpenseController();

router.use(authMiddleware);

/**
 * @openapi
 * /expenses:
 *   get:
 *     summary: Fetch user expenses list with search, sorting, and pagination
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *       - name: search
 *         in: query
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Array of expense documents.
 */
router.get('/', controller.listExpenses);

/**
 * @openapi
 * /expenses/{id}:
 *   get:
 *     summary: Fetch single expense details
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
 *         description: Expense document.
 */
router.get('/:id', controller.getExpense);

/**
 * @openapi
 * /expenses:
 *   post:
 *     summary: Log a new expense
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
 *               - paymentMethod
 *             properties:
 *               amount:
 *                 type: number
 *               currency:
 *                 type: string
 *               category:
 *                 type: string
 *               date:
 *                 type: string
 *               paymentMethod:
 *                 type: string
 *               notes:
 *                 type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               receipt:
 *                 type: string
 *     responses:
 *       201:
 *         description: Expense logged.
 */
router.post('/', controller.createExpense);

/**
 * @openapi
 * /expenses/{id}:
 *   put:
 *     summary: Edit an existing expense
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
 *         description: Expense updated.
 */
router.put('/:id', controller.updateExpense);

/**
 * @openapi
 * /expenses/{id}:
 *   delete:
 *     summary: Remove an expense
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
 *         description: Expense deleted.
 */
router.delete('/:id', controller.deleteExpense);

export default router;
