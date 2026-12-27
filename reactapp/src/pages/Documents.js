import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Documents = () => {
  const { isAdmin } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState('grid');

  const documents = [
    { id: 1, name: 'Project_Report_2024.pdf', size: '2.4 MB', category: 'Reports', date: '2024-01-15', downloads: 5, icon: '📄' },
    { id: 2, name: 'Invoice_INV001.xlsx', size: '1.2 MB', category: 'Finance', date: '2024-01-14', downloads: 3, icon: '📊' },
    { id: 3, name: 'Meeting_Notes_Jan.docx', size: '856 KB', category: 'Documents', date: '2024-01-13', downloads: 8, icon: '📝' },
    { id: 4, name: 'Company_Presentation.pptx', size: '5.1 MB', category: 'Presentations', date: '2024-01-12', downloads: 12, icon: '📽️' },
    { id: 5, name: 'Logo_Design.png', size: '1.0 MB', category: 'Images', date: '2024-01-11', downloads: 2, icon: '🖼️' },
    { id: 6, name: 'Budget_Analysis.pdf', size: '3.1 MB', category: 'Finance', date: '2024-01-10', downloads: 7, icon: '📄' }
  ];

  const categories = ['all', 'Documents', 'Images', 'Reports', 'Finance', 'Presentations'];

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleView = (doc) => {
    alert(`Viewing ${doc.name}`);
  };

  const handleDownload = (doc) => {
    alert(`Downloading ${doc.name}`);
  };

  const handleDelete = (doc) => {
    if (isAdmin) {
      if (window.confirm(`Delete ${doc.name}?`)) {
        alert(`Deleted ${doc.name}`);
      }
    } else {
      if (window.confirm(`Request deletion of ${doc.name}?`)) {
        alert(`Delete request submitted for ${doc.name}`);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-white">
            {isAdmin ? 'All Documents' : 'My Documents'}
          </h1>
          <p className="text-white/70 mt-1">{filteredDocuments.length} documents found</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-white/20 text-white' : 'text-white/70 hover:text-white'}`}
          >
            ⊞
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-white/20 text-white' : 'text-white/70 hover:text-white'}`}
          >
            ☰
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search documents..."
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">🔍</span>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-gray-600">📂</span>
            <select
              className="px-4 py-3 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-blue-500"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Documents */}
      {filteredDocuments.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📄</div>
          <h3 className="text-lg font-medium text-white mb-2">No documents found</h3>
          <p className="text-white/70">Try adjusting your search or filter criteria.</p>
        </div>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredDocuments.map((doc) => (
                <div key={doc.id} className="card hover:scale-105 transition-all duration-200 group">
                  <div className="flex flex-col h-full">
                    <div className="text-center mb-4">
                      <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">
                        {doc.icon}
                      </div>
                      <h3 className="font-semibold text-gray-800 mb-2 truncate" title={doc.name}>
                        {doc.name}
                      </h3>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p>{doc.size}</p>
                        <p>{doc.date}</p>
                        <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                          {doc.category}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-center space-x-2 mt-auto opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleView(doc)}
                        className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200"
                        title="View"
                      >
                        👁️
                      </button>
                      <button
                        onClick={() => handleDownload(doc)}
                        className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"
                        title="Download"
                      >
                        📥
                      </button>
                      <button
                        onClick={() => handleDelete(doc)}
                        className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                        title={isAdmin ? 'Delete' : 'Request Delete'}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">File Name</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Category</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Size</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Date</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredDocuments.map((doc) => (
                      <tr key={doc.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <span className="text-2xl mr-3">{doc.icon}</span>
                            <div>
                              <div className="font-medium text-gray-800">{doc.name}</div>
                              <div className="text-sm text-gray-500">{doc.downloads} downloads</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                            {doc.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-800">{doc.size}</td>
                        <td className="px-6 py-4 text-gray-800">{doc.date}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleView(doc)}
                              className="text-blue-600 hover:text-blue-800"
                              title="View"
                            >
                              👁️
                            </button>
                            <button
                              onClick={() => handleDownload(doc)}
                              className="text-green-600 hover:text-green-800"
                              title="Download"
                            >
                              📥
                            </button>
                            <button
                              onClick={() => handleDelete(doc)}
                              className="text-red-600 hover:text-red-800"
                              title={isAdmin ? 'Delete' : 'Request Delete'}
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Documents;