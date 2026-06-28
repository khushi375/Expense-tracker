import mongoose, { Schema, Document } from 'mongoose';
import { Expense as IExpense } from '@expense-tracker/shared';

export interface ExpenseDocument extends Omit<IExpense, 'id'>, Document {
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema = new Schema<ExpenseDocument>(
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
    paymentMethod: {
      type: String,
      required: [true, 'Payment method is required'],
      enum: ['CASH', 'CARD', 'UPI', 'NET_BANKING', 'OTHER'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [200, 'Notes cannot exceed 200 characters'],
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    receipt: {
      type: String,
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
ExpenseSchema.index({ user: 1, date: -1 });
ExpenseSchema.index({ user: 1, category: 1 });
ExpenseSchema.index({ user: 1, paymentMethod: 1 });

export const ExpenseModel = mongoose.model<ExpenseDocument>('Expense', ExpenseSchema);
export default ExpenseModel;
