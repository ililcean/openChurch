import axios from 'axios';

// Create axios instance with base URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Get the server base URL (without /api) for serving static files
export const getServerBaseUrl = () => {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  return apiUrl.replace(/\/api$/, '');
};

// Get full URL for an uploaded image
export const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  // If already a full URL, return as-is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  // Otherwise, prepend server base URL
  return `${getServerBaseUrl()}${imagePath}`;
};

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear auth data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me')
};

// Churches API
export const churchesAPI = {
  getAll: (params) => api.get('/churches', { params }),
  getById: (id) => api.get(`/churches/${id}`),
  create: (data) => api.post('/churches', data),
  update: (id, data) => api.put(`/churches/${id}`, data),
  delete: (id) => api.delete(`/churches/${id}`),
  uploadImages: (id, files) => {
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    return api.post(`/churches/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  deleteImage: (id, imageIndex) => api.delete(`/churches/${id}/images/${imageIndex}`)
};

// Liturgies API
export const liturgiesAPI = {
  getAll: (params) => api.get('/liturgies', { params }),
  getByChurch: (churchId) => api.get(`/liturgies/church/${churchId}`),
  getCalendar: (churchId, start, end) =>
    api.get(`/liturgies/calendar/${churchId}`, { params: { start: start?.toISOString(), end: end?.toISOString() } }),
  create: (data) => api.post('/liturgies', data),
  createBulk: (data) => api.post('/liturgies/bulk', data),
  update: (id, data) => api.put(`/liturgies/${id}`, data),
  delete: (id) => api.delete(`/liturgies/${id}`)
};

// Attendance API
export const attendanceAPI = {
  getMy: (params) => api.get('/attendance/my', { params }),
  getCount: (eventType, eventId, instanceDate) =>
    api.get(`/attendance/count/${eventType}/${eventId}/${instanceDate}`),
  getBatch: (events) =>
    api.post('/attendance/batch', { events }),
  register: (eventType, eventId, instanceDate) =>
    api.post('/attendance', { eventType, eventId, instanceDate }),
  cancel: (id) => api.delete(`/attendance/${id}`)
};

// Calendar Presets API
export const calendarPresetsAPI = {
  getAll: () => api.get('/calendar-presets'),
  getByType: (type) => api.get(`/calendar-presets/type/${type}`),
  create: (data) => api.post('/calendar-presets', data),
  update: (id, data) => api.put(`/calendar-presets/${id}`, data),
  delete: (id) => api.delete(`/calendar-presets/${id}`),
  applyToPlace: (id, placeId, placeType) =>
    api.post(`/calendar-presets/${id}/apply`, { placeId, placeType })
};

// Events API (standalone Christian events)
export const eventsAPI = {
  getAll: (params) => api.get('/events', { params }),
  getActive: () => api.get('/events'),
  getById: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
  uploadImages: (id, files) => {
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    return api.post(`/events/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  deleteImage: (id, imageIndex) => api.delete(`/events/${id}/images/${imageIndex}`)
};

export default api;
