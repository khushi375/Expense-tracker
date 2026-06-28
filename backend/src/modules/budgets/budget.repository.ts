import BudgetModel, { BudgetDocument } from './budget.model.js';
import mongoose from 'mongoose';

export class BudgetRepository {
  async findById(id: string): Promise<BudgetDocument | null> {
    return BudgetModel.findById(id).exec();
  }

  async findByUserId(userId: string): Promise<BudgetDocument[]> {
    return BudgetModel.find({ user: new mongoose.Types.ObjectId(userId) }).exec();
  }

  async findByCategoryAndPeriod(userId: string, category: string | null, period: 'WEEKLY' | 'MONTHLY'): Promise<BudgetDocument | null> {
    return BudgetModel.findOne({
      user: new mongoose.Types.ObjectId(userId),
      category,
      period,
    }).exec();
  }

  async create(budgetData: Partial<BudgetDocument>): Promise<BudgetDocument> {
    const budget = new BudgetModel(budgetData);
    return budget.save();
  }

  async update(id: string, userId: string, updateData: Partial<BudgetDocument>): Promise<BudgetDocument | null> {
    return BudgetModel.findOneAndUpdate(
      { _id: id, user: new mongoose.Types.ObjectId(userId) },
      updateData,
      { new: true, runValidators: true }
    ).exec();
  }

  async delete(id: string, userId: string): Promise<BudgetDocument | null> {
    return BudgetModel.findOneAndDelete({ _id: id, user: new mongoose.Types.ObjectId(userId) }).exec();
  }
}

export default BudgetRepository;
