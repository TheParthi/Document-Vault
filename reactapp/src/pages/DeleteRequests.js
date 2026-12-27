import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const DeleteRequests = () => {
  const { isAdmin } = useAuth();
  const [filter, setFilter] = useState('all');

  const requests = [
    {
      id: 1,
      document: { name: 'Old_Project_Report.pdf', size: '2.4 MB', category: 'Reports' },
      user: { name: 'John Doe', email: 'john.doe@example.com' },
      reason: 'This document is outdated and no longer needed for the project.',
      status: 'PENDING',
      requestedAt: '2024-01-20T10:30:00Z',
      processedAt: null,
      adminResponse: null
    },
    {
      id: 2,
      document: { name: 'Draft_Presentation.pptx', size: '5.2 MB', category: 'Presentations' },
      user: { name: 'Jane Smith', email: 'jane.smith@example.com' },
      reason: 'Uploaded by mistake, final version already exists.',
      status: 'APPROVED',
      requestedAt: '2024-01-19T14:15:00Z',
      processedAt: '2024-01-19T16:30:00Z',
      adminResponse: 'Request approved. Document has been deleted.'
    },
    {
      id: 3,
      document: { name: 'Personal_Notes.txt', size: '15 KB', category: 'Documents' },
      user: { name: 'Mike Johnson', email: 'mike.johnson@example.com' },
      reason: 'Contains personal information that should not be stored here.',
      status: 'REJECTED',
      requestedAt: '2024-01-18T09:45:00Z',
      processedAt: '2024-01-18T11:20:00Z',
      adminResponse: 'Document contains important project information. Please review and redact personal details instead.'
    }
  ];

  const filteredRequests = requests.filter(request => {
    if (filter === 'all') return true;
    return request.status === filter;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-600';
      case 'APPROVED': return 'bg-green-100 text-green-600';
      case 'REJECTED': return 'bg-red-100 text-red-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING': return '🕒';
      case 'APPROVED': return '✅';
      case 'REJECTED': return '❌';
      default: return '🕒';
    }
  };

  const handleApprove = (requestId) => {
    const response = prompt('Enter admin response (optional):');
    if (response !== null) {
      alert(`Request ${requestId} approved: ${response || 'No response'}`);
    }
  };

  const handleReject = (requestId) => {
    const response = prompt('Enter reason for rejection:');
    if (response) {
      alert(`Request ${requestId} rejected: ${response}`);
    }
  };

  const submitDeleteRequest = () => {
    const reason = prompt('Enter reason for deletion request:');
    if (reason) {
      alert(`Delete request submitted: ${reason}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Delete Requests</h1>
          <p className="text-white/70">
            {isAdmin 
              ? 'Review and manage document deletion requests'
              : 'Track your document deletion requests'
            }
          </p>
        </div>
        {!isAdmin && (
          <button onClick={submitDeleteRequest} className="btn-primary">
            🗑️ New Request
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="text-3xl mr-4">🗑️</div>
            <div>
              <p className="text-sm text-gray-600">Total Requests</p>
              <p className="text-2xl font-bold text-gray-800">{requests.length}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center">
            <div className="text-3xl mr-4">🕒</div>
            <div>
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-800">
                {requests.filter(r => r.status === 'PENDING').length}
              </p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center">
            <div className="text-3xl mr-4">✅</div>
            <div>
              <p className="text-sm text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-gray-800">
                {requests.filter(r => r.status === 'APPROVED').length}
              </p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center">
            <div className="text-3xl mr-4">❌</div>
            <div>
              <p className="text-sm text-gray-600">Rejected</p>
              <p className="text-2xl font-bold text-gray-800">
                {requests.filter(r => r.status === 'REJECTED').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="card">
        <div className="flex items-center space-x-4">
          <span className="text-gray-700 font-medium">Filter by status:</span>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="input-field"
          >
            <option value="all">All Requests</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-6xl mb-4">🗑️</div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">No delete requests found</h3>
            <p className="text-gray-600">
              {filter === 'all' 
                ? 'No deletion requests have been submitted yet.'
                : `No ${filter.toLowerCase()} requests found.`
              }
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <div key={request.id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* Document Info */}
                  <div className="flex items-center mb-3">
                    <div className="text-3xl mr-3">📄</div>
                    <div>
                      <h3 className="text-lg font-medium text-gray-800">
                        {request.document.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {request.document.size} • {request.document.category}
                      </p>
                    </div>
                  </div>

                  {/* User Info */}
                  <div className="mb-3">
                    <p className="text-sm text-gray-600">
                      Requested by: <span className="font-medium text-gray-800">
                        {request.user.name}
                      </span>
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDate(request.requestedAt)}
                    </p>
                  </div>

                  {/* Reason */}
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-1">Reason:</p>
                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                      {request.reason}
                    </p>
                  </div>

                  {/* Admin Response */}
                  {request.adminResponse && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 mb-1">Admin Response:</p>
                      <p className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg border-l-4 border-blue-400">
                        {request.adminResponse}
                      </p>
                      {request.processedAt && (
                        <p className="text-xs text-gray-500 mt-1">
                          Processed on {formatDate(request.processedAt)}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Status and Actions */}
                <div className="ml-6 flex flex-col items-end space-y-3">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(request.status)}`}>
                    {getStatusIcon(request.status)}
                    <span className="ml-1">{request.status}</span>
                  </span>

                  {isAdmin && request.status === 'PENDING' && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleApprove(request.id)}
                        className="btn-primary text-sm"
                      >
                        ✅ Approve
                      </button>
                      <button
                        onClick={() => handleReject(request.id)}
                        className="btn-secondary text-sm text-red-600"
                      >
                        ❌ Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {request.status === 'PENDING' && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center">
                    <div className="text-xl mr-2">⚠️</div>
                    <p className="text-sm text-yellow-800">
                      This request is pending admin review. The document will remain accessible until approved.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DeleteRequests;