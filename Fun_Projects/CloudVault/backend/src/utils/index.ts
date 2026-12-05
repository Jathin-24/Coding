// CloudVault - Utility Functions
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs/promises';
import { JwtPayload, FileCategory } from '@/types';
import config from '@/config/config';

// ================================
// Password Utilities
// ================================

export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

export const comparePassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword);
};

// ================================
// JWT Utilities
// ================================

export const generateAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
    issuer: 'cloudvault',
    audience: 'cloudvault-users',
  });
};

export const generateRefreshToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, config.jwtRefreshSecret, {
    expiresIn: config.jwtRefreshExpiresIn,
    issuer: 'cloudvault',
    audience: 'cloudvault-users',
  });
};

export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, config.jwtSecret, {
    issuer: 'cloudvault',
    audience: 'cloudvault-users',
  }) as JwtPayload;
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(token, config.jwtRefreshSecret, {
    issuer: 'cloudvault',
    audience: 'cloudvault-users',
  }) as JwtPayload;
};

// ================================
// File Utilities
// ================================

export const generateUniqueFilename = (originalName: string): string => {
  const timestamp = Date.now();
  const random = crypto.randomBytes(8).toString('hex');
  const extension = path.extname(originalName);
  const baseName = path.basename(originalName, extension);
  
  return `${timestamp}-${random}-${baseName}${extension}`;
};

export const getFileCategory = (mimeType: string): FileCategory => {
  if (mimeType.startsWith('image/')) return 'IMAGE';
  if (mimeType.startsWith('video/')) return 'VIDEO';
  if (mimeType.startsWith('audio/')) return 'AUDIO';
  if (mimeType === 'application/pdf') return 'PDF';
  
  if (mimeType.includes('document') || 
      mimeType.includes('text') ||
      mimeType === 'application/rtf' ||
      mimeType.includes('officedocument.wordprocessing')) {
    return 'DOCUMENT';
  }
  
  if (mimeType.includes('sheet') ||
      mimeType.includes('excel') ||
      mimeType === 'text/csv') {
    return 'SPREADSHEET';
  }
  
  if (mimeType.includes('presentation') ||
      mimeType.includes('powerpoint')) {
    return 'PRESENTATION';
  }
  
  if (mimeType.includes('zip') ||
      mimeType.includes('rar') ||
      mimeType.includes('tar') ||
      mimeType.includes('gzip') ||
      mimeType === 'application/x-7z-compressed') {
    return 'ARCHIVE';
  }
  
  if (mimeType.includes('javascript') ||
      mimeType.includes('json') ||
      mimeType.includes('xml') ||
      mimeType === 'text/html' ||
      mimeType === 'text/css' ||
      mimeType.startsWith('text/')) {
    return 'CODE';
  }
  
  return 'OTHER';
};

export const calculateFileChecksum = async (filePath: string): Promise<string> => {
  const data = await fs.readFile(filePath);
  return crypto.createHash('sha256').update(data).digest('hex');
};

export const ensureDirectoryExists = async (dirPath: string): Promise<void> => {
  try {
    await fs.access(dirPath);
  } catch {
    await fs.mkdir(dirPath, { recursive: true });
  }
};

// ================================
// Validation Utilities
// ================================

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidPassword = (password: string): boolean => {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

export const sanitizeFilename = (filename: string): string => {
  // Remove or replace invalid characters
  return filename
    .replace(/[<>:"/\\|?*]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .trim();
};

// ================================
// Encryption Utilities
// ================================

export const encrypt = (text: string): string => {
  const algorithm = 'aes-256-cbc';
  const key = crypto.scryptSync(config.encryptionKey, 'salt', 32);
  const iv = crypto.randomBytes(16);
  
  const cipher = crypto.createCipher(algorithm, key);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  return iv.toString('hex') + ':' + encrypted;
};

export const decrypt = (encryptedText: string): string => {
  const algorithm = 'aes-256-cbc';
  const key = crypto.scryptSync(config.encryptionKey, 'salt', 32);
  
  const textParts = encryptedText.split(':');
  const iv = Buffer.from(textParts.shift()!, 'hex');
  const encrypted = textParts.join(':');
  
  const decipher = crypto.createDecipher(algorithm, key);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
};

// ================================
// Token Generation
// ================================

export const generateSecureToken = (length: number = 32): string => {
  return crypto.randomBytes(length).toString('hex');
};

export const generateShareToken = (): string => {
  return generateSecureToken(16);
};

export const generateApiKey = (): string => {
  const prefix = 'cv_';
  const key = generateSecureToken(32);
  return prefix + key;
};

// ================================
// Data Formatting
// ================================

export const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

// ================================
// Path Utilities
// ================================

export const buildFolderPath = (parentPath: string, folderName: string): string => {
  if (!parentPath || parentPath === '/') {
    return `/${folderName}`;
  }
  return `${parentPath}/${folderName}`;
};

export const normalizePath = (path: string): string => {
  return path.replace(/\/+/g, '/').replace(/\/$/, '') || '/';
};

// ================================
// Error Utilities
// ================================

export const createError = (message: string, statusCode: number = 500, details?: any) => {
  const error = new Error(message) as any;
  error.statusCode = statusCode;
  error.details = details;
  return error;
};

// ================================
// Pagination Utilities
// ================================

export interface PaginationOptions {
  page: number;
  limit: number;
}

export interface PaginationResult {
  skip: number;
  take: number;
  page: number;
  limit: number;
}

export const calculatePagination = (page: number = 1, limit: number = 20): PaginationResult => {
  const normalizedPage = Math.max(1, page);
  const normalizedLimit = Math.min(Math.max(1, limit), 100); // Max 100 items per page
  
  return {
    skip: (normalizedPage - 1) * normalizedLimit,
    take: normalizedLimit,
    page: normalizedPage,
    limit: normalizedLimit,
  };
};

export const buildPaginationInfo = (page: number, limit: number, total: number) => {
  return {
    page,
    limit,
    total,
    pages: Math.ceil(total / limit),
    hasNext: page * limit < total,
    hasPrev: page > 1,
  };
};

// ================================
// Search Utilities
// ================================

export const buildSearchQuery = (query: string) => {
  if (!query) return {};
  
  const searchTerms = query.trim().split(' ').filter(term => term.length > 0);
  
  return {
    OR: [
      {
        name: {
          contains: query,
          mode: 'insensitive' as const,
        },
      },
      {
        originalName: {
          contains: query,
          mode: 'insensitive' as const,
        },
      },
      {
        tags: {
          hasSome: searchTerms,
        },
      },
      {
        aiTags: {
          hasSome: searchTerms,
        },
      },
      {
        aiDescription: {
          contains: query,
          mode: 'insensitive' as const,
        },
      },
    ],
  };
};
