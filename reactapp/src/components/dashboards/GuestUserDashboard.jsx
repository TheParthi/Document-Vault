import React, { useState, useEffect } from "react";
import { getDashboardStats } from "../../utils/dashboardApi";

function GuestUserDashboard() {
  const [, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [operationLoading, setOperationLoading] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getDashboardStats();
        setDashboardData(data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleGuestOperation = async (operation) => {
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

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="spinner-border text-professional-accent" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const publicDocuments = [
    { id: 1, name: "Public Policy Document.pdf", type: "PDF", size: "1.2 MB", category: "Policy" },
    { id: 2, name: "Company Overview.pdf", type: "PDF", size: "2.1 MB", category: "General" },
    { id: 3, name: "Terms of Service.pdf", type: "PDF", size: "890 KB", category: "Legal" },
    { id: 4, name: "Privacy Policy.pdf", type: "PDF", size: "1.5 MB", category: "Legal" },
    { id: 5, name: "User Guide.pdf", type: "PDF", size: "3.2 MB", category: "Documentation" }
  ];

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="sigma-text-gold fw-bold mb-1">
            <i className="fas fa-user me-3"></i>Guest User Dashboard
          </h2>
          <p className="text-white-50 mb-0">Limited access to public documents and information</p>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn sigma-btn-secondary"
            onClick={() => handleGuestOperation('request-access')}
            disabled={operationLoading}
          >
            <i className="fas fa-key me-2"></i>Request Access
            {operationLoading === 'request-access' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
          </button>
          <button 
            className="btn sigma-btn-primary"
            onClick={() => handleGuestOperation('contact-support')}
            disabled={operationLoading}
          >
            <i className="fas fa-envelope me-2"></i>Contact Support
            {operationLoading === 'contact-support' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-file-alt fa-2x text-info mb-3"></i>
            <h4 className="text-info fw-bold mb-2">{publicDocuments.length}</h4>
            <p className="text-white-50 small mb-0">Public Documents</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-eye fa-2x text-warning mb-3"></i>
            <h4 className="text-warning fw-bold mb-2">View Only</h4>
            <p className="text-white-50 small mb-0">Access Level</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-clock fa-2x sigma-text-gold mb-3"></i>
            <h4 className="sigma-text-gold fw-bold mb-2">2h</h4>
            <p className="text-white-50 small mb-0">Session Limit</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-shield-alt fa-2x text-success mb-3"></i>
            <h4 className="text-success fw-bold mb-2">Secure</h4>
            <p className="text-white-50 small mb-0">Connection</p>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-8">
          <div className="sigma-card p-4">
            <h5 className="sigma-text-gold fw-bold mb-3">
              <i className="fas fa-folder-open me-2"></i>Public Document Library
            </h5>
            <div className="table-responsive">
              <table className="table table-dark">
                <thead>
                  <tr>
                    <th>Document Name</th>
                    <th>Type</th>
                    <th>Size</th>
                    <th>Category</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {publicDocuments.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <i className="fas fa-file-pdf text-danger me-2"></i>
                        {doc.name}
                      </td>
                      <td>{doc.type}</td>
                      <td>{doc.size}</td>
                      <td>
                        <span className="badge bg-secondary">{doc.category}</span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-sm sigma-btn-primary me-2"
                          onClick={() => handleGuestOperation('view-document', doc.id)}
                          disabled={operationLoading}
                        >
                          <i className="fas fa-eye"></i> View
                          {operationLoading === `view-document-${doc.id}` && <div className="spinner-border spinner-border-sm ms-1" role="status"></div>}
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
              <i className="fas fa-info-circle me-2"></i>Guest Information
            </h5>
            <div className="mb-3">
              <div className="d-flex justify-content-between mb-2">
                <span className="text-white-50">Access Type</span>
                <span className="text-warning">Guest</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-white-50">Session Started</span>
                <span className="text-white-50">{new Date().toLocaleTimeString()}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-white-50">Documents Available</span>
                <span className="text-info">{publicDocuments.length}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-white-50">Download Permission</span>
                <span className="text-danger">Restricted</span>
              </div>
            </div>
          </div>
          <div className="sigma-card p-4">
            <h5 className="sigma-text-gold fw-bold mb-3">
              <i className="fas fa-user-plus me-2"></i>Upgrade Access
            </h5>
            <p className="text-white-50 mb-3">
              Get full access to all documents and features by registering for an account.
            </p>
            <div className="d-grid gap-2">
              <button 
                className="btn sigma-btn-primary"
                onClick={() => handleGuestOperation('register-account')}
                disabled={operationLoading}
              >
                <i className="fas fa-user-plus me-2"></i>Register Account
                {operationLoading === 'register-account' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
              <button 
                className="btn sigma-btn-secondary"
                onClick={() => handleGuestOperation('learn-more')}
                disabled={operationLoading}
              >
                <i className="fas fa-info me-2"></i>Learn More
                {operationLoading === 'learn-more' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GuestUserDashboard;