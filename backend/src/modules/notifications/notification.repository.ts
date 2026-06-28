import NotificationModel, { NotificationDocument } from './notification.model.js';
import mongoose from 'mongoose';

export class NotificationRepository {
  async findByUserId(userId: string, limit = 20): Promise<NotificationDocument[]> {
    return NotificationModel.find({ user: new mongoose.Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }

  async findUnreadByUserId(userId: string): Promise<NotificationDocument[]> {
    return NotificationModel.find({
      user: new mongoose.Types.ObjectId(userId),
      read: false,
    })
      .sort({ createdAt: -1 })
      .exec();
  }

  async create(notificationData: Partial<NotificationDocument>): Promise<NotificationDocument> {
    const notification = new NotificationModel(notificationData);
    return notification.save();
  }

  async markAsRead(id: string, userId: string): Promise<NotificationDocument | null> {
    return NotificationModel.findOneAndUpdate(
      { _id: id, user: new mongoose.Types.ObjectId(userId) },
      { read: true },
      { new: true }
    ).exec();
  }

  async markAllAsRead(userId: string): Promise<void> {
    await NotificationModel.updateMany(
      { user: new mongoose.Types.ObjectId(userId), read: false },
      { read: true }
    ).exec();
  }

  async delete(id: string, userId: string): Promise<NotificationDocument | null> {
    return NotificationModel.findOneAndDelete({
      _id: id,
      user: new mongoose.Types.ObjectId(userId),
    }).exec();
  }
}

export default NotificationRepository;
