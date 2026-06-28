import mongoose, { Schema, Document } from 'mongoose';
import { AuditLog as IAuditLog } from '@expense-tracker/shared';

export interface AuditLogDocument extends Omit<IAuditLog, 'id'>, Document {}

const AuditLogSchema = new Schema<AuditLogDocument>(
  {
    user: {
      type: Schema.Types.ObjectId as any,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    action: {
      type: String,
      required: [true, 'Action name is required'],
      trim: true,
    },
    details: {
      type: String,
      required: [true, 'Action details are required'],
      trim: true,
    },
    requestId: {
      type: String,
      required: true,
      index: true,
    },
    ipAddress: {
      type: String,
    },
    userAgent: {
      type: String,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // No need for updatedAt in audit logs
    toJSON: {
      transform: (doc, ret: any) => {
        ret.id = ret._id?.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Performance compound index for sorting user logs
AuditLogSchema.index({ user: 1, createdAt: -1 });

export const AuditLogModel = mongoose.model<AuditLogDocument>('AuditLog', AuditLogSchema);
export default AuditLogModel;
