import { Router } from 'express';
import { UserController } from './user.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

const router = Router();
const controller = new UserController();

router.use(authMiddleware);

/**
 * @openapi
 * /users/me:
 *   get:
 *     summary: Fetch current authenticated profile details
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile object returned.
 */
router.get('/me', controller.getProfile);

/**
 * @openapi
 * /users/me:
 *   put:
 *     summary: Modify user preferences or profile configuration
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *               currency:
 *                 type: string
 *               theme:
 *                 type: string
 *     responses:
 *       200:
 *         description: User profile updated.
 */
router.put('/me', controller.updateProfile);

export default router;
