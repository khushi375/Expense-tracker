import { Router } from 'express';
import { NotificationController } from './notification.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

const router = Router();
const controller = new NotificationController();

router.use(authMiddleware);

/**
 * @openapi
 * /notifications:
 *   get:
 *     summary: Fetch user notifications list
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of notification documents.
 */
router.get('/', controller.listNotifications);

/**
 * @openapi
 * /notifications/unread:
 *   get:
 *     summary: Fetch unread notifications
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of unread notification documents.
 */
router.get('/unread', controller.listUnreadNotifications);

/**
 * @openapi
 * /notifications/read-all:
 *   post:
 *     summary: Dismiss/read all notifications at once
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All status updated.
 */
router.post('/read-all', controller.readAllNotifications);

/**
 * @openapi
 * /notifications/{id}/read:
 *   put:
 *     summary: Mark single notification as read
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Status updated.
 */
router.put('/:id/read', controller.readNotification);

/**
 * @openapi
 * /notifications/{id}:
 *   delete:
 *     summary: Dismiss/delete single notification
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notification deleted.
 */
router.delete('/:id', controller.deleteNotification);

export default router;
