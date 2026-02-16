import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';

const api = axios.create({
    baseURL: API_BASE_URL,
});

// Add JWT token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth endpoints
export const authAPI = {
    register: (email: string, password: string, username: string) =>
        api.post('/auth/register', { email, password, username }),
    login: (email: string, password: string) =>
        api.post('/auth/login', { email, password }),
    getProfile: () => api.get('/auth/profile'),
};

// Lessons endpoints
export const lessonsAPI = {
    getAll: (category?: string) =>
        api.get('/lessons', { params: { category } }),
    getById: (id: string) => api.get(`/lessons/${id}`),
};

// Concepts endpoints
export const conceptsAPI = {
    getAll: (lessonId?: string) =>
        api.get('/concepts', { params: { lessonId } }),
    getById: (id: string) => api.get(`/concepts/${id}`),
};

// Practice endpoints
export const practiceAPI = {
    getById: (id: string) => api.get(`/practice/${id}`),
    submit: (practiceId: string, payload: { userCode?: string; userAnswer?: string }) =>
        api.post('/practice/submit', { practiceId, ...payload }),
};

// Execution endpoints
export const executionAPI = {
    runCode: (code: string) => api.post('/execution/run', { code }),
};

// Progress endpoints
export const progressAPI = {
    getUserProgress: () => api.get('/progress/user'),
    getConceptProgress: (conceptId: string) =>
        api.get(`/progress/concept/${conceptId}`),
    getStats: () => api.get('/progress/stats'),
    getLearningPath: () => api.get('/progress/learning-path'),
    getDashboard: () => api.get('/progress/dashboard'),
    updateProgress: (conceptId: string, completed?: boolean, practiceId?: string, score?: number) =>
        api.post('/progress/update', { conceptId, completed, practiceId, score }),
};

export default api;
