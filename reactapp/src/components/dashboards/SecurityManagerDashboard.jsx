import React, { useState, useEffect } from "react";
import { useTranslation } from "../../utils/translations";
import { getSecurityMetrics } from "../../utils/dashboardApi";

function SecurityManagerDashboard() {
  const { t } = useTranslation();
  const [securityData, setSecurityData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [operationLoading, setOperationLoading] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getSecurityMetrics();
        setSecurityData(data);
      } catch (error) {
        console.error('Error fetching security data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSecurityOperation = async (operation) => {
    setOperationLoading(operation);
    try {
      const { performSecurityOperation, showMessage } = await import('../../utils/dashboardApi');
      const result = await performSecurityOperation(operation);
      if (result.success) {
        showMessage(result.message, 'success');
        // Refresh security data
        const data = await getSecurityMetrics();
        setSecurityData(data);
      } else {
        showMessage(result.error || 'Operation failed', 'error');
      }
    } catch (error) {
      const { showMessage } = await import('../../utils/dashboardApi');
      showMessage('Operation failed: ' + error.message, 'error');
    } finally {
      setOperationLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="spinner-border text-professional-accent" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const securityAlerts = securityData?.recentEvents?.map(event => ({
    type: event.type.replace('_', ' '),
    message: `${event.type} from ${event.user || 'Unknown'} at ${event.ip}`,
    time: new Date(event.timestamp).toLocaleString(),
    severity: event.type.includes('FAILED') ? 'high' : 'low'
  })) || [];

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-professional-accent fw-bold mb-1">
            <i className="fas fa-shield-alt me-3"></i>Security Manager Dashboard
          </h2>
          <p className="text-professional-muted mb-0">Monitor and manage system security</p>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-professional-secondary"
            onClick={() => handleSecurityOperation('security-scan')}
            disabled={operationLoading}
          >
            <i className="fas fa-search me-2"></i>Security Scan
            {operationLoading === 'security-scan' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
          </button>
          <button 
            className="btn btn-professional-primary"
            onClick={() => handleSecurityOperation('security-settings')}
            disabled={operationLoading}
          >
            <i className="fas fa-cog me-2"></i>Security Settings
            {operationLoading === 'security-settings' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-2 col-md-4 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-shield-check fa-2x text-success mb-3"></i>
            <h4 className="text-success fw-bold mb-2">{securityData?.threatLevel || 'Low'}</h4>
            <p className="text-professional-muted small mb-0">Threat Level</p>
          </div>
        </div>
        <div className="col-lg-2 col-md-4 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-exclamation-triangle fa-2x text-warning mb-3"></i>
            <h4 className="text-warning fw-bold mb-2">2</h4>
            <p className="text-professional-muted small mb-0">Active Threats</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-4 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-ban fa-2x text-danger mb-3"></i>
            <h4 className="text-danger fw-bold mb-2">{securityData?.loginAttempts?.blocked || 5}</h4>
            <p className="text-professional-muted small mb-0">Blocked Attempts</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-star fa-2x text-professional-accent mb-3"></i>
            <h4 className="text-professional-accent fw-bold mb-2">{Math.round(securityData?.loginAttempts?.successRate || 94)}%</h4>
            <p className="text-professional-muted small mb-0">Security Score</p>
          </div>
        </div>
        <div className="col-lg-2 col-md-6 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-clock fa-2x text-info mb-3"></i>
            <h6 className="text-info fw-bold mb-2">2h ago</h6>
            <p className="text-professional-muted small mb-0">Last Scan</p>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-8">
          <div className="professional-card p-4">
            <h5 className="text-professional-accent fw-bold mb-3">
              <i className="fas fa-bell me-2"></i>Security Alerts
            </h5>
            <div className="list-group list-group-flush">
              {securityAlerts.length > 0 ? securityAlerts.slice(0, 5).map((alert, index) => (
                <div key={index} className={`list-group-item bg-transparent border-bottom p-3`}>
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="d-flex">
                      <i className={`fas fa-circle me-3 mt-1 ${
                        alert.severity === 'high' ? 'text-danger' : 
                        alert.severity === 'medium' ? 'text-warning' : 'text-info'
                      }`}></i>
                      <div>
                        <h6 className="mb-1 text-professional-primary">{alert.type}</h6>
                        <p className="mb-1 text-professional-muted">{alert.message}</p>
                        <small className="text-professional-muted">{alert.time}</small>
                      </div>
                    </div>
                    <span className={`badge ${
                      alert.severity === 'high' ? 'bg-danger' : 
                      alert.severity === 'medium' ? 'bg-warning' : 'bg-info'
                    }`}>
                      {alert.severity.toUpperCase()}
                    </span>
                  </div>
                </div>
              )) : (
                <div className="text-center py-4">
                  <p className="text-professional-muted">No recent security alerts</p>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="professional-card p-4 mb-3">
            <h5 className="text-professional-accent fw-bold mb-3">
              <i className="fas fa-tools me-2"></i>Security Tools
            </h5>
            <div className="d-grid gap-2">
              <button 
                className="btn btn-professional-primary"
                onClick={() => handleSecurityOperation('run-security-scan')}
                disabled={operationLoading}
              >
                <i className="fas fa-search me-2"></i>Run Security Scan
                {operationLoading === 'run-security-scan' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
              <button 
                className="btn btn-professional-secondary"
                onClick={() => handleSecurityOperation('access-control')}
                disabled={operationLoading}
              >
                <i className="fas fa-user-shield me-2"></i>Access Control
                {operationLoading === 'access-control' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
              <button 
                className="btn btn-professional-secondary"
                onClick={() => handleSecurityOperation('encryption-settings')}
                disabled={operationLoading}
              >
                <i className="fas fa-key me-2"></i>Encryption Settings
                {operationLoading === 'encryption-settings' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
              <button 
                className="btn btn-professional-secondary"
                onClick={() => handleSecurityOperation('audit-logs')}
                disabled={operationLoading}
              >
                <i className="fas fa-history me-2"></i>Audit Logs
                {operationLoading === 'audit-logs' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
            </div>
          </div>
          <div className="professional-card p-4">
            <h5 className="text-professional-accent fw-bold mb-3">
              <i className="fas fa-chart-pie me-2"></i>Security Metrics
            </h5>
            <div className="mb-3">
              <div className="d-flex justify-content-between mb-1">
                <span className="text-professional-muted">Firewall Status</span>
                <span className="text-success">Active</span>
              </div>
              <div className="d-flex justify-content-between mb-1">
                <span className="text-professional-muted">Encryption</span>
                <span className="text-professional-muted">Not set up</span>
              </div>
              <div className="d-flex justify-content-between mb-1">
                <span className="text-professional-muted">2FA Enabled</span>
                <span className="text-success">98% Users</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SecurityManagerDashboard;