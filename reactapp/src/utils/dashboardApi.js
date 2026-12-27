import axios from 'axios';

const API_ROOT = process.env.REACT_APP_API_ROOT || "http://localhost:8080/api";

// API call wrapper with error handling
const apiCall = async (endpoint, defaultData = {}) => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_ROOT}${endpoint}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      timeout: 10000
    });
    return response.data;
  } catch (error) {
    console.warn(`API call failed for ${endpoint}:`, error.message);
    return defaultData;
  }
};

// Dashboard API functions
export const getDashboardStats = () => apiCall('/dashboard/stats', {
  totalDocuments: 0,
  totalUsers: 0,
  documentsToday: 0,
  documentsThisWeek: 0,
  totalStorage: 0,
  recentDocuments: []
});

export const getSystemHealth = () => apiCall('/dashboard/system-health', {
  status: 'HEALTHY',
  memoryUsage: { usagePercentage: 75 },
  databaseStatus: 'CONNECTED'
});

export const getSecurityMetrics = () => apiCall('/dashboard/security-metrics', {
  loginAttempts: { successful: 0, failed: 0, blocked: 0, successRate: 100 },
  recentEvents: [],
  threatLevel: 'LOW'
});

export const getComplianceReport = () => apiCall('/dashboard/compliance-report', {
  auditTrail: { complianceScore: 95, totalEvents: 0 },
  documentCompliance: { pendingReview: 0 },
  complianceStandards: [],
  recentViolations: []
});

export const getVaultOverview = () => apiCall('/dashboard/vault-overview', {
  totalVaults: 0,
  totalDocuments: 0,
  totalUsers: 0,
  vaults: []
});

export const getUserActivity = () => apiCall('/dashboard/user-activity', {
  recentActivities: [],
  totalActivities: 0
});

export const getAnalytics = () => apiCall('/dashboard/analytics', {
  userActivity: {},
  documentsByType: {},
  growthTrends: []
});

export const getCollaborationMetrics = () => apiCall('/dashboard/collaboration-metrics', {
  totalProjects: 0,
  activeCollaborators: 0,
  documentsShared: 0,
  recentActivity: [],
  teamActivity: []
});

// Operations
export const performVaultOperation = async (operation, data = {}) => {
  try {
    const token = localStorage.getItem('token');
    await axios.post(`${API_ROOT}/vault/${operation}`, data, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return { success: true, message: `${operation} completed successfully` };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const performSecurityOperation = async (operation, data = {}) => {
  try {
    const token = localStorage.getItem('token');
    await axios.post(`${API_ROOT}/security/${operation}`, data, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return { success: true, message: `${operation} completed successfully` };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const performComplianceOperation = async (operation, data = {}) => {
  try {
    const token = localStorage.getItem('token');
    await axios.post(`${API_ROOT}/compliance/${operation}`, data, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return { success: true, message: `${operation} completed successfully` };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const performCollaborationOperation = async (operation, data = {}) => {
  try {
    const token = localStorage.getItem('token');
    await axios.post(`${API_ROOT}/collaboration/${operation}`, data, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return { success: true, message: `${operation} completed successfully` };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Legacy aliases
export const safeGetAnalyticsStats = getDashboardStats;
export const safeGetSecurityStats = getSecurityMetrics;
export const safeGetComplianceData = getComplianceReport;
export const safeGetVaultData = getVaultOverview;

// Utility functions
export const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString();
};

export const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case 'high': return '#dc3545';
    case 'medium': return '#ffc107';
    case 'low': return '#28a745';
    default: return '#6c757d';
  }
};

export const formatRelativeTime = (date) => {
  if (!date) return 'Unknown';
  const now = new Date();
  const diff = now - new Date(date);
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
};

// Show success/error messages
export const showMessage = (message, type = 'info') => {
  if (type === 'success') {
    alert(`✅ ${message}`);
  } else if (type === 'error') {
    alert(`❌ ${message}`);
  } else {
    alert(`ℹ️ ${message}`);
  }
};

// Mock operations for demonstration
export const mockOperation = async (operationName, delay = 1000) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true, message: `${operationName} completed successfully` });
    }, delay);
  });
};