import mongoose, { Schema, Document } from 'mongoose';
import { User as IUser } from '@expense-tracker/shared';

export interface UserDocument extends Omit<IUser, 'id'>, Document {
  password?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<UserDocument>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
    },
    phone: {
      type: String,
      trim: true,
    },
    avatar: {
      type: String,
    },
    currency: {
      type: String,
      required: true,
      default: 'INR',
      enum: ['INR', 'USD', 'EUR', 'GBP', 'AED', 'JPY'],
    },
    theme: {
      type: String,
      required: true,
      default: 'dark',
      enum: ['dark', 'light'],
    },
    notifications: {
      email: { type: Boolean, required: true, default: true },
      push: { type: Boolean, required: true, default: true },
      weeklyReports: { type: Boolean, required: true, default: true },
    },
    isDemo: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret: any) => {
        ret.id = ret._id?.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        return ret;
      },
    },
  }
);

export const UserModel = mongoose.model<UserDocument>('User', UserSchema);
export default UserModel;
