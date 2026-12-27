import React, { useState, useEffect } from "react";
import { useTranslation } from "../../utils/translations";
import { getDashboardStats, getSystemHealth } from "../../utils/dashboardApi";

function SystemAdminDashboard() {
  const { t } = useTranslation();
  const [systemStats, setSystemStats] = useState(null);
  const [systemHealth, setSystemHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, healthData] = await Promise.all([
          getDashboardStats(),
          getSystemHealth()
        ]);
        setSystemStats(statsData);
        setSystemHealth(healthData);
      } catch (error) {
        console.error('Error fetching system data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="spinner-border text-professional-accent" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const [operationLoading, setOperationLoading] = useState(null);

  const handleOperation = async (operation) => {
    setOperationLoading(operation);
    try {
      const { mockOperation, showMessage } = await import('../../utils/dashboardApi');
      const result = await mockOperation(operation);
      if (result.success) {
        showMessage(result.message, 'success');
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

  const menuItems = [
    { icon: "fa-users-cog", title: "User Management", desc: "Manage all system users and roles", action: "User Management" },
    { icon: "fa-server", title: "System Configuration", desc: "Configure system settings and parameters", action: "System Configuration" },
    { icon: "fa-shield-alt", title: "Security Settings", desc: "Manage security policies and access controls", action: "Security Settings" },
    { icon: "fa-database", title: "Database Management", desc: "Monitor and maintain database operations", action: "Database Management" },
    { icon: "fa-chart-line", title: "System Analytics", desc: "View system performance and usage analytics", action: "System Analytics" },
    { icon: "fa-cog", title: "System Maintenance", desc: "Perform system maintenance tasks", action: "System Maintenance" }
  ];

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-professional-accent fw-bold mb-1">
            <i className="fas fa-cogs me-3"></i>{t("System Administrator Dashboard")}
          </h2>
          <p className="text-professional-muted mb-0">{t("Complete system control and management")}</p>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-professional-secondary"
            onClick={() => handleOperation('View System Alerts')}
            disabled={operationLoading}
          >
            <i className="fas fa-bell me-2"></i>Alerts (3)
          </button>
          <button 
            className="btn btn-professional-primary"
            onClick={() => handleOperation('Open System Tools')}
            disabled={operationLoading}
          >
            <i className="fas fa-tools me-2"></i>System Tools
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-2 col-md-4 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-users fa-2x text-professional-accent mb-3"></i>
            <h4 className="text-professional-accent fw-bold mb-2">{systemStats?.totalUsers || 0}</h4>
            <p className="text-professional-muted small mb-0">Total Users</p>
          </div>
        </div>
        <div className="col-lg-2 col-md-4 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-user-check fa-2x text-success mb-3"></i>
            <h4 className="text-success fw-bold mb-2">{Math.round((systemStats?.totalUsers || 0) * 0.6)}</h4>
            <p className="text-professional-muted small mb-0">Active Users</p>
          </div>
        </div>
        <div className="col-lg-2 col-md-4 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-heartbeat fa-2x text-success mb-3"></i>
            <h4 className="text-success fw-bold mb-2">{systemHealth?.status === 'HEALTHY' ? '98' : '85'}%</h4>
            <p className="text-professional-muted small mb-0">System Health</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-hdd fa-2x text-warning mb-3"></i>
            <h4 className="text-warning fw-bold mb-2">{systemHealth?.memoryUsage ? Math.round(systemHealth.memoryUsage.usagePercentage) : 75}%</h4>
            <p className="text-professional-muted small mb-0">Memory Used</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-exclamation-triangle fa-2x text-danger mb-3"></i>
            <h4 className="text-danger fw-bold mb-2">3</h4>
            <p className="text-professional-muted small mb-0">Security Alerts</p>
          </div>
        </div>
      </div>

      <div className="row g-3">
        {menuItems.map((item, index) => (
          <div key={index} className="col-md-4">
            <div 
              className="professional-card p-4 h-100" 
              style={{ cursor: 'pointer' }}
              onClick={() => handleOperation(item.action)}
            >
              <div className="d-flex align-items-start">
                <div className="me-3">
                  <i className={`fas ${item.icon} fa-2x text-professional-accent`}></i>
                </div>
                <div className="flex-grow-1">
                  <h5 className="text-professional-accent fw-bold mb-2">{item.title}</h5>
                  <p className="text-professional-muted mb-0">{item.desc}</p>
                  {operationLoading === item.action && (
                    <div className="mt-2">
                      <div className="spinner-border spinner-border-sm text-professional-accent" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))
      </div>
    </div>
  );
}

export default SystemAdminDashboard;