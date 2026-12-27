import React, { useState, useEffect } from "react";
import { getDashboardStats, getUserActivity, getCollaborationMetrics } from "../../utils/dashboardApi";

function CollaboratorDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [activityData, setActivityData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [operationLoading, setOperationLoading] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, userActivityData, collaborationData] = await Promise.all([
          getDashboardStats(),
          getUserActivity(),
          getCollaborationMetrics()
        ]);
        setDashboardData({ ...statsData, ...collaborationData });
        setActivityData(userActivityData);
      } catch (error) {
        console.error('Error fetching collaboration data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCollaborationOperation = async (operation, projectId = null) => {
    setOperationLoading(operation);
    try {
      const { performCollaborationOperation, showMessage } = await import('../../utils/dashboardApi');
      const result = await performCollaborationOperation(operation, { projectId });
      if (result.success) {
        showMessage(result.message, 'success');
        // Refresh data
        const [statsData, userActivityData, collaborationData] = await Promise.all([
          getDashboardStats(),
          getUserActivity(),
          getCollaborationMetrics()
        ]);
        setDashboardData({ ...statsData, ...collaborationData });
        setActivityData(userActivityData);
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

  // Generate projects from document data
  const projects = [
    { id: 1, name: "Document Management", members: dashboardData?.totalUsers || 5, progress: 75, deadline: "2024-02-15" },
    { id: 2, name: "Security Compliance", members: Math.floor((dashboardData?.totalUsers || 8) * 0.6), progress: 60, deadline: "2024-02-20" },
    { id: 3, name: "System Integration", members: Math.floor((dashboardData?.totalUsers || 12) * 0.8), progress: 40, deadline: "2024-03-01" }
  ];

  const recentActivity = activityData?.recentActivities?.slice(0, 5).map(activity => ({
    user: activity.user?.split('@')[0] || 'Unknown User',
    action: activity.action?.toLowerCase() || 'performed action',
    document: activity.target || 'document',
    time: new Date(activity.timestamp).toLocaleString()
  })) || [];

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="sigma-text-gold fw-bold mb-1">
            <i className="fas fa-users me-3"></i>Collaborator Dashboard
          </h2>
          <p className="text-white-50 mb-0">Collaborate on documents and projects</p>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn sigma-btn-secondary"
            onClick={() => handleCollaborationOperation('new-project')}
            disabled={operationLoading}
          >
            <i className="fas fa-plus me-2"></i>New Project
            {operationLoading === 'new-project' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
          </button>
          <button 
            className="btn sigma-btn-primary"
            onClick={() => handleCollaborationOperation('upload-document')}
            disabled={operationLoading}
          >
            <i className="fas fa-upload me-2"></i>Upload Document
            {operationLoading === 'upload-document' && <div className="spinner-border spinner-border-sm ms-2" role="status"></div>}
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-project-diagram fa-2x text-info mb-3"></i>
            <h4 className="text-info fw-bold mb-2">{projects.length}</h4>
            <p className="text-white-50 small mb-0">Active Projects</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-users fa-2x text-success mb-3"></i>
            <h4 className="text-success fw-bold mb-2">{dashboardData?.totalUsers || 25}</h4>
            <p className="text-white-50 small mb-0">Team Members</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-file-alt fa-2x sigma-text-gold mb-3"></i>
            <h4 className="sigma-text-gold fw-bold mb-2">{dashboardData?.totalDocuments || 48}</h4>
            <p className="text-white-50 small mb-0">Shared Documents</p>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 col-sm-6">
          <div className="sigma-card p-4 text-center h-100">
            <i className="fas fa-comments fa-2x text-warning mb-3"></i>
            <h4 className="text-warning fw-bold mb-2">{dashboardData?.documentsThisWeek || 12}</h4>
            <p className="text-white-50 small mb-0">Pending Reviews</p>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-8">
          <div className="sigma-card p-4">
            <h5 className="sigma-text-gold fw-bold mb-3">
              <i className="fas fa-tasks me-2"></i>Active Projects
            </h5>
            <div className="row g-3">
              {projects.map((project) => (
                <div key={project.id} className="col-md-6">
                  <div className="card bg-dark border-secondary">
                    <div className="card-body">
                      <h6 className="card-title text-white">{project.name}</h6>
                      <p className="card-text text-white-50 small">
                        <i className="fas fa-users me-1"></i>{project.members} members
                        <span className="ms-3">
                          <i className="fas fa-calendar me-1"></i>{project.deadline}
                        </span>
                      </p>
                      <div className="progress mb-2" style={{ height: "8px" }}>
                        <div 
                          className="progress-bar bg-success" 
                          style={{ width: `${project.progress}%` }}
                        ></div>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-white-50">{project.progress}% Complete</small>
                        <button 
                          className="btn btn-sm sigma-btn-primary"
                          onClick={() => handleCollaborationOperation('view-project', project.id)}
                          disabled={operationLoading}
                        >
                          <i className="fas fa-eye"></i>
                          {operationLoading === 'view-project' && <div className="spinner-border spinner-border-sm ms-1" role="status"></div>}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="sigma-card p-4">
            <h5 className="sigma-text-gold fw-bold mb-3">
              <i className="fas fa-history me-2"></i>Recent Activity
            </h5>
            <div className="list-group list-group-flush">
              {recentActivity.map((activity, index) => (
                <div key={index} className="list-group-item bg-transparent border-bottom border-secondary p-2">
                  <div className="d-flex align-items-start">
                    <i className="fas fa-user-circle fa-lg text-white-50 me-3 mt-1"></i>
                    <div className="flex-grow-1">
                      <p className="mb-1 text-white small">
                        <strong>{activity.user}</strong> {activity.action} <em>{activity.document}</em>
                      </p>
                      <small className="text-muted">{activity.time}</small>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CollaboratorDashboard;