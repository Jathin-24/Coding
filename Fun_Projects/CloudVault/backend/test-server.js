const express = require('express');
const cors = require('cors');

const app = express();
const port = 5000;

// Enable CORS
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());

// Test routes
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'CloudVault API is running',
    data: {
      timestamp: new Date().toISOString(),
      environment: 'development',
      version: '1.0.0',
    },
  });
});

app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'API test endpoint',
    data: {
      message: 'CloudVault API is working!',
      timestamp: new Date().toISOString(),
    },
  });
});

app.listen(port, () => {
  console.log('🚀 CloudVault Test Server Started!');
  console.log('========================================');
  console.log(`🌐 Server: http://localhost:${port}`);
  console.log(`📊 Health: http://localhost:${port}/health`);
  console.log(`🧪 Test: http://localhost:${port}/api/test`);
  console.log('========================================');
});
