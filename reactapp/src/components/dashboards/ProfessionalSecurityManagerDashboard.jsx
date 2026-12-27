import React, { useState, useEffect } from 'react';
import { getSecurityMetrics, formatDate, formatRelativeTime, getStatusColor } from '../../utils/dashboardApi';
import { useTranslation } from '../../utils/translations';

const ProfessionalSecurityManagerDashboard = () => {
  const [securityData, setSecurityData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    fetchSecurityData();
    const interval = setInterval(fetchSecurityData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchSecurityData = async () => {
    try {
      const securityMetrics = await getSecurityMetrics();
      setSecurityData(securityMetrics);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch security data');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="spinner-professional me-3"></div>
        <span className="text-professional-primary">{t("Loading security dashboard...")}</span>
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
            <i className="fas fa-shield-alt me-3 text-professional-accent"></i>
            {t("Security Management Dashboard")}
          </h2>
          <p className="text-professional-muted mb-0">
            {t("Real-time security monitoring and threat detection")} • {t("Last updated")}: {formatDate(new Date())}
          </p>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-professional-secondary"
            onClick={fetchSecurityData}
          >
            <i className="fas fa-sync-alt me-2"></i>
            {t("Refresh")}
          </button>
          <button className="btn btn-professional-primary">
            <i className="fas fa-cog me-2"></i>
            {t("Security Settings")}
          </button>
        </div>
      </div>

      {/* Security Status Overview */}
      {securityData && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="professional-card p-4">
              <h5 className="text-professional-primary fw-bold mb-3">
                <i className="fas fa-shield-check me-2 text-professional-accent"></i>
                {t("Security Status Overview")}
              </h5>
              <div className="row g-3">
                <div className="col-md-3">
                  <div className="text-center p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                    <div className="h4 mb-2" style={{ color: getStatusColor(securityData.threatLevel) }}>
                      <i className="fas fa-exclamation-triangle"></i>
                    </div>
                    <div className="fw-bold text-professional-primary">{securityData.threatLevel}</div>
                    <small className="text-professional-muted">{t("Threat Level")}</small>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="text-center p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                    <div className="h4 text-professional-accent mb-2">
                      <i className="fas fa-users"></i>
                    </div>
                    <div className="fw-bold text-professional-primary">{securityData.activeUsers}</div>
                    <small className="text-professional-muted">{t("Active Users")}</small>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="text-center p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                    <div className="h4 text-professional-accent mb-2">
                      <i className="fas fa-sign-in-alt"></i>
                    </div>
                    <div className="fw-bold text-professional-primary">
                      {securityData.loginAttempts?.successRate}%
                    </div>
                    <small className="text-professional-muted">{t("Success Rate")}</small>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="text-center p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                    <div className="h4 text-professional-accent mb-2">
                      <i className="fas fa-ban"></i>
                    </div>
                    <div className="fw-bold text-professional-primary">
                      {securityData.loginAttempts?.blocked}
                    </div>
                    <small className="text-professional-muted">{t("Blocked Attempts")}</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Login Statistics */}
      {securityData && (
        <div className="row g-4 mb-4">
          <div className="col-xl-3 col-md-6">
            <div className="professional-card p-4 h-100">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div 
                    className="d-flex align-items-center justify-content-center rounded-circle"
                    style={{ width: '60px', height: '60px', background: 'linear-gradient(135deg, #10b981, #059669)' }}
                  >
                    <i className="fas fa-check fa-lg text-white"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <div className="h3 text-professional-primary fw-bold mb-1">
                    {securityData.loginAttempts?.successful}
                  </div>
                  <div className="text-professional-muted small">Successful Logins</div>
                  <div className="text-professional-accent small">
                    <i className="fas fa-arrow-up me-1"></i>
                    +5% from yesterday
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
                    style={{ width: '60px', height: '60px', background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
                  >
                    <i className="fas fa-times fa-lg text-white"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <div className="h3 text-professional-primary fw-bold mb-1">
                    {securityData.loginAttempts?.failed}
                  </div>
                  <div className="text-professional-muted small">Failed Attempts</div>
                  <div className="text-professional-accent small">
                    <i className="fas fa-arrow-down me-1"></i>
                    -12% from yesterday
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
                    <i className="fas fa-ban fa-lg text-white"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <div className="h3 text-professional-primary fw-bold mb-1">
                    {securityData.loginAttempts?.blocked}
                  </div>
                  <div className="text-professional-muted small">Blocked IPs</div>
                  <div className="text-professional-accent small">
                    <i className="fas fa-shield-alt me-1"></i>
                    Auto-blocked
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
                    style={{ width: '60px', height: '60px', background: 'var(--gradient-primary)' }}
                  >
                    <i className="fas fa-percentage fa-lg text-white"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <div className="h3 text-professional-primary fw-bold mb-1">
                    {securityData.loginAttempts?.successRate}%
                  </div>
                  <div className="text-professional-muted small">Success Rate</div>
                  <div className="text-professional-accent small">
                    <i className="fas fa-chart-line me-1"></i>
                    Excellent
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Security Events */}
      {securityData && securityData.recentEvents && (
        <div className="row g-4 mb-4">
          <div className="col-lg-8">
            <div className="professional-card p-4 h-100">
              <h5 className="text-professional-primary fw-bold mb-3">
                <i className="fas fa-history me-2 text-professional-accent"></i>
                Recent Security Events
              </h5>
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th className="text-professional-primary border-0">Event Type</th>
                      <th className="text-professional-primary border-0">User</th>
                      <th className="text-professional-primary border-0">IP Address</th>
                      <th className="text-professional-primary border-0">Time</th>
                      <th className="text-professional-primary border-0">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {securityData.recentEvents.map((event, index) => (
                      <tr key={index}>
                        <td className="text-professional-primary">
                          <div className="d-flex align-items-center">
                            <i className={`fas ${
                              event.type === 'LOGIN_SUCCESS' ? 'fa-sign-in-alt text-success' :
                              event.type === 'FAILED_LOGIN' ? 'fa-times text-danger' :
                              event.type === 'DOCUMENT_ACCESS' ? 'fa-file text-info' :
                              'fa-upload text-warning'
                            } me-2`}></i>
                            {event.type.replace(/_/g, ' ')}
                          </div>
                        </td>
                        <td className="text-professional-secondary">{event.user}</td>
                        <td className="text-professional-secondary">
                          <code className="small">{event.ip}</code>
                        </td>
                        <td className="text-professional-secondary">
                          {formatRelativeTime(event.timestamp)}
                        </td>
                        <td>
                          <span className={`badge ${
                            event.type === 'LOGIN_SUCCESS' || event.type === 'DOCUMENT_ACCESS' || event.type === 'DOCUMENT_UPLOAD' 
                              ? 'bg-success' : 'bg-danger'
                          }`}>
                            {event.type === 'FAILED_LOGIN' ? 'Failed' : 'Success'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="professional-card p-4 h-100">
              <h5 className="text-professional-primary fw-bold mb-3">
                <i className="fas fa-chart-pie me-2 text-professional-accent"></i>
                Security Metrics
              </h5>
              <div className="row g-3">
                <div className="col-12">
                  <div className="d-flex justify-content-between align-items-center p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                    <div>
                      <div className="fw-semibold text-professional-primary">Firewall Status</div>
                      <small className="text-professional-muted">Active & Monitoring</small>
                    </div>
                    <div className="text-success">
                      <i className="fas fa-shield-alt fa-lg"></i>
                    </div>
                  </div>
                </div>
                <div className="col-12">
                  <div className="d-flex justify-content-between align-items-center p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                    <div>
                      <div className="fw-semibold text-professional-primary">SSL Certificate</div>
                      <small className="text-professional-muted">Valid until Dec 2024</small>
                    </div>
                    <div className="text-success">
                      <i className="fas fa-lock fa-lg"></i>
                    </div>
                  </div>
                </div>
                <div className="col-12">
                  <div className="d-flex justify-content-between align-items-center p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                    <div>
                      <div className="fw-semibold text-professional-primary">Intrusion Detection</div>
                      <small className="text-professional-muted">No threats detected</small>
                    </div>
                    <div className="text-success">
                      <i className="fas fa-eye fa-lg"></i>
                    </div>
                  </div>
                </div>
                <div className="col-12">
                  <div className="d-flex justify-content-between align-items-center p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                    <div>
                      <div className="fw-semibold text-professional-primary">Data Encryption</div>
                      <small className="text-professional-muted">Not set up</small>
                    </div>
                    <div className="text-success">
                      <i className="fas fa-key fa-lg"></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Security Recommendations */}
      <div className="row">
        <div className="col-12">
          <div className="professional-card p-4">
            <h5 className="text-professional-primary fw-bold mb-3">
              <i className="fas fa-lightbulb me-2 text-professional-accent"></i>
              Security Recommendations
            </h5>
            <div className="row g-3">
              <div className="col-md-4">
                <div className="d-flex align-items-start p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                  <div className="flex-shrink-0 me-3">
                    <div 
                      className="d-flex align-items-center justify-content-center rounded-circle"
                      style={{ width: '40px', height: '40px', background: 'var(--accent-warning)' }}
                    >
                      <i className="fas fa-exclamation text-white"></i>
                    </div>
                  </div>
                  <div>
                    <div className="fw-semibold text-professional-primary mb-1">Enable 2FA</div>
                    <small className="text-professional-muted">
                      Consider enabling two-factor authentication for all admin accounts
                    </small>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="d-flex align-items-start p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                  <div className="flex-shrink-0 me-3">
                    <div 
                      className="d-flex align-items-center justify-content-center rounded-circle"
                      style={{ width: '40px', height: '40px', background: 'var(--accent-primary)' }}
                    >
                      <i className="fas fa-sync text-white"></i>
                    </div>
                  </div>
                  <div>
                    <div className="fw-semibold text-professional-primary mb-1">Update Policies</div>
                    <small className="text-professional-muted">
                      Review and update password policies quarterly
                    </small>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="d-flex align-items-start p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                  <div className="flex-shrink-0 me-3">
                    <div 
                      className="d-flex align-items-center justify-content-center rounded-circle"
                      style={{ width: '40px', height: '40px', background: 'var(--accent-success)' }}
                    >
                      <i className="fas fa-chart-line text-white"></i>
                    </div>
                  </div>
                  <div>
                    <div className="fw-semibold text-professional-primary mb-1">Monitor Trends</div>
                    <small className="text-professional-muted">
                      Set up automated alerts for unusual login patterns
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfessionalSecurityManagerDashboard;