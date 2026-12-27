import React, { useState, useEffect } from "react";
import { getDashboardStats, getVaultOverview } from "../../utils/dashboardApi";

function VaultOwnerDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [operationLoading, setOperationLoading] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, vaultData] = await Promise.all([
          getDashboardStats(),
          getVaultOverview()
        ]);
        setDashboardData({ ...statsData, ...vaultData });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        try {
          const statsData = await getDashboardStats();
          setDashboardData(statsData);
        } catch (fallbackError) {
          console.error('Error fetching fallback data:', fallbackError);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleVaultOperation = async (operation, vaultId = null) => {
    setOperationLoading(operation);
    try {
      const { performVaultOperation, showMessage } = await import('../../utils/dashboardApi');
      const result = await performVaultOperation(operation, { vaultId });
      if (result.success) {
        showMessage(result.message, 'success');
        // Refresh data after successful operation
        const [statsData, vaultData] = await Promise.all([
          getDashboardStats(),
          getVaultOverview()
        ]);
        setDashboardData({ ...statsData, ...vaultData });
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

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const vaults = dashboardData?.vaults?.map(vault => ({
    name: vault.name,
    docs: vault.documentCount || 0,
    size: formatBytes((dashboardData?.totalStorage || 0) / (dashboardData?.vaults?.length || 1)),
    status: vault.status
  })) || [
    { name: "Corporate Documents", docs: Math.round((dashboardData?.totalDocuments || 0) * 0.4), size: formatBytes((dashboardData?.totalStorage || 0) * 0.4), status: "Active" },
    { name: "Legal Archive", docs: Math.round((dashboardData?.totalDocuments || 0) * 0.3), size: formatBytes((dashboardData?.totalStorage || 0) * 0.3), status: "Active" },
    { name: "Financial Records", docs: Math.round((dashboardData?.totalDocuments || 0) * 0.2), size: formatBytes((dashboardData?.totalStorage || 0) * 0.2), status: "Active" },
    { name: "HR Documents", docs: Math.round((dashboardData?.totalDocuments || 0) * 0.1), size: formatBytes((dashboardData?.totalStorage || 0) * 0.1), status: "Maintenance" }
  ];

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-professional-accent fw-bold mb-1">
            <i className="fas fa-key me-3"></i>Vault Owner Dashboard
          </h2>
          <p className="text-professional-muted mb-0">Manage and oversee all document vaults</p>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-professional-secondary"
            onClick={() => handleVaultOperation('create-vault')}
            disabled={operationLoading}
          >
            <i className="fas fa-plus me-2"></i>Create Vault
            {operationLoading === 'create-vault' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
          </button>
          <button 
            className="btn btn-professional-primary"
            onClick={() => handleVaultOperation('vault-settings')}
            disabled={operationLoading}
          >
            <i className="fas fa-cog me-2"></i>Vault Settings
            {operationLoading === 'vault-settings' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-2 col-md-4 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-archive fa-2x text-professional-accent mb-3"></i>
            <h4 className="text-professional-accent fw-bold mb-2">{dashboardData?.totalVaults || 4}</h4>
            <p className="text-professional-muted small mb-0">Total Vaults</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-4 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-file-alt fa-2x text-info mb-3"></i>
            <h4 className="text-info fw-bold mb-2">{(dashboardData?.totalDocuments || 0).toLocaleString()}</h4>
            <p className="text-professional-muted small mb-0">Total Documents</p>
          </div>
        </div>
        <div className="col-lg-2 col-md-4 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-hdd fa-2x text-warning mb-3"></i>
            <h4 className="text-warning fw-bold mb-2">85%</h4>
            <p className="text-professional-muted small mb-0">Storage Used</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-users fa-2x text-success mb-3"></i>
            <h4 className="text-success fw-bold mb-2">{dashboardData?.totalUsers || 0}</h4>
            <p className="text-professional-muted small mb-0">Active Users</p>
          </div>
        </div>
        <div className="col-lg-2 col-md-6 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-chart-line fa-2x text-success mb-3"></i>
            <h4 className="text-success fw-bold mb-2">+15%</h4>
            <p className="text-professional-muted small mb-0">Monthly Growth</p>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-8">
          <div className="professional-card p-4">
            <h5 className="text-professional-accent fw-bold mb-3">
              <i className="fas fa-folder-open me-2"></i>Vault Overview
            </h5>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Vault Name</th>
                    <th>Documents</th>
                    <th>Size</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vaults.map((vault, index) => (
                    <tr key={index}>
                      <td>{vault.name}</td>
                      <td>{vault.docs}</td>
                      <td>{vault.size}</td>
                      <td>
                        <span className={`badge ${vault.status === 'Active' ? 'bg-success' : 'bg-warning'}`}>
                          {vault.status}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-sm btn-professional-secondary me-2"
                          onClick={() => handleVaultOperation('view-vault', index)}
                          disabled={operationLoading}
                        >
                          <i className="fas fa-eye"></i>
                        </button>
                        <button 
                          className="btn btn-sm btn-professional-primary"
                          onClick={() => handleVaultOperation('configure-vault', index)}
                          disabled={operationLoading}
                        >
                          <i className="fas fa-cog"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="professional-card p-4">
            <h5 className="text-professional-accent fw-bold mb-3">
              <i className="fas fa-tasks me-2"></i>Quick Actions
            </h5>
            <div className="d-grid gap-2">
              <button 
                className="btn btn-professional-primary"
                onClick={() => handleVaultOperation('create-new-vault')}
                disabled={operationLoading}
              >
                <i className="fas fa-plus me-2"></i>Create New Vault
                {operationLoading === 'create-new-vault' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
              <button 
                className="btn btn-professional-secondary"
                onClick={() => handleVaultOperation('manage-permissions')}
                disabled={operationLoading}
              >
                <i className="fas fa-users-cog me-2"></i>Manage Permissions
                {operationLoading === 'manage-permissions' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
              <button 
                className="btn btn-professional-secondary"
                onClick={() => handleVaultOperation('export-data')}
                disabled={operationLoading}
              >
                <i className="fas fa-download me-2"></i>Export Data
                {operationLoading === 'export-data' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
              <button 
                className="btn btn-professional-secondary"
                onClick={() => handleVaultOperation('security-audit')}
                disabled={operationLoading}
              >
                <i className="fas fa-shield-alt me-2"></i>Security Audit
                {operationLoading === 'security-audit' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VaultOwnerDashboard;