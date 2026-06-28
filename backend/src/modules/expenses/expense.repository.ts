import ExpenseModel, { ExpenseDocument } from './expense.model.js';
import mongoose from 'mongoose';

interface ExpenseFilters {
  startDate?: Date;
  endDate?: Date;
  category?: string;
  paymentMethod?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export class ExpenseRepository {
  async findById(id: string): Promise<ExpenseDocument | null> {
    return ExpenseModel.findById(id).exec();
  }

  async findByUserId(userId: string, filters: ExpenseFilters): Promise<{ expenses: ExpenseDocument[]; total: number }> {
    const query: any = { user: new mongoose.Types.ObjectId(userId) };

    // Date range filter
    if (filters.startDate || filters.endDate) {
      query.date = {};
      if (filters.startDate) query.date.$gte = filters.startDate;
      if (filters.endDate) query.date.$lte = filters.endDate;
    }

    // Category filter
    if (filters.category) {
      query.category = filters.category;
    }

    // Payment method filter
    if (filters.paymentMethod) {
      query.paymentMethod = filters.paymentMethod;
    }

    // Search query (text search in notes or tags)
    if (filters.search) {
      query.$or = [
        { notes: { $regex: filters.search, $options: 'i' } },
        { tags: { $regex: filters.search, $options: 'i' } },
        { category: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const total = await ExpenseModel.countDocuments(query);

    // Sorting options
    const sortBy = filters.sortBy || 'date';
    const sortOrder = filters.sortOrder === 'asc' ? 1 : -1;
    const sort: any = { [sortBy]: sortOrder };

    // Pagination options
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const expenses = await ExpenseModel.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .exec();

    return { expenses, total };
  }

  async create(expenseData: Partial<ExpenseDocument>): Promise<ExpenseDocument> {
    const expense = new ExpenseModel(expenseData);
    return expense.save();
  }

  async update(id: string, userId: string, updateData: Partial<ExpenseDocument>): Promise<ExpenseDocument | null> {
    return ExpenseModel.findOneAndUpdate(
      { _id: id, user: new mongoose.Types.ObjectId(userId) },
      updateData,
      { new: true, runValidators: true }
    ).exec();
  }

  async delete(id: string, userId: string): Promise<ExpenseDocument | null> {
    return ExpenseModel.findOneAndDelete({ _id: id, user: new mongoose.Types.ObjectId(userId) }).exec();
  }

  async sumAmountByUserId(userId: string, startDate?: Date, endDate?: Date): Promise<number> {
    const match: any = { user: new mongoose.Types.ObjectId(userId) };
    if (startDate || endDate) {
      match.date = {};
      if (startDate) match.date.$gte = startDate;
      if (endDate) match.date.$lte = endDate;
    }

    const result = await ExpenseModel.aggregate([
      { $match: match },
      { $group: { _id: null, totalAmount: { $sum: '$amount' } } },
    ]).exec();

    return result.length > 0 ? result[0].totalAmount : 0;
  }
}

export default ExpenseRepository;
