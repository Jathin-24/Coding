// CloudVault - Main Server Application
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import path from 'path';

// Internal imports
import config from './config/config';
import { connectDatabase } from './config/database';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { ApiResponse } from './types';

// Initialize Express app
const app = express();

// ================================
// Security & Basic Middleware
// ================================

// Security headers
app.use(helmet({
  crossOriginEmbedderPolicy: false, // Allow file serving
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// CORS configuration
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
}));

// Request parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// Request logging
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ================================
// Rate Limiting
// ================================

const limiter = rateLimit({
  windowMs: config.rateLimitWindow * 60 * 1000, // Convert minutes to milliseconds
  max: config.rateLimitMaxRequests,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
    error: 'Rate limit exceeded',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// ================================
// Static File Serving
// ================================

// Serve uploaded files (with authentication middleware later)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ================================
// Health Check
// ================================

app.get('/health', (req, res) => {
  const response: ApiResponse = {
    success: true,
    message: 'CloudVault API is running',
    data: {
      timestamp: new Date().toISOString(),
      environment: config.nodeEnv,
      version: '1.0.0',
    },
  };
  res.json(response);
});

// ================================
// API Routes (to be implemented)
// ================================

// Authentication routes
// app.use('/api/auth', authRoutes);

// User routes
// app.use('/api/users', userRoutes);

// File routes
// app.use('/api/files', fileRoutes);

// Folder routes
// app.use('/api/folders', folderRoutes);

// Share routes
// app.use('/api/shares', shareRoutes);

// Workspace routes
// app.use('/api/workspaces', workspaceRoutes);

// Analytics routes
// app.use('/api/analytics', analyticsRoutes);

// Admin routes
// app.use('/api/admin', adminRoutes);

// ================================
// Temporary API endpoint for testing
// ================================

app.get('/api/test', (req, res) => {
  const response: ApiResponse = {
    success: true,
    message: 'API test endpoint',
    data: {
      message: 'CloudVault API is working!',
      timestamp: new Date().toISOString(),
    },
  };
  res.json(response);
});

// ================================
// Error Handling
// ================================

// 404 handler for undefined routes
app.use('*', notFoundHandler);

// Global error handler
app.use(errorHandler);

// ================================
// Server Startup
// ================================

const startServer = async () => {
  try {
    // Connect to database
    await connectDatabase();

    // Start the server
    app.listen(config.port, () => {
      console.log('🚀 CloudVault Server Started Successfully!');
      console.log('========================================');
      console.log(`🌐 Server: http://localhost:${config.port}`);
      console.log(`📊 Health: http://localhost:${config.port}/health`);
      console.log(`🧪 Test: http://localhost:${config.port}/api/test`);
      console.log(`🔧 Environment: ${config.nodeEnv}`);
      console.log(`💾 Storage: ${config.storage.provider}`);
      console.log('========================================');
      
      if (config.nodeEnv === 'development') {
        console.log('\n📝 Development Notes:');
        console.log('   - API routes will be implemented next');
        console.log('   - Database schema is ready');
        console.log('   - File uploads configured');
        console.log('   - Authentication middleware ready');
        console.log('   - Frontend integration pending');
      }
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  console.error('🚨 Unhandled Promise Rejection:', err.message);
  console.error('Shutting down server...');
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err: Error) => {
  console.error('🚨 Uncaught Exception:', err.message);
  console.error('Shutting down server...');
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n🛑 SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

// Start the server
startServer();
