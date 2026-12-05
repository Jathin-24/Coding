// CloudVault - Database Configuration
import { PrismaClient } from '@prisma/client';
import config from './config';

// Create Prisma client with logging configuration
const prisma = new PrismaClient({
  log: config.nodeEnv === 'development' ? ['query', 'info', 'warn', 'error'] : ['warn', 'error'],
  errorFormat: 'pretty',
});

// Database connection handler
let isConnected = false;

export const connectDatabase = async (): Promise<void> => {
  try {
    if (isConnected) {
      console.log('🔗 Database already connected');
      return;
    }

    await prisma.$connect();
    isConnected = true;
    
    console.log('✅ Database connected successfully');
    
    // Test the connection
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Database connection test passed');
    
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    if (config.nodeEnv === 'production') {
      process.exit(1);
    } else {
      console.log('⚠️  Continuing without database in development mode');
    }
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    await prisma.$disconnect();
    isConnected = false;
    console.log('📤 Database disconnected');
  } catch (error) {
    console.error('❌ Error disconnecting from database:', error);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  await disconnectDatabase();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await disconnectDatabase();
  process.exit(0);
});

export { prisma };
export default prisma;
