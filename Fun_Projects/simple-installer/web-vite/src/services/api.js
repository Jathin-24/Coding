import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create axios instance with default config
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('setupx_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth API
export const authAPI = {
    register: async (email, username, password) => {
        const response = await api.post('/auth/register', { email, username, password });
        return response.data;
    },

    login: async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        return response.data;
    }
};

// Tools API
export const toolsAPI = {
    getAll: async () => {
        const response = await api.get('/tools');
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/tools/${id}`);
        return response.data;
    },

    submit: async (toolData) => {
        const response = await api.post('/tools/submit', toolData);
        return response.data;
    },

    checkAvailability: async (id) => {
        const response = await api.get(`/tools/check/${id}`);
        return response.data;
    }
};

// Admin API
export const adminAPI = {
    getPendingTools: async () => {
        const response = await api.get('/admin/tools/pending');
        return response.data;
    },

    approveTool: async (id) => {
        const response = await api.put(`/admin/tools/${id}/approve`);
        return response.data;
    },

    rejectTool: async (id, reason) => {
        const response = await api.put(`/admin/tools/${id}/reject`, { reason });
        return response.data;
    }
};

export default api;
