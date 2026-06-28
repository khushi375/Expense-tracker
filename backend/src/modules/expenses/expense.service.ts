import { ExpenseRepository } from './expense.repository.js';
import { BudgetRepository } from '../budgets/budget.repository.js';
import { NotificationRepository } from '../notifications/notification.repository.js';
import { ExpenseDocument } from './expense.model.js';
import { NotFoundError } from '../../utils/errors.js';

const expenseRepository = new ExpenseRepository();
const budgetRepository = new BudgetRepository();
const notificationRepository = new NotificationRepository();

export class ExpenseService {
  async getExpenses(userId: string, filters: any): Promise<{ expenses: ExpenseDocument[]; total: number }> {
    return expenseRepository.findByUserId(userId, filters);
  }

  async getExpenseById(id: string, userId: string): Promise<ExpenseDocument> {
    const expense = await expenseRepository.findById(id);
    if (!expense || expense.user.toString() !== userId) {
      throw new NotFoundError('Expense transaction not found');
    }
    return expense;
  }

  async createExpense(userId: string, expenseData: Partial<ExpenseDocument>): Promise<ExpenseDocument> {
    const expense = await expenseRepository.create({
      ...expenseData,
      user: userId as any,
    });

    // Run background budget checks
    this.checkBudgetAlerts(userId, expense.category, expense.amount).catch((err) =>
      console.error('Budget threshold audit check failed:', err)
    );

    return expense;
  }

  async updateExpense(id: string, userId: string, updateData: Partial<ExpenseDocument>): Promise<ExpenseDocument> {
    const expense = await expenseRepository.findById(id);
    if (!expense || expense.user.toString() !== userId) {
      throw new NotFoundError('Expense transaction not found');
    }

    const updated = await expenseRepository.update(id, userId, updateData);
    if (!updated) {
      throw new NotFoundError('Expense transaction update failed');
    }

    // Run budget checks on modification as well
    if (updateData.amount || updateData.category) {
      this.checkBudgetAlerts(userId, updated.category, 0).catch((err) =>
        console.error('Budget threshold audit check failed:', err)
      );
    }

    return updated;
  }

  async deleteExpense(id: string, userId: string): Promise<ExpenseDocument> {
    const expense = await expenseRepository.findById(id);
    if (!expense || expense.user.toString() !== userId) {
      throw new NotFoundError('Expense transaction not found');
    }

    const deleted = await expenseRepository.delete(id, userId);
    if (!deleted) {
      throw new NotFoundError('Expense transaction deletion failed');
    }
    return deleted;
  }

  private async checkBudgetAlerts(userId: string, category: string, newAmount: number): Promise<void> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    // Fetch budget settings
    // 1. Fetch category-specific budget
    let budget = await budgetRepository.findByCategoryAndPeriod(userId, category, 'MONTHLY');
    
    // 2. Fall back to overall monthly budget
    if (!budget) {
      budget = await budgetRepository.findByCategoryAndPeriod(userId, null, 'MONTHLY');
    }

    if (!budget) return;

    // Calculate sum of expenses for this month in that category (or overall if budget is overall)
    const matchCategory = budget.category ? category : undefined;
    const currentSpend = await expenseRepository.sumAmountByUserId(userId, startOfMonth, endOfMonth);

    const ratio = currentSpend / budget.amount;
    if (ratio >= budget.alertThreshold) {
      const percent = Math.round(ratio * 100);
      const budgetName = budget.category ? `your '${budget.category}' budget` : 'your overall monthly budget';
      
      await notificationRepository.create({
        user: userId as any,
        title: 'Budget Alert Triggered ⚠️',
        message: `You have consumed ${percent}% of ${budgetName} (Spent ${currentSpend} of ${budget.amount} ${budget.currency}).`,
        type: 'WARNING',
        read: false,
      });
    }
  }
}

export default ExpenseService;
