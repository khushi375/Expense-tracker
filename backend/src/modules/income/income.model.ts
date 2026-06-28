import mongoose, { Schema, Document } from 'mongoose';
import { Income as IIncome } from '@expense-tracker/shared';

export interface IncomeDocument extends Omit<IIncome, 'id'>, Document {
  createdAt: Date;
  updatedAt: Date;
}

const IncomeSchema = new Schema<IncomeDocument>(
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
      min: [0, 'Amount must be a positive number'],
    },
    currency: {
      type: String,
      required: [true, 'Currency is required'],
      default: 'INR',
      enum: ['INR', 'USD', 'EUR', 'GBP', 'AED', 'JPY'],
    },
    category: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [200, 'Notes cannot exceed 200 characters'],
    },
    isRecurring: {
      type: Boolean,
      required: true,
      default: false,
    },
    recurringPeriod: {
      type: String,
      enum: ['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'],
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

// Performance Indexes
IncomeSchema.index({ user: 1, date: -1 });
IncomeSchema.index({ user: 1, category: 1 });

export const IncomeModel = mongoose.model<IncomeDocument>('Income', IncomeSchema);
export default IncomeModel;
