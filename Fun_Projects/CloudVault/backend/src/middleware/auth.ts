// CloudVault - Authentication Middleware
import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest, AppError } from '@/types';
import { verifyAccessToken } from '@/utils';
import { prisma } from '@/config/database';

/**
 * Middleware to verify JWT token and authenticate user
 */
export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Access token is required', 401);
    }
    
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    if (!token) {
      throw new AppError('Access token is required', 401);
    }
    
    // Verify the JWT token
    const decoded = verifyAccessToken(token);
    
    // Check if the session is still valid
    const session = await prisma.userSession.findUnique({
      where: { id: decoded.sessionId },
      include: { user: true }
    });
    
    if (!session || !session.isActive || session.expiresAt < new Date()) {
      throw new AppError('Invalid or expired session', 401);
    }
    
    // Check if user is still active
    if (!session.user.isActive) {
      throw new AppError('User account is deactivated', 401);
    }
    
    // Check if account is locked
    if (session.user.lockedUntil && session.user.lockedUntil > new Date()) {
      throw new AppError('User account is temporarily locked', 423);
    }
    
    // Attach user to request object
    req.user = session.user;
    
    next();
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid access token', 401));
    }
    
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Access token expired', 401));
    }
    
    next(error);
  }
};

/**
 * Middleware to check if user has required permissions
 */
export const authorize = (permissions: string[]) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }
      
      // For now, we'll implement basic role-based authorization
      // In a full implementation, you'd check against the user's permissions
      // from their roles, workspace memberships, etc.
      
      // Admin users have all permissions
      if (req.user.subscriptionTier === 'ENTERPRISE') {
        return next();
      }
      
      // For this MVP, we'll allow all authenticated users
      // In production, implement proper permission checking
      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Optional authentication middleware - doesn't fail if no token provided
 */
export const optionalAuthenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }
    
    const token = authHeader.substring(7);
    
    if (!token) {
      return next();
    }
    
    const decoded = verifyAccessToken(token);
    
    const session = await prisma.userSession.findUnique({
      where: { id: decoded.sessionId },
      include: { user: true }
    });
    
    if (session && session.isActive && session.expiresAt > new Date() && session.user.isActive) {
      req.user = session.user;
    }
    
    next();
  } catch (error) {
    // Don't fail on invalid token for optional auth
    next();
  }
};

/**
 * Middleware to check subscription tier requirements
 */
export const requireSubscription = (minTier: string) => {
  const tierHierarchy = {
    'FREE': 0,
    'PERSONAL_PRO': 1,
    'BUSINESS': 2,
    'ENTERPRISE': 3
  };
  
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }
      
      const userTierLevel = tierHierarchy[req.user.subscriptionTier as keyof typeof tierHierarchy];
      const requiredTierLevel = tierHierarchy[minTier as keyof typeof tierHierarchy];
      
      if (userTierLevel < requiredTierLevel) {
        throw new AppError(`This feature requires ${minTier} subscription or higher`, 402);
      }
      
      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Middleware to validate API key authentication
 */
export const authenticateApiKey = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const apiKey = req.headers['x-api-key'] as string;
    
    if (!apiKey) {
      throw new AppError('API key is required', 401);
    }
    
    // Hash the API key to compare with stored hash
    const crypto = require('crypto');
    const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');
    
    const apiKeyRecord = await prisma.apiKey.findUnique({
      where: { keyHash },
      include: { user: true }
    });
    
    if (!apiKeyRecord || !apiKeyRecord.isActive) {
      throw new AppError('Invalid or inactive API key', 401);
    }
    
    if (apiKeyRecord.expiresAt && apiKeyRecord.expiresAt < new Date()) {
      throw new AppError('API key has expired', 401);
    }
    
    if (!apiKeyRecord.user.isActive) {
      throw new AppError('User account is deactivated', 401);
    }
    
    // Update last used timestamp
    await prisma.apiKey.update({
      where: { id: apiKeyRecord.id },
      data: { lastUsedAt: new Date() }
    });
    
    // Attach user to request
    (req as AuthenticatedRequest).user = apiKeyRecord.user;
    
    next();
  } catch (error) {
    next(error);
  }
};

export default {
  authenticate,
  authorize,
  optionalAuthenticate,
  requireSubscription,
  authenticateApiKey
};
