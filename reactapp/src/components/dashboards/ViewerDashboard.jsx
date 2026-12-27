import React, { useState, useEffect } from "react";
import { getDashboardStats } from "../../utils/dashboardApi";

function ViewerDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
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

  const handleDocumentOperation = async (operation, docId = null) => {
    setOperationLoading(`${operation}-${docId}`);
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

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getFileType = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    if (ext === 'pdf') return 'PDF';
    if (['xlsx', 'xls'].includes(ext)) return 'Excel';
    if (['docx', 'doc'].includes(ext)) return 'Word';
    if (['pptx', 'ppt'].includes(ext)) return 'PowerPoint';
    return 'Document';
  };

  const documents = dashboardData?.recentDocuments?.length > 0 ? dashboardData.recentDocuments.map(doc => ({
    id: doc.id,
    name: doc.originalFileName || doc.fileName || 'Unknown Document',
    type: getFileType(doc.originalFileName || doc.fileName || ''),
    size: formatBytes(doc.fileSize || 0),
    modified: new Date(doc.createdAt).toLocaleDateString()
  })) : [
    { id: 1, name: "Company Policy.pdf", type: "PDF", size: "2.5 MB", modified: "2024-01-15" },
    { id: 2, name: "Financial Report Q4.xlsx", type: "Excel", size: "1.8 MB", modified: "2024-01-14" },
    { id: 3, name: "Project Proposal.docx", type: "Word", size: "890 KB", modified: "2024-01-13" },
    { id: 4, name: "Presentation Slides.pptx", type: "PowerPoint", size: "3.2 MB", modified: "2024-01-12" },
    { id: 5, name: "User Manual.pdf", type: "PDF", size: "1.2 MB", modified: "2024-01-11" }
  ];

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="sigma-text-gold fw-bold mb-1">
            <i className="fas fa-eye me-3"></i>Document Viewer Dashboard
          </h2>
          <p className="text-white-50 mb-0">View and access authorized documents</p>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn sigma-btn-secondary"
            onClick={() => handleDocumentOperation('search-documents')}
            disabled={operationLoading}
          >
            <i className="fas fa-search me-2"></i>Search Documents
            {operationLoading === 'search-documents' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
          </button>
          <button 
            className="btn sigma-btn-primary"
            onClick={() => handleDocumentOperation('filter-documents')}
            disabled={operationLoading}
          >
            <i className="fas fa-filter me-2"></i>Filter
            {operationLoading === 'filter-documents' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-file-alt fa-2x text-info mb-3"></i>
            <h4 className="text-info fw-bold mb-2">{dashboardData?.totalDocuments || 0}</h4>
            <p className="text-white-50 small mb-0">Available Documents</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-eye fa-2x text-success mb-3"></i>
            <h4 className="text-success fw-bold mb-2">Read Only</h4>
            <p className="text-white-50 small mb-0">Access Level</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-download fa-2x sigma-text-gold mb-3"></i>
            <h4 className="sigma-text-gold fw-bold mb-2">Allowed</h4>
            <p className="text-white-50 small mb-0">Download Permission</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-clock fa-2x text-warning mb-3"></i>
            <h4 className="text-warning fw-bold mb-2">24h</h4>
            <p className="text-white-50 small mb-0">Session Timeout</p>
          </div>
        </div>
      </div>

      <div className="sigma-card p-4">
        <h5 className="sigma-text-gold fw-bold mb-3">
          <i className="fas fa-folder-open me-2"></i>Document Library
        </h5>
        <div className="table-responsive">
          <table className="table table-dark">
            <thead>
              <tr>
                <th>Document Name</th>
                <th>Type</th>
                <th>Size</th>
                <th>Last Modified</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents.length > 0 ? documents.map((doc) => (
                <tr key={doc.id}>
                  <td>
                    <i className={`fas ${
                      doc.type === 'PDF' ? 'fa-file-pdf text-danger' :
                      doc.type === 'Excel' ? 'fa-file-excel text-success' :
                      doc.type === 'Word' ? 'fa-file-word text-primary' :
                      'fa-file-powerpoint text-warning'
                    } me-2`}></i>
                    {doc.name}
                  </td>
                  <td>{doc.type}</td>
                  <td>{doc.size}</td>
                  <td>{doc.modified}</td>
                  <td>
                    <button 
                      className="btn btn-sm sigma-btn-primary me-2"
                      onClick={() => handleDocumentOperation('view-document', doc.id)}
                      disabled={operationLoading}
                    >
                      <i className="fas fa-eye"></i> View
                      {operationLoading === `view-document-${doc.id}` && <div className="spinner-border spinner-border-sm ms-1" role="status"></div>}
                    </button>
                    <button 
                      className="btn btn-sm sigma-btn-secondary"
                      onClick={() => handleDocumentOperation('download-document', doc.id)}
                      disabled={operationLoading}
                    >
                      <i className="fas fa-download"></i> Download
                      {operationLoading === `download-document-${doc.id}` && <div className="spinner-border spinner-border-sm ms-1" role="status"></div>}
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="text-center py-4">
                    <p className="text-white-50">No documents available</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ViewerDashboard;