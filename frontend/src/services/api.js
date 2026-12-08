import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('medimetrics_user') || 'null');
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// Auth
export const login = (email, password) =>
  api.post('/auth/login', { email, password });

export const register = (data) => api.post('/auth/register', data);

// Analytics
export const getDashboard = () => api.get('/analytics/dashboard');
export const getAdmissions = (days = 30) =>
  api.get(`/analytics/admissions?days=${days}`);
export const getDoctorAnalytics = () => api.get('/analytics/doctors');
export const getBedOccupancy = () => api.get('/analytics/beds');
export const getDepartmentPerformance = () =>
  api.get('/analytics/departments');
export const getPatientDemographics = () =>
  api.get('/analytics/patient-demographics');

// CRUD
export const getPatients = (params) => api.get('/patients', { params });
export const getDoctors = () => api.get('/doctors');
export const getDepartments = () => api.get('/departments');
export const getBeds = (params) => api.get('/beds', { params });

export const createPatient = (data) => api.post('/patients', data);
export const updatePatient = (id, data) => api.put(`/patients/${id}`, data);
export const deletePatient = (id) => api.delete(`/patients/${id}`);

export const toggleDoctorAvailability = (id) =>
  api.patch(`/doctors/${id}/toggle`);

export default api;
