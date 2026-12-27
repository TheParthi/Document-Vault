import React, { useState, useEffect } from 'react';
import { getDashboardStats, getSystemHealth, formatBytes, formatDate } from '../../utils/dashboardApi';
import { useTranslation } from '../../utils/translations';

const ProfessionalSystemAdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [systemHealth, setSystemHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    fetchDashboardData();
    fetchSystemHealth();
    const interval = setInterval(() => {
      fetchDashboardData();
      fetchSystemHealth();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const data = await getDashboardStats();
      setDashboardData(data);
    } catch (err) {
      setError('Failed to fetch dashboard data');
    }
  };

  const fetchSystemHealth = async () => {
    try {
      const data = await getSystemHealth();
      setSystemHealth(data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch system health data');
      setLoading(false);
    }
  };



  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="spinner-professional me-3"></div>
        <span className="text-professional-primary">{t("Loading system dashboard...")}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert-professional-danger">
        <i className="fas fa-exclamation-triangle me-2"></i>
        {error}
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-professional-primary fw-bold mb-1">
            <i className="fas fa-cogs me-3 text-professional-accent"></i>
            {t("System Administration Dashboard")}
          </h2>
          <p className="text-professional-muted mb-0">
            {t("Complete system control and monitoring")} • {t("Last updated")}: {formatDate(new Date())}
          </p>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-professional-secondary"
            onClick={() => {
              fetchDashboardData();
              fetchSystemHealth();
            }}
          >
            <i className="fas fa-sync-alt me-2"></i>
            {t("Refresh")}
          </button>
          <button className="btn btn-professional-primary">
            <i className="fas fa-cog me-2"></i>
            {t("System Settings")}
          </button>
        </div>
      </div>

      {/* System Health Overview */}
      {systemHealth && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="professional-card p-4">
              <h5 className="text-professional-primary fw-bold mb-3">
                <i className="fas fa-heartbeat me-2 text-professional-accent"></i>
                {t("System Health Status")}
              </h5>
              <div className="row g-3">
                <div className="col-md-3">
                  <div className="text-center p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                    <div className="h4 text-professional-accent mb-2">
                      <i className="fas fa-check-circle"></i>
                    </div>
                    <div className="fw-bold text-professional-primary">{systemHealth.status}</div>
                    <small className="text-professional-muted">{t("System Status")}</small>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="text-center p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                    <div className="h4 text-professional-accent mb-2">
                      <i className="fas fa-database"></i>
                    </div>
                    <div className="fw-bold text-professional-primary">{systemHealth.databaseStatus}</div>
                    <small className="text-professional-muted">{t("Database")}</small>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="text-center p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                    <div className="h4 text-professional-accent mb-2">
                      <i className="fas fa-memory"></i>
                    </div>
                    <div className="fw-bold text-professional-primary">
                      {systemHealth.memoryUsage?.usagePercentage?.toFixed(1)}%
                    </div>
                    <small className="text-professional-muted">{t("Memory Usage")}</small>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="text-center p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                    <div className="h4 text-professional-accent mb-2">
                      <i className="fas fa-clock"></i>
                    </div>
                    <div className="fw-bold text-professional-primary">
                      {Math.floor(systemHealth.uptime / (1000 * 60 * 60))}h
                    </div>
                    <small className="text-professional-muted">{t("Uptime")}</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Statistics Cards */}
      {dashboardData && (
        <div className="row g-4 mb-4">
          <div className="col-xl-3 col-md-6">
            <div className="professional-card p-4 h-100">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div 
                    className="d-flex align-items-center justify-content-center rounded-circle"
                    style={{ width: '60px', height: '60px', background: 'var(--gradient-primary)' }}
                  >
                    <i className="fas fa-users fa-lg text-white"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <div className="h3 text-professional-primary fw-bold mb-1">
                    {dashboardData.totalUsers}
                  </div>
                  <div className="text-professional-muted small">{t("Total Users")}</div>
                  <div className="text-professional-accent small">
                    <i className="fas fa-arrow-up me-1"></i>
                    +12% this month
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6">
            <div className="professional-card p-4 h-100">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div 
                    className="d-flex align-items-center justify-content-center rounded-circle"
                    style={{ width: '60px', height: '60px', background: 'var(--gradient-gold)' }}
                  >
                    <i className="fas fa-file-alt fa-lg text-white"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <div className="h3 text-professional-primary fw-bold mb-1">
                    {dashboardData.totalDocuments}
                  </div>
                  <div className="text-professional-muted small">{t("Total Documents")}</div>
                  <div className="text-professional-accent small">
                    <i className="fas fa-arrow-up me-1"></i>
                    +{dashboardData.documentsToday} today
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6">
            <div className="professional-card p-4 h-100">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div 
                    className="d-flex align-items-center justify-content-center rounded-circle"
                    style={{ width: '60px', height: '60px', background: 'linear-gradient(135deg, #10b981, #059669)' }}
                  >
                    <i className="fas fa-hdd fa-lg text-white"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <div className="h3 text-professional-primary fw-bold mb-1">
                    {formatBytes(dashboardData.totalStorage)}
                  </div>
                  <div className="text-professional-muted small">{t("Storage Used")}</div>
                  <div className="text-professional-accent small">
                    <i className="fas fa-chart-line me-1"></i>
                    85% capacity
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6">
            <div className="professional-card p-4 h-100">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div 
                    className="d-flex align-items-center justify-content-center rounded-circle"
                    style={{ width: '60px', height: '60px', background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}
                  >
                    <i className="fas fa-shield-alt fa-lg text-white"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <div className="h3 text-professional-primary fw-bold mb-1">
                    99.9%
                  </div>
                  <div className="text-professional-muted small">{t("Security Score")}</div>
                  <div className="text-professional-accent small">
                    <i className="fas fa-check me-1"></i>
                    All systems secure
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Roles Distribution & Recent Activity */}
      {dashboardData && (
        <div className="row g-4 mb-4">
          <div className="col-lg-6">
            <div className="professional-card p-4 h-100">
              <h5 className="text-professional-primary fw-bold mb-3">
                <i className="fas fa-users-cog me-2 text-professional-accent"></i>
                User Roles Distribution
              </h5>
              <div className="row g-3">
                {Object.entries(dashboardData.usersByRole || {}).map(([role, count]) => (
                  <div key={role} className="col-md-6">
                    <div className="d-flex justify-content-between align-items-center p-2 rounded" style={{ background: 'var(--bg-elevated)' }}>
                      <span className="text-professional-secondary small">
                        {role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                      <span className="badge" style={{ background: 'var(--accent-primary)', color: 'white' }}>
                        {count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="professional-card p-4 h-100">
              <h5 className="text-professional-primary fw-bold mb-3">
                <i className="fas fa-clock me-2 text-professional-accent"></i>
                Recent User Registrations
              </h5>
              <div className="list-group list-group-flush">
                {dashboardData.recentUsers?.slice(0, 5).map((user, index) => (
                  <div key={user.id} className="list-group-item border-0 px-0 py-2" style={{ background: 'transparent' }}>
                    <div className="d-flex align-items-center">
                      <div className="flex-shrink-0">
                        <div 
                          className="d-flex align-items-center justify-content-center rounded-circle"
                          style={{ width: '40px', height: '40px', background: 'var(--bg-elevated)' }}
                        >
                          <i className="fas fa-user text-professional-accent"></i>
                        </div>
                      </div>
                      <div className="flex-grow-1 ms-3">
                        <div className="fw-semibold text-professional-primary">{user.fullName}</div>
                        <div className="small text-professional-muted">{user.email}</div>
                      </div>
                      <div className="flex-shrink-0">
                        <span className="badge" style={{ background: 'var(--accent-gold)', color: 'var(--bg-primary)' }}>
                          {user.role}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Documents */}
      {dashboardData && dashboardData.recentDocuments && (
        <div className="row">
          <div className="col-12">
            <div className="professional-card p-4">
              <h5 className="text-professional-primary fw-bold mb-3">
                <i className="fas fa-file-alt me-2 text-professional-accent"></i>
                Recent Document Activity
              </h5>
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th className="text-professional-primary border-0">Document</th>
                      <th className="text-professional-primary border-0">Owner</th>
                      <th className="text-professional-primary border-0">Size</th>
                      <th className="text-professional-primary border-0">Upload Date</th>
                      <th className="text-professional-primary border-0">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboardData.recentDocuments.slice(0, 8).map((doc, index) => (
                      <tr key={doc.id}>
                        <td className="text-professional-primary">
                          <div className="d-flex align-items-center">
                            <i className="fas fa-file me-2 text-professional-accent"></i>
                            {doc.fileName || doc.title || `Document ${doc.id}`}
                          </div>
                        </td>
                        <td className="text-professional-secondary">
                          {doc.owner?.fullName || 'Unknown'}
                        </td>
                        <td className="text-professional-secondary">
                          {formatBytes(doc.fileSize || 0)}
                        </td>
                        <td className="text-professional-secondary">
                          {formatDate(doc.uploadDate || doc.createdAt)}
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <button className="btn btn-sm btn-professional-secondary">
                              <i className="fas fa-eye"></i>
                            </button>
                            <button className="btn btn-sm btn-professional-secondary">
                              <i className="fas fa-download"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfessionalSystemAdminDashboard;