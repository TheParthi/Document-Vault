import axios from "axios";

const API_ROOT = process.env.REACT_APP_API_ROOT || "http://localhost:8080/api";

// Add request timeout
axios.defaults.timeout = 10000;

// Set up axios interceptor to include token
axios.interceptors.request.use(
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

// Response interceptor for error handling
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = process.env.REACT_APP_DEMO === 'true' ? '#/login' : '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const login = (credentials) => 
  axios.post(`${API_ROOT}/auth/login`, credentials);

export const adminLogin = (credentials) => 
  axios.post(`${API_ROOT}/auth/login`, credentials);

export const signup = (userData) => 
  axios.post(`${API_ROOT}/auth/signup`, userData);

// Document APIs
export const uploadDocument = async (formData) => {
  return axios.post(`${API_ROOT}/documents`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60000,
    maxContentLength: 100 * 1024 * 1024,
    maxBodyLength: 100 * 1024 * 1024
  });
};

export const getDocuments = async () => {
  try {
    const response = await axios.get(`${API_ROOT}/documents`);
    return response;
  } catch (error) {
    console.error('Failed to fetch documents:', error.response?.data?.message || error.message);
    throw error;
  }
};

export const deleteDocument = (id) => axios.delete(`${API_ROOT}/documents/${id}`);

export const downloadDocument = (id) => 
  axios.get(`${API_ROOT}/documents/${id}`, { responseType: "blob" });

// Analytics APIs
export const getAnalyticsStats = () => 
  axios.get(`${API_ROOT}/analytics/stats`);

export const getCategoryStats = () => 
  axios.get(`${API_ROOT}/analytics/categories`);

export const getComplianceData = () => 
  axios.get(`${API_ROOT}/analytics/compliance`);

export const getVaultData = () => 
  axios.get(`${API_ROOT}/analytics/vault`);

// Security APIs
export const getSecurityEvents = () => 
  axios.get(`${API_ROOT}/security/events`);

export const getSecurityStats = () => 
  axios.get(`${API_ROOT}/security/stats`);

export const getThreatData = () => 
  axios.get(`${API_ROOT}/security/threats`);

// User APIs
export const getUsers = () => 
  axios.get(`${API_ROOT}/users`);

export const deleteUser = (id) => 
  axios.delete(`${API_ROOT}/users/${id}`);
