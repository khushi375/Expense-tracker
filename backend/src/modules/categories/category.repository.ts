import CategoryModel, { CategoryDocument } from './category.model.js';
import mongoose from 'mongoose';

export class CategoryRepository {
  async findSystemCategories(): Promise<CategoryDocument[]> {
    return CategoryModel.find({ isSystem: true }).exec();
  }

  async findByUserId(userId: string): Promise<CategoryDocument[]> {
    return CategoryModel.find({
      $or: [
        { isSystem: true },
        { user: new mongoose.Types.ObjectId(userId) },
      ],
    }).exec();
  }

  async findByNameTypeAndUser(name: string, type: 'INCOME' | 'EXPENSE', userId: string | null): Promise<CategoryDocument | null> {
    const userQuery = userId ? new mongoose.Types.ObjectId(userId) : null;
    return CategoryModel.findOne({
      name: { $regex: new RegExp(`^${name}$`, 'i') },
      type,
      user: userQuery,
    }).exec();
  }

  async create(categoryData: Partial<CategoryDocument>): Promise<CategoryDocument> {
    const category = new CategoryModel(categoryData);
    return category.save();
  }

  async delete(id: string, userId: string): Promise<CategoryDocument | null> {
    return CategoryModel.findOneAndDelete({
      _id: id,
      user: new mongoose.Types.ObjectId(userId),
      isSystem: false,
    }).exec();
  }
}

export default CategoryRepository;
