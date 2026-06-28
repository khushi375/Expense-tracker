import { Router } from 'express';
import { CategoryController } from './category.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

const router = Router();
const controller = new CategoryController();

router.use(authMiddleware);

/**
 * @openapi
 * /categories:
 *   get:
 *     summary: Fetch system and user categories
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of category documents.
 */
router.get('/', controller.listCategories);

/**
 * @openapi
 * /categories:
 *   post:
 *     summary: Create custom category tag
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Category created.
 */
router.post('/', controller.createCategory);

/**
 * @openapi
 * /categories/{id}:
 *   delete:
 *     summary: Remove custom category tag
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Category deleted.
 */
router.delete('/:id', controller.deleteCategory);

export default router;
