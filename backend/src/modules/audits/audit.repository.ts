import AuditLogModel, { AuditLogDocument } from './audit.model.js';
import mongoose from 'mongoose';

export class AuditLogRepository {
  async create(auditData: Partial<AuditLogDocument>): Promise<AuditLogDocument> {
    const log = new AuditLogModel(auditData);
    return log.save();
  }

  async findByUserId(userId: string, limit = 50): Promise<AuditLogDocument[]> {
    return AuditLogModel.find({ user: new mongoose.Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }
}

export default AuditLogRepository;
