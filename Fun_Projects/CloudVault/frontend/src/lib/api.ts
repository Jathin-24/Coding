import axios, { AxiosResponse, AxiosError } from 'axios'
import Cookies from 'js-cookie'
import type {
  ApiResponse,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
  CloudFile,
  Folder,
  FileListResponse,
  FileSearchQuery,
  FileUpload,
  Share,
  CreateShareRequest,
  Workspace,
  WorkspaceMember,
  StorageStats,
  Notification,
} from '@/types'

// API Configuration
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
const TOKEN_KEY = 'cloudvault_token'
const REFRESH_TOKEN_KEY = 'cloudvault_refresh_token'

// Create axios instance
const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get(TOKEN_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      
      try {
        const refreshToken = Cookies.get(REFRESH_TOKEN_KEY)
        if (refreshToken) {
          const response = await axios.post(`${API_URL}/api/auth/refresh`, {
            refreshToken,
          })
          
          const { accessToken } = response.data.data
          Cookies.set(TOKEN_KEY, accessToken)
          
          return api(originalRequest)
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        Cookies.remove(TOKEN_KEY)
        Cookies.remove(REFRESH_TOKEN_KEY)
        window.location.href = '/auth/login'
        return Promise.reject(refreshError)
      }
    }
    
    return Promise.reject(error)
  }
)

// Helper function to handle API responses
const handleResponse = <T>(response: AxiosResponse<ApiResponse<T>>): T => {
  if (response.data.success) {
    return response.data.data as T
  } else {
    throw new Error(response.data.message || 'API request failed')
  }
}

// Helper function to handle API errors
const handleError = (error: AxiosError<ApiResponse>) => {
  if (error.response?.data?.message) {
    throw new Error(error.response.data.message)
  } else if (error.message) {
    throw new Error(error.message)
  } else {
    throw new Error('An unknown error occurred')
  }
}

// ================================
// Authentication API
// ================================

export const authApi = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await api.post('/auth/login', credentials)
      const authData = handleResponse<AuthResponse>(response)
      
      // Store tokens
      Cookies.set(TOKEN_KEY, authData.accessToken)
      Cookies.set(REFRESH_TOKEN_KEY, authData.refreshToken)
      
      return authData
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    try {
      const response = await api.post('/auth/register', userData)
      const authData = handleResponse<AuthResponse>(response)
      
      // Store tokens
      Cookies.set(TOKEN_KEY, authData.accessToken)
      Cookies.set(REFRESH_TOKEN_KEY, authData.refreshToken)
      
      return authData
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout')
    } catch (error) {
      // Continue with logout even if API call fails
      console.error('Logout API call failed:', error)
    } finally {
      // Always remove tokens
      Cookies.remove(TOKEN_KEY)
      Cookies.remove(REFRESH_TOKEN_KEY)
    }
  },

  async getCurrentUser(): Promise<User> {
    try {
      const response = await api.get('/auth/me')
      return handleResponse<User>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async refreshToken(): Promise<{ accessToken: string }> {
    try {
      const refreshToken = Cookies.get(REFRESH_TOKEN_KEY)
      if (!refreshToken) {
        throw new Error('No refresh token available')
      }
      
      const response = await api.post('/auth/refresh', { refreshToken })
      const data = handleResponse<{ accessToken: string }>(response)
      
      Cookies.set(TOKEN_KEY, data.accessToken)
      return data
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },
}

// ================================
// Files API
// ================================

export const filesApi = {
  async getFiles(query: FileSearchQuery = {}): Promise<FileListResponse> {
    try {
      const response = await api.get('/files', { params: query })
      return handleResponse<FileListResponse>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async getFile(id: string): Promise<CloudFile> {
    try {
      const response = await api.get(`/files/${id}`)
      return handleResponse<CloudFile>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async uploadFiles(uploads: FileUpload[]): Promise<CloudFile[]> {
    try {
      const formData = new FormData()
      
      uploads.forEach((upload, index) => {
        formData.append('files', upload.file)
        if (upload.name) formData.append(`names[${index}]`, upload.name)
        if (upload.folderId) formData.append(`folderIds[${index}]`, upload.folderId)
        if (upload.tags) formData.append(`tags[${index}]`, JSON.stringify(upload.tags))
        if (upload.isPublic !== undefined) formData.append(`isPublic[${index}]`, String(upload.isPublic))
      })
      
      const response = await api.post('/files', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      return handleResponse<CloudFile[]>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async updateFile(id: string, updates: Partial<CloudFile>): Promise<CloudFile> {
    try {
      const response = await api.put(`/files/${id}`, updates)
      return handleResponse<CloudFile>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async deleteFile(id: string): Promise<void> {
    try {
      const response = await api.delete(`/files/${id}`)
      handleResponse<void>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async downloadFile(id: string): Promise<Blob> {
    try {
      const response = await api.get(`/files/${id}/download`, {
        responseType: 'blob',
      })
      return response.data
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },
}

// ================================
// Folders API
// ================================

export const foldersApi = {
  async getFolders(parentId?: string): Promise<Folder[]> {
    try {
      const response = await api.get('/folders', {
        params: { parentId },
      })
      return handleResponse<Folder[]>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async getFolder(id: string): Promise<Folder> {
    try {
      const response = await api.get(`/folders/${id}`)
      return handleResponse<Folder>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async createFolder(data: Omit<Folder, 'id' | 'path' | 'depth' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Folder> {
    try {
      const response = await api.post('/folders', data)
      return handleResponse<Folder>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async updateFolder(id: string, updates: Partial<Folder>): Promise<Folder> {
    try {
      const response = await api.put(`/folders/${id}`, updates)
      return handleResponse<Folder>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async deleteFolder(id: string): Promise<void> {
    try {
      const response = await api.delete(`/folders/${id}`)
      handleResponse<void>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },
}

// ================================
// Sharing API
// ================================

export const sharingApi = {
  async createShare(data: CreateShareRequest): Promise<Share> {
    try {
      const response = await api.post('/shares', data)
      return handleResponse<Share>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async getShares(): Promise<Share[]> {
    try {
      const response = await api.get('/shares')
      return handleResponse<Share[]>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async getShare(token: string, password?: string): Promise<Share> {
    try {
      const response = await api.post(`/shares/${token}/access`, { password })
      return handleResponse<Share>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },

  async revokeShare(id: string): Promise<void> {
    try {
      const response = await api.delete(`/shares/${id}`)
      handleResponse<void>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },
}

// ================================
// Analytics API
// ================================

export const analyticsApi = {
  async getStorageStats(): Promise<StorageStats> {
    try {
      const response = await api.get('/analytics/storage')
      return handleResponse<StorageStats>(response)
    } catch (error) {
      handleError(error as AxiosError<ApiResponse>)
      throw error
    }
  },
}

// ================================
// Utility Functions
// ================================

export const isAuthenticated = (): boolean => {
  return !!Cookies.get(TOKEN_KEY)
}

export const getToken = (): string | undefined => {
  return Cookies.get(TOKEN_KEY)
}

export const clearAuth = (): void => {
  Cookies.remove(TOKEN_KEY)
  Cookies.remove(REFRESH_TOKEN_KEY)
}

// Test API connection
export const testApi = async (): Promise<boolean> => {
  try {
    const response = await api.get('/test')
    return response.data.success
  } catch (error) {
    return false
  }
}

export default api
