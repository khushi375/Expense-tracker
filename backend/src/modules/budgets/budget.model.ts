import mongoose, { Schema, Document } from 'mongoose';
import { Budget as IBudget } from '@expense-tracker/shared';

export interface BudgetDocument extends Omit<IBudget, 'id'>, Document {
  createdAt: Date;
  updatedAt: Date;
}

const BudgetSchema = new Schema<BudgetDocument>(
  {
    user: {
      type: Schema.Types.ObjectId as any,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount must be positive'],
    },
    currency: {
      type: String,
      required: [true, 'Currency is required'],
      default: 'INR',
      enum: ['INR', 'USD', 'EUR', 'GBP', 'AED', 'JPY'],
    },
    category: {
      type: String,
      trim: true,
      default: null, // Null value represents overall budget
    },
    period: {
      type: String,
      required: [true, 'Period is required'],
      enum: ['WEEKLY', 'MONTHLY'],
      default: 'MONTHLY',
    },
    alertThreshold: {
      type: Number,
      required: true,
      default: 0.8, // 80% threshold warning
      min: [0.1, 'Threshold must be at least 10%'],
      max: [1.0, 'Threshold cannot exceed 100%'],
    },
  },
  {
    timestamps: true,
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

// Compound index to ensure a user only has one budget per category per period (overall budget uses null category)
BudgetSchema.index({ user: 1, category: 1, period: 1 }, { unique: true });

export const BudgetModel = mongoose.model<BudgetDocument>('Budget', BudgetSchema);
export default BudgetModel;
