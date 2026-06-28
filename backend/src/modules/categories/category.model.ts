import mongoose, { Schema, Document } from 'mongoose';

export interface CategoryDocument extends Document {
  name: string;
  type: 'INCOME' | 'EXPENSE';
  color: string;
  icon: string;
  isSystem: boolean;
  user?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<CategoryDocument>(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      maxlength: [30, 'Category name cannot exceed 30 characters'],
    },
    type: {
      type: String,
      required: [true, 'Category type is required'],
      enum: ['INCOME', 'EXPENSE'],
    },
    color: {
      type: String,
      required: true,
      default: '#6366f1',
    },
    icon: {
      type: String,
      required: true,
      default: 'FaTag',
    },
    isSystem: {
      type: Boolean,
      required: true,
      default: false,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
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

// Compound index to ensure uniqueness per user scope (system or user-specific)
CategorySchema.index({ name: 1, type: 1, user: 1 }, { unique: true });

export const CategoryModel = mongoose.model<CategoryDocument>('Category', CategorySchema);
export default CategoryModel;
