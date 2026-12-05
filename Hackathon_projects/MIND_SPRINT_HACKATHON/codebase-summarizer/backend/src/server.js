// backend/src/server.js

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const analyzeRoutes = require('./routes/analyze');
const GitHubService = require('./services/githubService');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    providers: {
      gemini: !!process.env.GEMINI_API_KEY,
      claude: !!process.env.CLAUDE_API_KEY,
      openai: !!process.env.OPENAI_API_KEY
    }
  });
});

// API routes
app.use('/api/analyze', analyzeRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Cleanup old repos on startup
const githubService = new GitHubService();
githubService.cleanupOldRepos(24).catch(console.error);

// Start server
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║   Codebase Workflow Summarizer API Server Running       ║
║   Port: ${PORT}                                             ║
║   Environment: ${process.env.NODE_ENV || 'development'}                             ║
╠══════════════════════════════════════════════════════════╣
║   Available Endpoints:                                   ║
║   GET  /health                                           ║
║   GET  /api/analyze/providers                            ║
║   POST /api/analyze/local                                ║
║   POST /api/analyze/github                               ║
║   GET  /api/analyze/stats/:type                          ║
╠══════════════════════════════════════════════════════════╣
║   Configured Providers:                                  ║
║   Gemini: ${process.env.GEMINI_API_KEY ? '✓' : '✗'}                                           ║
║   Claude: ${process.env.CLAUDE_API_KEY ? '✓' : '✗'}                                           ║
║   OpenAI: ${process.env.OPENAI_API_KEY ? '✓' : '✗'}                                           ║
╚══════════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  process.exit(0);
});

module.exports = app;