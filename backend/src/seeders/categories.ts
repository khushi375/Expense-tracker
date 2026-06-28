import { connectDatabase, disconnectDatabase } from '../config/database.js';
import CategoryModel from '../modules/categories/category.model.js';
import { logger } from '../config/logger.js';

const systemCategories = [
  // Income Categories
  { name: 'Salary', type: 'INCOME', color: '#10b981', icon: 'FaWallet', isSystem: true },
  { name: 'Freelance', type: 'INCOME', color: '#3b82f6', icon: 'FaLaptopCode', isSystem: true },
  { name: 'Investments', type: 'INCOME', color: '#6366f1', icon: 'FaChartLine', isSystem: true },
  { name: 'Gifts & Awards', type: 'INCOME', color: '#ec4899', icon: 'FaGift', isSystem: true },
  { name: 'Refunds & Others', type: 'INCOME', color: '#6b7280', icon: 'FaCoins', isSystem: true },
  
  // Expense Categories
  { name: 'Food & Dining', type: 'EXPENSE', color: '#f43f5e', icon: 'FaUtensils', isSystem: true },
  { name: 'Rent & Housing', type: 'EXPENSE', color: '#3b82f6', icon: 'FaHome', isSystem: true },
  { name: 'Utilities', type: 'EXPENSE', color: '#f59e0b', icon: 'FaLightbulb', isSystem: true },
  { name: 'Transportation', type: 'EXPENSE', color: '#10b981', icon: 'FaCar', isSystem: true },
  { name: 'Shopping', type: 'EXPENSE', color: '#ec4899', icon: 'FaShoppingBag', isSystem: true },
  { name: 'Entertainment', type: 'EXPENSE', color: '#a855f7', icon: 'FaFilm', isSystem: true },
  { name: 'Medical & Health', type: 'EXPENSE', color: '#ef4444', icon: 'FaHeartbeat', isSystem: true },
  { name: 'Education', type: 'EXPENSE', color: '#14b8a6', icon: 'FaGraduationCap', isSystem: true },
  { name: 'Travel & Vacation', type: 'EXPENSE', color: '#06b6d4', icon: 'FaPlane', isSystem: true },
  { name: 'Miscellaneous', type: 'EXPENSE', color: '#6b7280', icon: 'FaEllipsisH', isSystem: true },
];

export const seedCategories = async (): Promise<void> => {
  try {
    logger.info('Database seeding process: Categories');
    await CategoryModel.deleteMany({ isSystem: true });
    await CategoryModel.insertMany(systemCategories);
    logger.info('Database seeding complete: Categories');
  } catch (error: any) {
    logger.error(`Error during Category seeding: ${error.message}`);
    throw error;
  }
};

// Check if running directly
const isRunDirectly = process.argv[1] && (
  process.argv[1].endsWith('categories.ts') || 
  process.argv[1].endsWith('categories.js')
);

if (isRunDirectly) {
  connectDatabase()
    .then(seedCategories)
    .catch((err) => logger.error(`Direct run seeding error: ${err.message}`))
    .finally(disconnectDatabase);
}
