import IncomeModel, { IncomeDocument } from './income.model.js';
import mongoose from 'mongoose';

interface IncomeFilters {
  startDate?: Date;
  endDate?: Date;
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export class IncomeRepository {
  async findById(id: string): Promise<IncomeDocument | null> {
    return IncomeModel.findById(id).exec();
  }

  async findByUserId(userId: string, filters: IncomeFilters): Promise<{ incomes: IncomeDocument[]; total: number }> {
    const query: any = { user: new mongoose.Types.ObjectId(userId) };

    if (filters.startDate || filters.endDate) {
      query.date = {};
      if (filters.startDate) query.date.$gte = filters.startDate;
      if (filters.endDate) query.date.$lte = filters.endDate;
    }

    if (filters.category) {
      query.category = filters.category;
    }

    if (filters.search) {
      query.$or = [
        { notes: { $regex: filters.search, $options: 'i' } },
        { category: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const total = await IncomeModel.countDocuments(query);

    const sortBy = filters.sortBy || 'date';
    const sortOrder = filters.sortOrder === 'asc' ? 1 : -1;
    const sort: any = { [sortBy]: sortOrder };

    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const incomes = await IncomeModel.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .exec();

    return { incomes, total };
  }

  async create(incomeData: Partial<IncomeDocument>): Promise<IncomeDocument> {
    const income = new IncomeModel(incomeData);
    return income.save();
  }

  async update(id: string, userId: string, updateData: Partial<IncomeDocument>): Promise<IncomeDocument | null> {
    return IncomeModel.findOneAndUpdate(
      { _id: id, user: new mongoose.Types.ObjectId(userId) },
      updateData,
      { new: true, runValidators: true }
    ).exec();
  }

  async delete(id: string, userId: string): Promise<IncomeDocument | null> {
    return IncomeModel.findOneAndDelete({ _id: id, user: new mongoose.Types.ObjectId(userId) }).exec();
  }

  async sumAmountByUserId(userId: string, startDate?: Date, endDate?: Date): Promise<number> {
    const match: any = { user: new mongoose.Types.ObjectId(userId) };
    if (startDate || endDate) {
      match.date = {};
      if (startDate) match.date.$gte = startDate;
      if (endDate) match.date.$lte = endDate;
    }

    const result = await IncomeModel.aggregate([
      { $match: match },
      { $group: { _id: null, totalAmount: { $sum: '$amount' } } },
    ]).exec();

    return result.length > 0 ? result[0].totalAmount : 0;
  }
}

export default IncomeRepository;
