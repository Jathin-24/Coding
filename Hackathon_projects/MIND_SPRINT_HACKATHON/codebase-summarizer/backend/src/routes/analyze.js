// backend/src/routes/analyze.js

const express = require('express');
const router = express.Router();
const ProviderFactory = require('../providers');
const FileService = require('../services/fileService');
const GitHubService = require('../services/githubService');

const fileService = new FileService();
const githubService = new GitHubService();

/**
 * POST /api/analyze/local
 * Analyze a local project directory
 */
router.post('/local', async (req, res) => {
  try {
    const { projectPath, provider = 'gemini' } = req.body;

    // Validate input
    if (!projectPath) {
      return res.status(400).json({ 
        error: 'Project path is required' 
      });
    }

    // Get API key from environment
    const apiKey = getApiKey(provider);
    if (!apiKey) {
      return res.status(500).json({ 
        error: `${provider} API key not configured` 
      });
    }

    // Create AI provider
    const aiProvider = ProviderFactory.createProvider(provider, apiKey);

    // Send progress updates via Server-Sent Events (optional)
    res.setHeader('Content-Type', 'application/json');

    // Analyze project
    const result = await fileService.analyzeProject(
      projectPath,
      aiProvider,
      (progress) => {
        // Could implement SSE here for real-time progress
        console.log(`Progress: ${progress.current}/${progress.total} - ${progress.file}`);
      }
    );

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Local analysis error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/analyze/github
 * Analyze a GitHub repository
 */
router.post('/github', async (req, res) => {
  try {
    const { githubUrl, provider = 'gemini' } = req.body;

    // Validate input
    if (!githubUrl) {
      return res.status(400).json({ 
        error: 'GitHub URL is required' 
      });
    }

    if (!githubService.validateGitHubUrl(githubUrl)) {
      return res.status(400).json({ 
        error: 'Invalid GitHub URL format' 
      });
    }

    // Get API key
    const apiKey = getApiKey(provider);
    if (!apiKey) {
      return res.status(500).json({ 
        error: `${provider} API key not configured` 
      });
    }

    // Create AI provider
    const aiProvider = ProviderFactory.createProvider(provider, apiKey);

    res.setHeader('Content-Type', 'application/json');

    // Analyze GitHub repository
    const result = await githubService.analyzeRepository(
      githubUrl,
      aiProvider,
      fileService,
      (progress) => {
        console.log(`Stage: ${progress.stage} - ${progress.message}`);
      }
    );

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('GitHub analysis error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/analyze/stats/:type
 * Get project statistics
 */
router.get('/stats/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const { path: projectPath } = req.query;

    if (type === 'local') {
      if (!projectPath) {
        return res.status(400).json({ error: 'Project path is required' });
      }

      const stats = await fileService.getProjectStats(projectPath);
      res.json({ success: true, data: stats });
    } else {
      res.status(400).json({ error: 'Invalid type' });
    }

  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/analyze/providers
 * Get available AI providers
 */
router.get('/providers', (req, res) => {
  const providers = [
    { 
      id: 'gemini', 
      name: 'Google Gemini', 
      available: !!process.env.GEMINI_API_KEY 
    },
    { 
      id: 'claude', 
      name: 'Anthropic Claude', 
      available: !!process.env.CLAUDE_API_KEY 
    },
    { 
      id: 'openai', 
      name: 'OpenAI GPT', 
      available: !!process.env.OPENAI_API_KEY 
    }
  ];

  res.json({
    success: true,
    data: providers
  });
});

/**
 * Helper function to get API key based on provider
 */
function getApiKey(provider) {
  const keyMap = {
    'gemini': process.env.GEMINI_API_KEY,
    'claude': process.env.CLAUDE_API_KEY,
    'openai': process.env.OPENAI_API_KEY
  };

  return keyMap[provider.toLowerCase()];
}

module.exports = router;