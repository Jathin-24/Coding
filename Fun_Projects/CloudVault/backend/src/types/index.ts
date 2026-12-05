// CloudVault - TypeScript Type Definitions
import { Request } from 'express';
import { User, File, Folder, Workspace } from '@prisma/client';

// ================================
// Authentication & Users
// ================================

export interface AuthenticatedRequest extends Request {
  user?: User;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  username?: string;
}

export interface LoginDto {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface JwtPayload {
  userId: string;
  email: string;
  sessionId: string;
}

export interface AuthResponse {
  user: Omit<User, 'passwordHash' | 'twoFactorSecret'>;
  accessToken: string;
  refreshToken: string;
}

// ================================
// File System
// ================================

export interface FileUploadDto {
  name?: string;
  folderId?: string;
  tags?: string[];
  isPublic?: boolean;
}

export interface FileUpdateDto {
  name?: string;
  tags?: string[];
  folderId?: string;
  isPublic?: boolean;
}

export interface FolderCreateDto {
  name: string;
  description?: string;
  parentId?: string;
  color?: string;
  icon?: string;
  tags?: string[];
  autoOrganize?: boolean;
}

export interface FolderUpdateDto {
  name?: string;
  description?: string;
  color?: string;
  icon?: string;
  tags?: string[];
  autoOrganize?: boolean;
}

// ================================
// File Operations
// ================================

export interface FileSearchQuery {
  query?: string;
  category?: string;
  tags?: string[];
  folderId?: string;
  startDate?: string;
  endDate?: string;
  mimeType?: string;
  minSize?: number;
  maxSize?: number;
  page?: number;
  limit?: number;
  sortBy?: 'name' | 'size' | 'uploadedAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface FileListResponse {
  files: File[];
  folders: Folder[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// ================================
// Sharing
// ================================

export interface CreateShareDto {
  fileId?: string;
  folderId?: string;
  permissions: string[];
  password?: string;
  expiresAt?: Date;
  maxDownloads?: number;
}

export interface ShareAccessDto {
  shareToken: string;
  password?: string;
}

// ================================
// Workspace
// ================================

export interface WorkspaceCreateDto {
  name: string;
  description?: string;
  storageLimit?: number;
  memberLimit?: number;
}

export interface WorkspaceUpdateDto {
  name?: string;
  description?: string;
  avatar?: string;
  settings?: any;
}

export interface WorkspaceInviteDto {
  email: string;
  role: 'MEMBER' | 'ADMIN';
  permissions: string[];
}

// ================================
// API Response Types
// ================================

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  errors?: Record<string, string>;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface SortQuery {
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// ================================
// Upload & Storage
// ================================

export interface UploadedFileInfo {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination: string;
  filename: string;
  path: string;
  buffer?: Buffer;
}

export interface StorageConfig {
  provider: 'local' | 's3';
  local?: {
    uploadPath: string;
  };
  s3?: {
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
    bucket: string;
  };
}

// ================================
// AI & ML
// ================================

export interface FileAnalysisResult {
  category?: string;
  tags: string[];
  description?: string;
  ocrText?: string;
  metadata?: Record<string, any>;
}

// ================================
// Notifications
// ================================

export interface NotificationDto {
  type: string;
  title: string;
  message: string;
  data?: any;
}

// ================================
// Analytics
// ================================

export interface StorageStats {
  totalUsed: number;
  totalLimit: number;
  fileCount: number;
  folderCount: number;
  recentActivity: {
    uploads: number;
    downloads: number;
    shares: number;
  };
}

export interface FileStats {
  totalFiles: number;
  totalSize: number;
  categoryCounts: Record<string, number>;
  recentUploads: File[];
  popularFiles: File[];
}

// ================================
// Error Types
// ================================

export interface ValidationError {
  field: string;
  message: string;
}

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// ================================
// Configuration Types
// ================================

export interface AppConfig {
  port: number;
  nodeEnv: string;
  jwtSecret: string;
  jwtRefreshSecret: string;
  jwtExpiresIn: string;
  jwtRefreshExpiresIn: string;
  encryptionKey: string;
  frontendUrl: string;
  maxFileSize: number;
  maxFilesPerRequest: number;
  rateLimitWindow: number;
  rateLimitMaxRequests: number;
  logLevel: string;
  email: {
    host: string;
    port: number;
    user: string;
    pass: string;
    from: string;
    fromName: string;
  };
  storage: StorageConfig;
  redis?: {
    url: string;
  };
  stripe?: {
    secretKey: string;
    webhookSecret: string;
  };
  openai?: {
    apiKey: string;
  };
}
