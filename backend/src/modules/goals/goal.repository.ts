import GoalModel, { GoalDocument } from './goal.model.js';
import mongoose from 'mongoose';

export class GoalRepository {
  async findById(id: string): Promise<GoalDocument | null> {
    return GoalModel.findById(id).exec();
  }

  async findByUserId(userId: string): Promise<GoalDocument[]> {
    return GoalModel.find({ user: new mongoose.Types.ObjectId(userId) })
      .sort({ deadline: 1 })
      .exec();
  }

  async create(goalData: Partial<GoalDocument>): Promise<GoalDocument> {
    const goal = new GoalModel(goalData);
    return goal.save();
  }

  async update(id: string, userId: string, updateData: Partial<GoalDocument>): Promise<GoalDocument | null> {
    return GoalModel.findOneAndUpdate(
      { _id: id, user: new mongoose.Types.ObjectId(userId) },
      updateData,
      { new: true, runValidators: true }
    ).exec();
  }

  async delete(id: string, userId: string): Promise<GoalDocument | null> {
    return GoalModel.findOneAndDelete({ _id: id, user: new mongoose.Types.ObjectId(userId) }).exec();
  }
}

export default GoalRepository;
