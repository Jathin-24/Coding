// backend/models/Code.js
const mongoose = require('mongoose');

const codeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    default: 'Untitled',
    trim: true
  },
  html: {
    type: String,
    default: ''
  },
  css: {
    type: String,
    default: ''
  },
  javascript: {
    type: String,
    default: ''
  },
  language: {
    type: String,
    enum: ['html', 'css', 'javascript'],
    default: 'html'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  description: {
    type: String,
    default: ''
  },
  tags: [String],
  viewCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Index for faster queries
codeSchema.index({ userId: 1, createdAt: -1 });
codeSchema.index({ isPublic: 1, viewCount: -1 });

module.exports = mongoose.model('Code', codeSchema);
