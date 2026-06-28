import { NotificationRepository } from './notification.repository.js';
import { NotificationDocument } from './notification.model.js';
import { NotFoundError } from '../../utils/errors.js';

const notificationRepository = new NotificationRepository();

export class NotificationService {
  async getNotifications(userId: string): Promise<NotificationDocument[]> {
    return notificationRepository.findByUserId(userId);
  }

  async getUnreadNotifications(userId: string): Promise<NotificationDocument[]> {
    return notificationRepository.findUnreadByUserId(userId);
  }

  async readNotification(id: string, userId: string): Promise<NotificationDocument> {
    const updated = await notificationRepository.markAsRead(id, userId);
    if (!updated) {
      throw new NotFoundError('Notification not found');
    }
    return updated;
  }

  async readAllNotifications(userId: string): Promise<void> {
    await notificationRepository.markAllAsRead(userId);
  }

  async deleteNotification(id: string, userId: string): Promise<NotificationDocument> {
    const deleted = await notificationRepository.delete(id, userId);
    if (!deleted) {
      throw new NotFoundError('Notification not found');
    }
    return deleted;
  }
}

export default NotificationService;
