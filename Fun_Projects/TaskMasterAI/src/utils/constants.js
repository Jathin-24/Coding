// src/utils/constants.js

export const PRIORITIES = {
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
};

export const CATEGORIES = {
  WORK: 'work',
  PERSONAL: 'personal',
  HEALTH: 'health',
  SHOPPING: 'shopping',
  FINANCE: 'finance',
  EDUCATION: 'education',
  SOCIAL: 'social',
  OTHER: 'other',
};

export const CATEGORY_LABELS = {
  work: 'Work',
  personal: 'Personal',
  health: 'Health',
  shopping: 'Shopping',
  finance: 'Finance',
  education: 'Education',
  social: 'Social',
  other: 'Other',
};

export const PRIORITY_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const TASK_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  OVERDUE: 'overdue',
};

export const NOTIFICATION_TYPES = {
  TASK_REMINDER: 'task_reminder',
  DEADLINE_WARNING: 'deadline_warning',
  DAILY_SUMMARY: 'daily_summary',
  LOCATION_REMINDER: 'location_reminder',
  MORNING_BRIEFING: 'morning_briefing',
};

export const SYNC_STATUS = {
  SYNCED: 'synced',
  PENDING: 'pending',
  ERROR: 'error',
};

export const AI_FEATURES = {
  AUTO_CATEGORIZE: 'auto_categorize',
  SMART_SCHEDULE: 'smart_schedule',
  TASK_BREAKDOWN: 'task_breakdown',
  NATURAL_LANGUAGE: 'natural_language',
  PRODUCTIVITY_INSIGHTS: 'productivity_insights',
};

// API Configuration
export const API_CONFIG = {
  GEMINI_API_KEY: 'YOUR_GEMINI_API_KEY', // Replace with your key
  SUPABASE_URL: 'YOUR_SUPABASE_URL', // Replace with your URL
  SUPABASE_ANON_KEY: 'YOUR_SUPABASE_KEY', // Replace with your key
};

// Time Constants
export const TIME_BLOCKS = {
  MORNING: { start: 6, end: 12, label: 'Morning' },
  AFTERNOON: { start: 12, end: 17, label: 'Afternoon' },
  EVENING: { start: 17, end: 21, label: 'Evening' },
  NIGHT: { start: 21, end: 24, label: 'Night' },
};

export const DEFAULT_TASK_DURATION = 30; // minutes
export const BREAK_DURATION = 5; // minutes
export const SYNC_INTERVAL = 300000; // 5 minutes in milliseconds

// Storage Keys
export const STORAGE_KEYS = {
  THEME: '@theme',
  USER_PREFERENCES: '@user_preferences',
  LAST_SYNC: '@last_sync',
  ONBOARDING_COMPLETE: '@onboarding_complete',
};