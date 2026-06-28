import { IncomeRepository } from './income.repository.js';
import { IncomeDocument } from './income.model.js';
import { NotFoundError } from '../../utils/errors.js';

const incomeRepository = new IncomeRepository();

export class IncomeService {
  async getIncomes(userId: string, filters: any): Promise<{ incomes: IncomeDocument[]; total: number }> {
    return incomeRepository.findByUserId(userId, filters);
  }

  async getIncomeById(id: string, userId: string): Promise<IncomeDocument> {
    const income = await incomeRepository.findById(id);
    if (!income || income.user.toString() !== userId) {
      throw new NotFoundError('Income transaction not found');
    }
    return income;
  }

  async createIncome(userId: string, incomeData: Partial<IncomeDocument>): Promise<IncomeDocument> {
    return incomeRepository.create({
      ...incomeData,
      user: userId as any,
    });
  }

  async updateIncome(id: string, userId: string, updateData: Partial<IncomeDocument>): Promise<IncomeDocument> {
    const income = await incomeRepository.findById(id);
    if (!income || income.user.toString() !== userId) {
      throw new NotFoundError('Income transaction not found');
    }

    const updated = await incomeRepository.update(id, userId, updateData);
    if (!updated) {
      throw new NotFoundError('Income transaction update failed');
    }
    return updated;
  }

  async deleteIncome(id: string, userId: string): Promise<IncomeDocument> {
    const income = await incomeRepository.findById(id);
    if (!income || income.user.toString() !== userId) {
      throw new NotFoundError('Income transaction not found');
    }

    const deleted = await incomeRepository.delete(id, userId);
    if (!deleted) {
      throw new NotFoundError('Income transaction deletion failed');
    }
    return deleted;
  }
}

export default IncomeService;
