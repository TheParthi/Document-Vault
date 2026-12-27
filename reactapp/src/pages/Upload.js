import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Upload = () => {
  const { isAdmin } = useAuth();
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);

  if (isAdmin) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h2 className="text-xl font-semibold text-white mb-2">Admin Access Restricted</h2>
          <p className="text-white/70">Administrators manage documents but don't upload files directly.</p>
        </div>
      </div>
    );
  }

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFiles = (fileList) => {
    const newFiles = Array.from(fileList).map(file => ({
      id: Date.now() + Math.random(),
      file,
      name: file.name,
      size: file.size,
      category: 'Documents',
      description: ''
    }));
    
    setFiles(prev => [...prev, ...newFiles]);
  };

  const handleFileSelect = (e) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  const removeFile = (fileId) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const uploadFiles = () => {
    alert(`Uploading ${files.length} files...`);
    setFiles([]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Upload Documents</h1>
        <p className="text-white/70">Upload and organize your documents securely</p>
      </div>

      {/* Upload Area */}
      <div className="card">
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-blue-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="text-6xl mb-4">☁️</div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">
            Drag and drop files here
          </h3>
          <p className="text-gray-600 mb-4">or click to browse files</p>
          <button
            onClick={() => document.getElementById('fileInput').click()}
            className="btn-primary"
          >
            📁 Select Files
          </button>
          <input
            id="fileInput"
            type="file"
            multiple
            className="hidden"
            onChange={handleFileSelect}
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.txt,.zip,.rar"
          />
          <p className="text-xs text-gray-500 mt-2">
            Supported: PDF, DOC, XLS, PPT, Images, TXT, ZIP (Max 50MB per file)
          </p>
        </div>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              Selected Files ({files.length})
            </h3>
            <div className="flex space-x-2">
              <button
                onClick={() => setFiles([])}
                className="btn-secondary text-sm"
              >
                Clear All
              </button>
              <button
                onClick={uploadFiles}
                className="btn-primary text-sm"
              >
                📤 Upload All
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {files.map((fileData) => (
              <div key={fileData.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start space-x-4">
                  <div className="text-3xl">📄</div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{fileData.name}</p>
                    <p className="text-sm text-gray-500">{formatFileSize(fileData.size)}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Category</label>
                        <select
                          value={fileData.category}
                          onChange={(e) => {
                            setFiles(prev => prev.map(f => 
                              f.id === fileData.id ? { ...f, category: e.target.value } : f
                            ));
                          }}
                          className="input-field text-sm"
                        >
                          <option value="Documents">Documents</option>
                          <option value="Images">Images</option>
                          <option value="Reports">Reports</option>
                          <option value="Finance">Finance</option>
                          <option value="Presentations">Presentations</option>
                          <option value="Others">Others</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                        <input
                          type="text"
                          value={fileData.description}
                          onChange={(e) => {
                            setFiles(prev => prev.map(f => 
                              f.id === fileData.id ? { ...f, description: e.target.value } : f
                            ));
                          }}
                          className="input-field text-sm"
                          placeholder="Brief description..."
                        />
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => removeFile(fileData.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Guidelines */}
      <div className="card bg-blue-50 border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">📋 Upload Guidelines</h3>
        <ul className="text-sm text-blue-800 space-y-2">
          <li>• Maximum file size: 50MB per file</li>
          <li>• Supported formats: PDF, DOC, XLS, PPT, Images, TXT, ZIP</li>
          <li>• Files are automatically scanned for security</li>
          <li>• Choose appropriate categories for better organization</li>
          <li>• Add descriptions to help identify files later</li>
        </ul>
      </div>
    </div>
  );
};

export default Upload;