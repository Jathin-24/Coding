// backend/routes/code.js
const express = require('express');
const Code = require('../models/Code');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// SAVE/UPDATE CODE
router.post('/save', authMiddleware, async (req, res) => {
  try {
    const { id, title, html, css, javascript, description, isPublic } = req.body;

    const codeData = {
      userId: req.userId,
      title: title || 'Untitled',
      html: html || '',
      css: css || '',
      javascript: javascript || '',
      description: description || '',
      isPublic: isPublic || false,
      updatedAt: new Date()
    };

    let code;
    if (id) {
      // Update existing
      code = await Code.findByIdAndUpdate(id, codeData, { new: true });
      if (!code || code.userId.toString() !== req.userId) {
        return res.status(403).json({ error: 'Unauthorized' });
      }
    } else {
      // Create new
      code = new Code(codeData);
      await code.save();
      // Increment user's code count
      await User.findByIdAndUpdate(req.userId, { $inc: { totalCodeSnippets: 1 } });
    }

    res.json({
      message: 'Code saved successfully',
      code
    });
  } catch (error) {
    console.error('Save error:', error);
    res.status(500).json({ error: error.message || 'Failed to save code' });
  }
});

// GET ALL USER'S CODES
router.get('/my-codes', authMiddleware, async (req, res) => {
  try {
    const codes = await Code.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select('-html -css -javascript'); // Exclude large fields for list view

    res.json(codes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch codes' });
  }
});

// GET SINGLE CODE
router.get('/:id', async (req, res) => {
  try {
    const code = await Code.findById(req.params.id);
    
    if (!code) {
      return res.status(404).json({ error: 'Code not found' });
    }

    // Check if user owns it or it's public
    if (code.userId.toString() !== req.userId && !code.isPublic) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Increment view count if public
    if (code.isPublic) {
      code.viewCount += 1;
      await code.save();
    }

    res.json(code);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch code' });
  }
});

// DELETE CODE
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const code = await Code.findById(req.params.id);

    if (!code) {
      return res.status(404).json({ error: 'Code not found' });
    }

    if (code.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await Code.findByIdAndDelete(req.params.id);
    await User.findByIdAndUpdate(req.userId, { $inc: { totalCodeSnippets: -1 } });

    res.json({ message: 'Code deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete code' });
  }
});

// GET PUBLIC CODES (for gallery)
router.get('/public/gallery', async (req, res) => {
  try {
    const codes = await Code.find({ isPublic: true })
      .sort({ viewCount: -1 })
      .limit(20)
      .select('-html -css -javascript');

    res.json(codes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch public codes' });
  }
});

// DUPLICATE CODE
router.post('/:id/duplicate', authMiddleware, async (req, res) => {
  try {
    const originalCode = await Code.findById(req.params.id);

    if (!originalCode) {
      return res.status(404).json({ error: 'Code not found' });
    }

    const duplicatedCode = new Code({
      userId: req.userId,
      title: originalCode.title + ' (Copy)',
      html: originalCode.html,
      css: originalCode.css,
      javascript: originalCode.javascript,
      description: originalCode.description,
      isPublic: false
    });

    await duplicatedCode.save();
    await User.findByIdAndUpdate(req.userId, { $inc: { totalCodeSnippets: 1 } });

    res.json({
      message: 'Code duplicated successfully',
      code: duplicatedCode
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to duplicate code' });
  }
});

module.exports = router;
