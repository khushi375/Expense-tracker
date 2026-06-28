import { GoalRepository } from './goal.repository.js';
import { NotificationRepository } from '../notifications/notification.repository.js';
import { GoalDocument } from './goal.model.js';
import { NotFoundError } from '../../utils/errors.js';

const goalRepository = new GoalRepository();
const notificationRepository = new NotificationRepository();

export class GoalService {
  async getGoals(userId: string): Promise<GoalDocument[]> {
    return goalRepository.findByUserId(userId);
  }

  async createGoal(userId: string, goalData: Partial<GoalDocument>): Promise<GoalDocument> {
    const goal = await goalRepository.create({
      ...goalData,
      user: userId as any,
    });
    return goal;
  }

  async updateGoal(id: string, userId: string, updateData: Partial<GoalDocument>): Promise<GoalDocument> {
    const goal = await goalRepository.findById(id);
    if (!goal || goal.user.toString() !== userId) {
      throw new NotFoundError('Goal item not found');
    }

    // Auto-update milestones status if current amount changes
    if (updateData.currentAmount !== undefined) {
      const currentVal = updateData.currentAmount;
      const targetVal = updateData.targetAmount || goal.targetAmount;
      
      // Auto-check sub-milestones
      if (updateData.milestones) {
        updateData.milestones = updateData.milestones.map((milestone: any) => ({
          ...milestone,
          isCompleted: currentVal >= milestone.amount,
        }));
      } else if (goal.milestones) {
        updateData.milestones = goal.milestones.map((milestone: any) => ({
          name: milestone.name,
          amount: milestone.amount,
          isCompleted: currentVal >= milestone.amount,
        }));
      }

      // Check if target is fully met
      if (currentVal >= targetVal && goal.currentAmount < goal.targetAmount) {
        await notificationRepository.create({
          user: userId as any,
          title: 'Goal Target Completed! 🎉',
          message: `Congratulations! You saved enough to achieve your goal: '${goal.name}' (${targetVal} ${goal.currency}).`,
          type: 'SUCCESS',
          read: false,
        });
      }
    }

    const updated = await goalRepository.update(id, userId, updateData);
    if (!updated) {
      throw new NotFoundError('Goal item update failed');
    }
    return updated;
  }

  async deleteGoal(id: string, userId: string): Promise<GoalDocument> {
    const goal = await goalRepository.findById(id);
    if (!goal || goal.user.toString() !== userId) {
      throw new NotFoundError('Goal item not found');
    }

    const deleted = await goalRepository.delete(id, userId);
    if (!deleted) {
      throw new NotFoundError('Goal item deletion failed');
    }
    return deleted;
  }
}

export default GoalService;
