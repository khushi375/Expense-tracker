import mongoose from 'mongoose';
import dns from 'dns';
import { env } from './env.js';
import { logger } from './logger.js';

// Fallback to Google DNS to bypass SRV lookup failures on local internet providers
try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch (err: any) {
  logger.warn(`Could not set public DNS fallback: ${err.message}`);
}

export const connectDatabase = async (): Promise<void> => {
  try {
    mongoose.connection.on('connecting', () => {
      logger.info('Connecting to MongoDB Atlas...');
    });

    mongoose.connection.on('connected', () => {
      logger.info('MongoDB Atlas connected successfully.');
    });

    mongoose.connection.on('error', (err) => {
      logger.error(`MongoDB connection error: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB connection disconnected.');
    });

    await mongoose.connect(env.MONGODB_URI);
  } catch (error: any) {
    logger.error(`Failed to establish database connection: ${error.message}`);
    process.exit(1);
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.disconnect();
};
