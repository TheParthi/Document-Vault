import React, { useState, useEffect } from "react";
import { getComplianceReport } from "../../utils/dashboardApi";

function ComplianceOfficerDashboard() {
  const [complianceData, setComplianceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [operationLoading, setOperationLoading] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getComplianceReport();
        setComplianceData(data);
      } catch (error) {
        console.error('Error fetching compliance data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleComplianceOperation = async (operation, itemId = null) => {
    setOperationLoading(operation);
    try {
      const { performComplianceOperation, showMessage } = await import('../../utils/dashboardApi');
      const result = await performComplianceOperation(operation, { itemId });
      if (result.success) {
        showMessage(result.message, 'success');
        // Refresh compliance data
        const data = await getComplianceReport();
        setComplianceData(data);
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

  const complianceStats = {
    complianceScore: complianceData?.auditTrail?.complianceScore || 95,
    pendingReviews: complianceData?.documentCompliance?.pendingReview || 0,
    completedAudits: Math.floor((complianceData?.auditTrail?.totalEvents || 0) / 100),
    violations: complianceData?.recentViolations?.length || 0,
    nextAudit: "15 days"
  };

  const complianceItems = complianceData?.complianceStandards || [];

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="sigma-text-gold fw-bold mb-1">
            <i className="fas fa-balance-scale me-3"></i>Compliance Officer Dashboard
          </h2>
          <p className="text-white-50 mb-0">Monitor regulatory compliance and audit requirements</p>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn sigma-btn-secondary"
            onClick={() => handleComplianceOperation('generate-report')}
            disabled={operationLoading}
          >
            <i className="fas fa-file-alt me-2"></i>Generate Report
            {operationLoading === 'generate-report' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
          </button>
          <button 
            className="btn sigma-btn-primary"
            onClick={() => handleComplianceOperation('start-audit')}
            disabled={operationLoading}
          >
            <i className="fas fa-search me-2"></i>Start Audit
            {operationLoading === 'start-audit' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-2 col-md-4 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-check-circle fa-2x text-success mb-3"></i>
            <h4 className="text-success fw-bold mb-2">{complianceStats.complianceScore}%</h4>
            <p className="text-white-50 small mb-0">Compliance Score</p>
          </div>
        </div>
        <div className="col-lg-2 col-md-4 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-clock fa-2x text-warning mb-3"></i>
            <h4 className="text-warning fw-bold mb-2">{complianceStats.pendingReviews}</h4>
            <p className="text-white-50 small mb-0">Pending Reviews</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-4 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-clipboard-check fa-2x text-info mb-3"></i>
            <h4 className="text-info fw-bold mb-2">{complianceStats.completedAudits}</h4>
            <p className="text-white-50 small mb-0">Completed Audits</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-exclamation-triangle fa-2x text-danger mb-3"></i>
            <h4 className="text-danger fw-bold mb-2">{complianceStats.violations}</h4>
            <p className="text-white-50 small mb-0">Active Violations</p>
          </div>
        </div>
        <div className="col-lg-2 col-md-6 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-calendar fa-2x sigma-text-gold mb-3"></i>
            <h6 className="sigma-text-gold fw-bold mb-2">{complianceStats.nextAudit}</h6>
            <p className="text-white-50 small mb-0">Next Audit</p>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-8">
          <div className="sigma-card p-4">
            <h5 className="sigma-text-gold fw-bold mb-3">
              <i className="fas fa-list-check me-2"></i>Compliance Standards
            </h5>
            <div className="table-responsive">
              <table className="table table-dark">
                <thead>
                  <tr>
                    <th>Standard</th>
                    <th>Status</th>
                    <th>Last Review</th>
                    <th>Next Review</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {complianceItems.map((item, index) => (
                    <tr key={index}>
                      <td>{item.standard}</td>
                      <td>
                        <span className={`badge ${
                          item.status === 'Compliant' ? 'bg-success' : 'bg-warning'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td>{item.lastReview ? new Date(item.lastReview).toLocaleDateString() : 'N/A'}</td>
                      <td>{item.nextReview ? new Date(item.nextReview).toLocaleDateString() : 'N/A'}</td>
                      <td>
                        <button 
                          className="btn btn-sm sigma-btn-secondary me-2"
                          onClick={() => handleComplianceOperation('view-standard', index)}
                          disabled={operationLoading}
                        >
                          <i className="fas fa-eye"></i>
                        </button>
                        <button 
                          className="btn btn-sm sigma-btn-primary"
                          onClick={() => handleComplianceOperation('edit-standard', index)}
                          disabled={operationLoading}
                        >
                          <i className="fas fa-edit"></i>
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
          <div className="sigma-card p-4 mb-3">
            <h5 className="sigma-text-gold fw-bold mb-3">
              <i className="fas fa-tasks me-2"></i>Compliance Actions
            </h5>
            <div className="d-grid gap-2">
              <button 
                className="btn sigma-btn-primary"
                onClick={() => handleComplianceOperation('new-audit')}
                disabled={operationLoading}
              >
                <i className="fas fa-plus me-2"></i>New Audit
                {operationLoading === 'new-audit' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
              <button 
                className="btn sigma-btn-secondary"
                onClick={() => handleComplianceOperation('export-report')}
                disabled={operationLoading}
              >
                <i className="fas fa-file-download me-2"></i>Export Report
                {operationLoading === 'export-report' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
              <button 
                className="btn sigma-btn-secondary"
                onClick={() => handleComplianceOperation('schedule-review')}
                disabled={operationLoading}
              >
                <i className="fas fa-calendar-alt me-2"></i>Schedule Review
                {operationLoading === 'schedule-review' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
              <button 
                className="btn sigma-btn-secondary"
                onClick={() => handleComplianceOperation('set-reminders')}
                disabled={operationLoading}
              >
                <i className="fas fa-bell me-2"></i>Set Reminders
                {operationLoading === 'set-reminders' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
            </div>
          </div>
          <div className="sigma-card p-4">
            <h5 className="sigma-text-gold fw-bold mb-3">
              <i className="fas fa-chart-bar me-2"></i>Compliance Trends
            </h5>
            <div className="mb-3">
              <div className="d-flex justify-content-between mb-2">
                <span className="text-white-50">This Month</span>
                <span className="text-success">+2%</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-white-50">Last Quarter</span>
                <span className="text-success">+5%</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-white-50">Year to Date</span>
                <span className="text-success">+8%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ComplianceOfficerDashboard;