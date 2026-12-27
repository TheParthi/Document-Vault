import React, { useState, useEffect } from "react";
import { getDashboardStats, getComplianceReport } from "../../utils/dashboardApi";

function ExternalAuditorDashboard() {
  const [, setAuditData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [operationLoading, setOperationLoading] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, complianceData] = await Promise.all([
          getDashboardStats(),
          getComplianceReport()
        ]);
        setAuditData({ ...statsData, ...complianceData });
      } catch (error) {
        console.error('Error fetching audit data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleAuditOperation = async (operation, itemId = null) => {
    setOperationLoading(operation);
    try {
      const { mockOperation, showMessage } = await import('../../utils/dashboardApi');
      const result = await mockOperation(operation);
      if (result.success) {
        showMessage(result.message, 'success');
        // Refresh data
        const [statsData, complianceData] = await Promise.all([
          getDashboardStats(),
          getComplianceReport()
        ]);
        setAuditData({ ...statsData, ...complianceData });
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

  const auditItems = [
    { id: 1, area: "Document Security", status: "In Progress", priority: "High", lastReview: "2024-01-15" },
    { id: 2, area: "Access Controls", status: "Completed", priority: "Medium", lastReview: "2024-01-10" },
    { id: 3, area: "Data Retention", status: "Pending", priority: "High", lastReview: "2024-01-05" },
    { id: 4, area: "User Permissions", status: "In Progress", priority: "Low", lastReview: "2024-01-12" }
  ];

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-professional-accent fw-bold mb-1">
            <i className="fas fa-search me-3"></i>External Auditor Dashboard
          </h2>
          <p className="text-professional-muted mb-0">Independent audit and compliance verification</p>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-professional-secondary"
            onClick={() => handleAuditOperation('generate-audit-report')}
            disabled={operationLoading}
          >
            <i className="fas fa-file-alt me-2"></i>Generate Report
            {operationLoading === 'generate-audit-report' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
          </button>
          <button 
            className="btn btn-professional-primary"
            onClick={() => handleAuditOperation('start-new-audit')}
            disabled={operationLoading}
          >
            <i className="fas fa-play me-2"></i>Start Audit
            {operationLoading === 'start-new-audit' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-clipboard-check fa-2x text-success mb-3"></i>
            <h4 className="text-success fw-bold mb-2">12</h4>
            <p className="text-professional-muted small mb-0">Audits Completed</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-clock fa-2x text-warning mb-3"></i>
            <h4 className="text-warning fw-bold mb-2">3</h4>
            <p className="text-professional-muted small mb-0">In Progress</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-exclamation-triangle fa-2x text-danger mb-3"></i>
            <h4 className="text-danger fw-bold mb-2">2</h4>
            <p className="text-professional-muted small mb-0">Issues Found</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="professional-card p-4 text-center h-100">
            <i className="fas fa-star fa-2x text-professional-accent mb-3"></i>
            <h4 className="text-professional-accent fw-bold mb-2">94%</h4>
            <p className="text-professional-muted small mb-0">Compliance Score</p>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-8">
          <div className="professional-card p-4">
            <h5 className="text-professional-accent fw-bold mb-3">
              <i className="fas fa-list-check me-2"></i>Audit Areas
            </h5>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Audit Area</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Last Review</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {auditItems.map((item) => (
                    <tr key={item.id}>
                      <td>{item.area}</td>
                      <td>
                        <span className={`badge ${
                          item.status === 'Completed' ? 'bg-success' : 
                          item.status === 'In Progress' ? 'bg-warning' : 'bg-secondary'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${
                          item.priority === 'High' ? 'bg-danger' : 
                          item.priority === 'Medium' ? 'bg-warning' : 'bg-info'
                        }`}>
                          {item.priority}
                        </span>
                      </td>
                      <td>{item.lastReview}</td>
                      <td>
                        <button 
                          className="btn btn-sm btn-professional-secondary me-2"
                          onClick={() => handleAuditOperation('review-audit-area', item.id)}
                          disabled={operationLoading}
                        >
                          <i className="fas fa-eye"></i>
                        </button>
                        <button 
                          className="btn btn-sm btn-professional-primary"
                          onClick={() => handleAuditOperation('audit-area', item.id)}
                          disabled={operationLoading}
                        >
                          <i className="fas fa-search"></i>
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
          <div className="professional-card p-4 mb-3">
            <h5 className="text-professional-accent fw-bold mb-3">
              <i className="fas fa-tools me-2"></i>Audit Tools
            </h5>
            <div className="d-grid gap-2">
              <button 
                className="btn btn-professional-primary"
                onClick={() => handleAuditOperation('compliance-check')}
                disabled={operationLoading}
              >
                <i className="fas fa-check-circle me-2"></i>Compliance Check
                {operationLoading === 'compliance-check' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
              <button 
                className="btn btn-professional-secondary"
                onClick={() => handleAuditOperation('security-assessment')}
                disabled={operationLoading}
              >
                <i className="fas fa-shield-alt me-2"></i>Security Assessment
                {operationLoading === 'security-assessment' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
              <button 
                className="btn btn-professional-secondary"
                onClick={() => handleAuditOperation('data-integrity-check')}
                disabled={operationLoading}
              >
                <i className="fas fa-database me-2"></i>Data Integrity
                {operationLoading === 'data-integrity-check' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
              <button 
                className="btn btn-professional-secondary"
                onClick={() => handleAuditOperation('export-findings')}
                disabled={operationLoading}
              >
                <i className="fas fa-download me-2"></i>Export Findings
                {operationLoading === 'export-findings' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
            </div>
          </div>
          <div className="professional-card p-4">
            <h5 className="text-professional-accent fw-bold mb-3">
              <i className="fas fa-chart-pie me-2"></i>Audit Summary
            </h5>
            <div className="mb-3">
              <div className="d-flex justify-content-between mb-1">
                <span className="text-professional-muted">Overall Score</span>
                <span className="text-success">94%</span>
              </div>
              <div className="d-flex justify-content-between mb-1">
                <span className="text-professional-muted">Areas Reviewed</span>
                <span className="text-info">15/18</span>
              </div>
              <div className="d-flex justify-content-between mb-1">
                <span className="text-professional-muted">Critical Issues</span>
                <span className="text-danger">2</span>
              </div>
              <div className="d-flex justify-content-between mb-1">
                <span className="text-professional-muted">Next Review</span>
                <span className="text-professional-muted">Feb 15, 2024</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ExternalAuditorDashboard;