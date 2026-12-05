// CloudVault Frontend Types

// ================================
// User & Authentication
// ================================

export interface User {
  id: string
  email: string
  username?: string
  firstName?: string
  lastName?: string
  avatar?: string
  subscriptionTier: 'FREE' | 'PERSONAL_PRO' | 'BUSINESS' | 'ENTERPRISE'
  storageUsed: number
  storageLimit: number
  emailVerified: boolean
  twoFactorEnabled: boolean
  createdAt: string
  updatedAt: string
}

export interface AuthResponse {
  user: User
  accessToken: string
  refreshToken: string
}

export interface LoginRequest {
  email: string
  password: string
  rememberMe?: boolean
}

export interface RegisterRequest {
  email: string
  password: string
  firstName?: string
  lastName?: string
  username?: string
}

// ================================
// Files & Folders
// ================================

export interface CloudFile {
  id: string
  name: string
  originalName: string
  mimeType: string
  size: number
  category?: string
  tags: string[]
  isPublic: boolean
  folderId?: string
  thumbnailKey?: string
  previewKey?: string
  downloadCount: number
  lastAccessedAt?: string
  uploadedAt: string
  updatedAt: string
  userId: string
  version: number
  parentFileId?: string
  aiAnalyzed: boolean
  aiTags: string[]
  aiDescription?: string
}

export interface Folder {
  id: string
  name: string
  description?: string
  color?: string
  icon?: string
  parentId?: string
  path: string
  depth: number
  tags: string[]
  isPublic: boolean
  autoOrganize: boolean
  userId: string
  createdAt: string
  updatedAt: string
}

export interface FileListResponse {
  files: CloudFile[]
  folders: Folder[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

// ================================
// File Operations
// ================================

export interface FileUpload {
  file: File
  name?: string
  folderId?: string
  tags?: string[]
  isPublic?: boolean
}

export interface FileSearchQuery {
  query?: string
  category?: string
  tags?: string[]
  folderId?: string
  startDate?: string
  endDate?: string
  mimeType?: string
  minSize?: number
  maxSize?: number
  page?: number
  limit?: number
  sortBy?: 'name' | 'size' | 'uploadedAt' | 'updatedAt'
  sortOrder?: 'asc' | 'desc'
}

// ================================
// Sharing
// ================================

export interface Share {
  id: string
  shareToken: string
  shareType: 'FILE' | 'FOLDER'
  fileId?: string
  folderId?: string
  permissions: string[]
  password?: boolean
  expiresAt?: string
  maxDownloads?: number
  downloadCount: number
  isActive: boolean
  lastAccessedAt?: string
  createdAt: string
  updatedAt: string
}

export interface CreateShareRequest {
  fileId?: string
  folderId?: string
  permissions: string[]
  password?: string
  expiresAt?: string
  maxDownloads?: number
}

// ================================
// Workspaces
// ================================

export interface Workspace {
  id: string
  name: string
  description?: string
  avatar?: string
  storageLimit: number
  storageUsed: number
  memberLimit: number
  ownerId: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface WorkspaceMember {
  id: string
  workspaceId: string
  userId: string
  role: 'MEMBER' | 'ADMIN' | 'OWNER'
  permissions: string[]
  joinedAt: string
  isActive: boolean
  user: Pick<User, 'id' | 'email' | 'firstName' | 'lastName' | 'avatar'>
}

// ================================
// UI & Components
// ================================

export interface BreadcrumbItem {
  id: string
  name: string
  path: string
}

export interface MenuItem {
  id: string
  label: string
  icon?: React.ComponentType<any>
  href?: string
  onClick?: () => void
  disabled?: boolean
  children?: MenuItem[]
}

export interface ContextMenuItem {
  label: string
  icon?: React.ComponentType<any>
  onClick: () => void
  disabled?: boolean
  destructive?: boolean
}

// ================================
// API Response Types
// ================================

export interface ApiResponse<T = any> {
  success: boolean
  message?: string
  data?: T
  error?: string
  errors?: Record<string, string>
}

export interface ApiError {
  success: false
  message: string
  error: string
  errors?: Record<string, string>
}

// ================================
// Analytics & Statistics
// ================================

export interface StorageStats {
  totalUsed: number
  totalLimit: number
  fileCount: number
  folderCount: number
  recentActivity: {
    uploads: number
    downloads: number
    shares: number
  }
}

export interface FileStats {
  totalFiles: number
  totalSize: number
  categoryCounts: Record<string, number>
  recentUploads: CloudFile[]
  popularFiles: CloudFile[]
}

// ================================
// Notifications
// ================================

export interface Notification {
  id: string
  type: string
  title: string
  message: string
  data?: any
  read: boolean
  createdAt: string
}

// ================================
// Settings & Preferences
// ================================

export interface UserSettings {
  theme: 'light' | 'dark' | 'system'
  language: string
  timezone: string
  emailNotifications: boolean
  desktopNotifications: boolean
  autoOrganize: boolean
  defaultView: 'grid' | 'list'
  defaultSort: 'name' | 'date' | 'size'
}

// ================================
// Form Types
// ================================

export interface FormState {
  isLoading: boolean
  isValid: boolean
  errors: Record<string, string>
}

export interface UploadProgress {
  fileId: string
  fileName: string
  progress: number
  status: 'pending' | 'uploading' | 'completed' | 'error'
  error?: string
}

// ================================
// Filter & Sort Types
// ================================

export interface FileFilter {
  search?: string
  category?: string
  tags?: string[]
  dateRange?: {
    start: Date
    end: Date
  }
  sizeRange?: {
    min: number
    max: number
  }
}

export interface SortOption {
  field: 'name' | 'size' | 'uploadedAt' | 'updatedAt'
  direction: 'asc' | 'desc'
}

// ================================
// Theme Types
// ================================

export interface ThemeColors {
  primary: string
  secondary: string
  accent: string
  background: string
  foreground: string
  muted: string
  border: string
  destructive: string
}

// ================================
// Component Props
// ================================

export interface BaseComponentProps {
  className?: string
  children?: React.ReactNode
}

export interface ButtonProps extends BaseComponentProps {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  disabled?: boolean
  loading?: boolean
  onClick?: () => void
}

export interface InputProps extends BaseComponentProps {
  type?: string
  placeholder?: string
  value?: string
  onChange?: (value: string) => void
  disabled?: boolean
  error?: string
}

// ================================
// Route Types
// ================================

export interface RouteParams {
  [key: string]: string | string[] | undefined
}

export interface SearchParams {
  [key: string]: string | string[] | undefined
}
