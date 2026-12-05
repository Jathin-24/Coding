// CloudVault - File Upload Middleware
import multer from 'multer';
import path from 'path';
import { Request } from 'express';
import { generateUniqueFilename, ensureDirectoryExists } from '@/utils';
import config from '@/config/config';

// ================================
// Storage Configuration
// ================================

const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    try {
      const uploadDir = config.storage.local?.uploadPath || './uploads';
      await ensureDirectoryExists(uploadDir);
      cb(null, uploadDir);
    } catch (error) {
      cb(error, '');
    }
  },
  filename: (req, file, cb) => {
    const uniqueName = generateUniqueFilename(file.originalname);
    cb(null, uniqueName);
  },
});

// ================================
// File Filter
// ================================

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Define allowed file types
  const allowedMimeTypes = [
    // Images
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    
    // Documents
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'text/csv',
    'application/rtf',
    
    // Archives
    'application/zip',
    'application/x-rar-compressed',
    'application/x-tar',
    'application/gzip',
    'application/x-7z-compressed',
    
    // Audio
    'audio/mpeg',
    'audio/wav',
    'audio/ogg',
    'audio/mp4',
    'audio/webm',
    
    // Video
    'video/mp4',
    'video/mpeg',
    'video/quicktime',
    'video/webm',
    'video/x-msvideo',
    
    // Code files
    'text/html',
    'text/css',
    'text/javascript',
    'application/javascript',
    'application/json',
    'text/xml',
    'application/xml',
  ];

  // Check if file type is allowed
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} is not allowed`));
  }
};

// ================================
// Upload Configurations
// ================================

const uploadLimits = {
  fileSize: config.maxFileSize, // Max file size from config
  files: config.maxFilesPerRequest, // Max number of files
};

// Single file upload
export const uploadSingle = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: uploadLimits.fileSize,
  },
}).single('file');

// Multiple file upload
export const uploadMultiple = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: uploadLimits.fileSize,
    files: uploadLimits.files,
  },
}).array('files', uploadLimits.files);

// Fields upload (for different field names)
export const uploadFields = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: uploadLimits.fileSize,
    files: uploadLimits.files,
  },
}).fields([
  { name: 'files', maxCount: uploadLimits.files },
  { name: 'avatar', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 },
]);

// Memory storage for temporary processing
const memoryStorage = multer.memoryStorage();

export const uploadMemory = multer({
  storage: memoryStorage,
  fileFilter,
  limits: {
    fileSize: uploadLimits.fileSize,
  },
});

// ================================
// Custom Upload Middleware
// ================================

/**
 * Middleware to handle file upload with custom processing
 */
export const processFileUpload = (uploadHandler: any) => {
  return (req: any, res: any, next: any) => {
    uploadHandler(req, res, (err: any) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          switch (err.code) {
            case 'LIMIT_FILE_SIZE':
              return next(new Error('File size too large'));
            case 'LIMIT_FILE_COUNT':
              return next(new Error('Too many files'));
            case 'LIMIT_UNEXPECTED_FILE':
              return next(new Error('Unexpected file field'));
            default:
              return next(new Error('File upload error'));
          }
        }
        return next(err);
      }
      next();
    });
  };
};

// ================================
// File Validation Helpers
// ================================

/**
 * Validate uploaded file
 */
export const validateUploadedFile = (file: Express.Multer.File) => {
  if (!file) {
    throw new Error('No file uploaded');
  }

  if (file.size === 0) {
    throw new Error('File is empty');
  }

  if (file.size > config.maxFileSize) {
    throw new Error(`File size exceeds ${config.maxFileSize} bytes`);
  }

  return true;
};

/**
 * Get file extension from mimetype
 */
export const getFileExtension = (mimetype: string): string => {
  const mimeToExt: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'image/svg+xml': '.svg',
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/vnd.ms-excel': '.xls',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
    'application/vnd.ms-powerpoint': '.ppt',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
    'text/plain': '.txt',
    'text/csv': '.csv',
    'application/rtf': '.rtf',
    'application/zip': '.zip',
    'application/x-rar-compressed': '.rar',
    'application/x-tar': '.tar',
    'application/gzip': '.gz',
    'application/x-7z-compressed': '.7z',
    'audio/mpeg': '.mp3',
    'audio/wav': '.wav',
    'audio/ogg': '.ogg',
    'audio/mp4': '.m4a',
    'audio/webm': '.webm',
    'video/mp4': '.mp4',
    'video/mpeg': '.mpeg',
    'video/quicktime': '.mov',
    'video/webm': '.webm',
    'video/x-msvideo': '.avi',
    'text/html': '.html',
    'text/css': '.css',
    'text/javascript': '.js',
    'application/javascript': '.js',
    'application/json': '.json',
    'text/xml': '.xml',
    'application/xml': '.xml',
  };

  return mimeToExt[mimetype] || '';
};

export default {
  uploadSingle,
  uploadMultiple,
  uploadFields,
  uploadMemory,
  processFileUpload,
  validateUploadedFile,
  getFileExtension,
};
