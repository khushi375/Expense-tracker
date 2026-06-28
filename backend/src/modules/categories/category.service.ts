import { CategoryRepository } from './category.repository.js';
import { CategoryDocument } from './category.model.js';
import { ConflictError, NotFoundError } from '../../utils/errors.js';

const categoryRepository = new CategoryRepository();

export class CategoryService {
  async getCategories(userId: string): Promise<CategoryDocument[]> {
    return categoryRepository.findByUserId(userId);
  }

  async createCategory(userId: string, categoryData: Partial<CategoryDocument>): Promise<CategoryDocument> {
    const existing = await categoryRepository.findByNameTypeAndUser(
      categoryData.name || '',
      categoryData.type || 'EXPENSE',
      userId
    );

    if (existing) {
      throw new ConflictError('A category with this name and type already exists');
    }

    return categoryRepository.create({
      ...categoryData,
      isSystem: false,
      user: userId as any,
    });
  }

  async deleteCategory(id: string, userId: string): Promise<CategoryDocument> {
    const deleted = await categoryRepository.delete(id, userId);
    if (!deleted) {
      throw new NotFoundError('Category not found or cannot delete default system category');
    }
    return deleted;
  }
}

export default CategoryService;
