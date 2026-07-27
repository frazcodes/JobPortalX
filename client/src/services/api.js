import axios from 'axios';

export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8002';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (userData) => api.post('/api/auth/register', userData),
  login: (userData) => api.post('/api/auth/login', userData),
  getMe: () => api.get('/api/auth/me'),
  updateProfile: (data) => api.put('/api/auth/profile', data),
};

export const jobsAPI = {
  getAll: (params) => api.get('/api/jobs/', { params }),
  getById: (id) => api.get(`/api/jobs/${id}`),
  create: (data) => api.post('/api/jobs/', data),
  update: (id, data) => api.put(`/api/jobs/${id}`, data),
  delete: (id) => api.delete(`/api/jobs/${id}`),
  getEmployerJobs: () => api.get('/api/jobs/employer/my-jobs'),
};

export const applicationsAPI = {
  create: (data) => api.post('/api/applications/', data),
  getByJob: (jobId) => api.get(`/api/applications/job/${jobId}`),
  getMyApplications: () => api.get('/api/applications/my-applications'),
  updateStatus: (id, data) => api.put(`/api/applications/${id}`, data),
  getById: (id) => api.get(`/api/applications/${id}`),
};

export const uploadAPI = {
  uploadResume: (formData, config) => api.post('/api/upload/resume', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    ...config,
  }),
  uploadPhoto: (formData, config) => api.post('/api/upload/photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    ...config,
  }),
};

export const adminAPI = {
  seed: () => api.post('/api/admin/seed'),
  getStats: () => api.get('/api/admin/stats'),
  getUsers: (search) => api.get('/api/admin/users', { params: { search } }),
  toggleUserStatus: (userId) => api.put(`/api/admin/users/${userId}/toggle-status`),
  deleteUser: (userId) => api.delete(`/api/admin/users/${userId}`),
  getJobs: () => api.get('/api/admin/jobs'),
  deleteJob: (jobId) => api.delete(`/api/admin/jobs/${jobId}`),
  getApplications: () => api.get('/api/admin/applications'),
};

export const aiAPI = {
  scoreResume: (data) => api.post('/api/ai/score-resume', data),
  generateCoverLetter: (data) => api.post('/api/ai/cover-letter', data),
  generateJobDescription: (data) => api.post('/api/ai/generate-job-description', data),
  extractSkills: (data) => api.post('/api/ai/extract-skills', data),
  generateRequirements: (data) => api.post('/api/ai/generate-requirements', data),
  autoFillJob: (data) => api.post('/api/ai/auto-fill-job', data),
  parseResume: () => api.post('/api/ai/parse-resume'),
  rankApplications: (jobId) => api.post(`/api/ai/rank-applications/${jobId}`),
};

export default api;
