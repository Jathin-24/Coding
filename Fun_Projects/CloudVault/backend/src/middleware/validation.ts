// CloudVault - Validation Middleware
import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { AppError, ApiResponse } from '@/types';

/**
 * Generic validation middleware factory
 */
export const validate = (schema: Joi.ObjectSchema, property: 'body' | 'query' | 'params' = 'body') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const validationErrors: Record<string, string> = {};
      
      error.details.forEach((detail) => {
        const key = detail.path.join('.');
        validationErrors[key] = detail.message;
      });

      const response: ApiResponse = {
        success: false,
        message: 'Validation failed',
        error: 'Invalid input data',
        errors: validationErrors,
      };

      res.status(400).json(response);
      return;
    }

    // Replace the request property with validated and sanitized data
    req[property] = value;
    next();
  };
};

// ================================
// Common Validation Schemas
// ================================

export const schemas = {
  // Authentication schemas
  register: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
    password: Joi.string()
      .min(8)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/)
      .required()
      .messages({
        'string.min': 'Password must be at least 8 characters long',
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
        'any.required': 'Password is required',
      }),
    firstName: Joi.string().min(2).max(50).optional(),
    lastName: Joi.string().min(2).max(50).optional(),
    username: Joi.string().alphanum().min(3).max(30).optional(),
  }),

  login: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
    password: Joi.string().required().messages({
      'any.required': 'Password is required',
    }),
    rememberMe: Joi.boolean().optional(),
  }),

  forgotPassword: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
  }),

  resetPassword: Joi.object({
    token: Joi.string().required().messages({
      'any.required': 'Reset token is required',
    }),
    password: Joi.string()
      .min(8)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/)
      .required()
      .messages({
        'string.min': 'Password must be at least 8 characters long',
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
        'any.required': 'Password is required',
      }),
  }),

  // File schemas
  fileUpload: Joi.object({
    name: Joi.string().max(255).optional(),
    folderId: Joi.string().uuid().optional(),
    tags: Joi.array().items(Joi.string().max(50)).max(10).optional(),
    isPublic: Joi.boolean().optional(),
  }),

  fileUpdate: Joi.object({
    name: Joi.string().max(255).optional(),
    folderId: Joi.string().uuid().optional().allow(null),
    tags: Joi.array().items(Joi.string().max(50)).max(10).optional(),
    isPublic: Joi.boolean().optional(),
  }),

  // Folder schemas
  folderCreate: Joi.object({
    name: Joi.string().min(1).max(255).required().messages({
      'string.min': 'Folder name cannot be empty',
      'string.max': 'Folder name cannot exceed 255 characters',
      'any.required': 'Folder name is required',
    }),
    description: Joi.string().max(500).optional(),
    parentId: Joi.string().uuid().optional(),
    color: Joi.string().pattern(/^#[0-9A-F]{6}$/i).optional(),
    icon: Joi.string().max(50).optional(),
    tags: Joi.array().items(Joi.string().max(50)).max(10).optional(),
    autoOrganize: Joi.boolean().optional(),
  }),

  folderUpdate: Joi.object({
    name: Joi.string().min(1).max(255).optional(),
    description: Joi.string().max(500).optional().allow(null, ''),
    color: Joi.string().pattern(/^#[0-9A-F]{6}$/i).optional().allow(null),
    icon: Joi.string().max(50).optional().allow(null),
    tags: Joi.array().items(Joi.string().max(50)).max(10).optional(),
    autoOrganize: Joi.boolean().optional(),
  }),

  // Search schemas
  fileSearch: Joi.object({
    query: Joi.string().max(100).optional(),
    category: Joi.string().valid('DOCUMENT', 'IMAGE', 'VIDEO', 'AUDIO', 'ARCHIVE', 'CODE', 'SPREADSHEET', 'PRESENTATION', 'PDF', 'OTHER').optional(),
    tags: Joi.array().items(Joi.string()).optional(),
    folderId: Joi.string().uuid().optional(),
    startDate: Joi.date().iso().optional(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')).optional(),
    mimeType: Joi.string().max(100).optional(),
    minSize: Joi.number().integer().min(0).optional(),
    maxSize: Joi.number().integer().min(Joi.ref('minSize')).optional(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string().valid('name', 'size', 'uploadedAt', 'updatedAt').default('uploadedAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),

  // Share schemas
  createShare: Joi.object({
    fileId: Joi.string().uuid().when('folderId', {
      is: Joi.exist(),
      then: Joi.forbidden(),
      otherwise: Joi.required(),
    }),
    folderId: Joi.string().uuid().when('fileId', {
      is: Joi.exist(),
      then: Joi.forbidden(),
      otherwise: Joi.required(),
    }),
    permissions: Joi.array()
      .items(Joi.string().valid('READ', 'WRITE', 'DELETE', 'SHARE'))
      .min(1)
      .required(),
    password: Joi.string().min(6).max(50).optional(),
    expiresAt: Joi.date().iso().greater('now').optional(),
    maxDownloads: Joi.number().integer().min(1).max(1000).optional(),
  }),

  shareAccess: Joi.object({
    shareToken: Joi.string().required(),
    password: Joi.string().optional(),
  }),

  // Workspace schemas
  workspaceCreate: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    description: Joi.string().max(500).optional(),
    storageLimit: Joi.number().integer().min(1024 * 1024).optional(), // Min 1MB
    memberLimit: Joi.number().integer().min(1).max(1000).optional(),
  }),

  workspaceUpdate: Joi.object({
    name: Joi.string().min(2).max(100).optional(),
    description: Joi.string().max(500).optional().allow(null, ''),
    settings: Joi.object().optional(),
  }),

  workspaceInvite: Joi.object({
    email: Joi.string().email().required(),
    role: Joi.string().valid('MEMBER', 'ADMIN').required(),
    permissions: Joi.array()
      .items(Joi.string().valid('READ', 'WRITE', 'DELETE', 'SHARE', 'ADMIN'))
      .min(1)
      .required(),
  }),

  // Pagination and sorting (for query parameters)
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
  }),

  // UUID parameter validation
  uuidParam: Joi.object({
    id: Joi.string().uuid().required(),
  }),

  // Profile update
  profileUpdate: Joi.object({
    firstName: Joi.string().min(2).max(50).optional().allow(null, ''),
    lastName: Joi.string().min(2).max(50).optional().allow(null, ''),
    username: Joi.string().alphanum().min(3).max(30).optional(),
  }),

  // Change password
  changePassword: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string()
      .min(8)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/)
      .required()
      .messages({
        'string.min': 'Password must be at least 8 characters long',
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
        'any.required': 'New password is required',
      }),
  }),
};

// ================================
// Pre-configured validation middleware
// ================================

export const validateRegister = validate(schemas.register);
export const validateLogin = validate(schemas.login);
export const validateForgotPassword = validate(schemas.forgotPassword);
export const validateResetPassword = validate(schemas.resetPassword);
export const validateFileUpload = validate(schemas.fileUpload);
export const validateFileUpdate = validate(schemas.fileUpdate);
export const validateFolderCreate = validate(schemas.folderCreate);
export const validateFolderUpdate = validate(schemas.folderUpdate);
export const validateFileSearch = validate(schemas.fileSearch, 'query');
export const validateCreateShare = validate(schemas.createShare);
export const validateShareAccess = validate(schemas.shareAccess);
export const validateWorkspaceCreate = validate(schemas.workspaceCreate);
export const validateWorkspaceUpdate = validate(schemas.workspaceUpdate);
export const validateWorkspaceInvite = validate(schemas.workspaceInvite);
export const validatePagination = validate(schemas.pagination, 'query');
export const validateUuidParam = validate(schemas.uuidParam, 'params');
export const validateProfileUpdate = validate(schemas.profileUpdate);
export const validateChangePassword = validate(schemas.changePassword);

export default {
  validate,
  schemas,
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateFileUpload,
  validateFileUpdate,
  validateFolderCreate,
  validateFolderUpdate,
  validateFileSearch,
  validateCreateShare,
  validateShareAccess,
  validateWorkspaceCreate,
  validateWorkspaceUpdate,
  validateWorkspaceInvite,
  validatePagination,
  validateUuidParam,
  validateProfileUpdate,
  validateChangePassword,
};
