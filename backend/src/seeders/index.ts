import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { seedCategories } from './categories.js';
import { seedDemoData } from './demo.js';
import { logger } from '../config/logger.js';

const runAllSeeders = async (): Promise<void> => {
  try {
    logger.info('Starting full database seed operation...');
    
    // Seed system default categories
    await seedCategories();
    
    // Seed Guest Recruiter demo workspace logs
    await seedDemoData();
    
    logger.info('Full database seed operation finished successfully.');
  } catch (error: any) {
    logger.error(`Full database seed operation failed: ${error.message}`);
    process.exit(1);
  }
};

connectDatabase()
  .then(runAllSeeders)
  .finally(disconnectDatabase);
