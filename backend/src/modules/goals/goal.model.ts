import mongoose, { Schema, Document } from 'mongoose';
import { Goal as IGoal } from '@expense-tracker/shared';

export interface GoalDocument extends Omit<IGoal, 'id'>, Document {
  createdAt: Date;
  updatedAt: Date;
}

const MilestoneSchema = new Schema({
  name: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: [0, 'Amount must be positive'] },
  isCompleted: { type: Boolean, required: true, default: false },
});

const GoalSchema = new Schema<GoalDocument>(
  {
    user: {
      type: Schema.Types.ObjectId as any,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Goal name is required'],
      trim: true,
      maxlength: [50, 'Goal name cannot exceed 50 characters'],
    },
    targetAmount: {
      type: Number,
      required: [true, 'Target amount is required'],
      min: [1, 'Target amount must be greater than 0'],
    },
    currentAmount: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Current saved amount cannot be negative'],
    },
    currency: {
      type: String,
      required: [true, 'Currency is required'],
      default: 'INR',
      enum: ['INR', 'USD', 'EUR', 'GBP', 'AED', 'JPY'],
    },
    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
    },
    milestones: [MilestoneSchema],
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret: any) => {
        ret.id = ret._id?.toString();
        if (ret.milestones) {
          ret.milestones = ret.milestones.map((m: any) => {
            m.id = m._id?.toString();
            delete m._id;
            return m;
          });
        }
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const GoalModel = mongoose.model<GoalDocument>('Goal', GoalSchema);
export default GoalModel;
