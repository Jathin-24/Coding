// CloudVault - Application Configuration
import dotenv from 'dotenv';
import { AppConfig } from '../types';

// Load environment variables
dotenv.config();

const config: AppConfig = {
  // Server Configuration
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // JWT Configuration
  jwtSecret: process.env.JWT_SECRET || 'fallback-jwt-secret',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'fallback-refresh-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  
  // Encryption
  encryptionKey: process.env.ENCRYPTION_KEY || 'fallback-encryption-key',
  
  // Frontend URL
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  
  // File Upload Limits
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '104857600', 10), // 100MB
  maxFilesPerRequest: parseInt(process.env.MAX_FILES_PER_REQUEST || '10', 10),
  
  // Rate Limiting
  rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW || '15', 10), // minutes
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  
  // Logging
  logLevel: process.env.LOG_LEVEL || 'info',
  
  // Email Configuration
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.FROM_EMAIL || 'noreply@cloudvault.com',
    fromName: process.env.FROM_NAME || 'CloudVault',
  },
  
  // Storage Configuration
  storage: {
    provider: (process.env.STORAGE_PROVIDER as 'local' | 's3') || 'local',
    local: {
      uploadPath: './uploads',
    },
    s3: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      region: process.env.AWS_REGION || 'us-east-1',
      bucket: process.env.AWS_S3_BUCKET || 'cloudvault-files',
    },
  },
  
  // Redis Configuration (optional)
  redis: process.env.REDIS_URL
    ? {
        url: process.env.REDIS_URL,
      }
    : undefined,
  
  // Stripe Configuration (optional)
  stripe: process.env.STRIPE_SECRET_KEY
    ? {
        secretKey: process.env.STRIPE_SECRET_KEY,
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
      }
    : undefined,
  
  // OpenAI Configuration (optional)
  openai: process.env.OPENAI_API_KEY
    ? {
        apiKey: process.env.OPENAI_API_KEY,
      }
    : undefined,
};

// Validation
const requiredEnvVars = [
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
  'DATABASE_URL',
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

// Log configuration in development
if (config.nodeEnv === 'development') {
  console.log('🔧 Configuration loaded:');
  console.log(`   - Environment: ${config.nodeEnv}`);
  console.log(`   - Port: ${config.port}`);
  console.log(`   - Storage: ${config.storage.provider}`);
  console.log(`   - Redis: ${config.redis ? 'Enabled' : 'Disabled'}`);
  console.log(`   - Stripe: ${config.stripe ? 'Enabled' : 'Disabled'}`);
  console.log(`   - OpenAI: ${config.openai ? 'Enabled' : 'Disabled'}`);
}

export default config;
