import { BudgetRepository } from './budget.repository.js';
import { BudgetDocument } from './budget.model.js';
import { NotFoundError } from '../../utils/errors.js';

const budgetRepository = new BudgetRepository();

export class BudgetService {
  async getBudgets(userId: string): Promise<BudgetDocument[]> {
    return budgetRepository.findByUserId(userId);
  }

  async createBudget(userId: string, budgetData: Partial<BudgetDocument>): Promise<BudgetDocument> {
    // Check if budget already exists for this scope/category/period
    const existing = await budgetRepository.findByCategoryAndPeriod(
      userId,
      budgetData.category || null,
      budgetData.period || 'MONTHLY'
    );

    if (existing) {
      // Overwrite/update instead of crashing or throwing conflict
      return budgetRepository.update(existing._id.toString(), userId, budgetData) as Promise<BudgetDocument>;
    }

    return budgetRepository.create({
      ...budgetData,
      user: userId as any,
    });
  }

  async updateBudget(id: string, userId: string, updateData: Partial<BudgetDocument>): Promise<BudgetDocument> {
    const budget = await budgetRepository.findById(id);
    if (!budget || budget.user.toString() !== userId) {
      throw new NotFoundError('Budget config not found');
    }

    const updated = await budgetRepository.update(id, userId, updateData);
    if (!updated) {
      throw new NotFoundError('Budget config update failed');
    }
    return updated;
  }

  async deleteBudget(id: string, userId: string): Promise<BudgetDocument> {
    const budget = await budgetRepository.findById(id);
    if (!budget || budget.user.toString() !== userId) {
      throw new NotFoundError('Budget config not found');
    }

    const deleted = await budgetRepository.delete(id, userId);
    if (!deleted) {
      throw new NotFoundError('Budget config deletion failed');
    }
    return deleted;
  }
}

export default BudgetService;
