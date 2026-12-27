import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { getDashboardStats, getUserActivity } from '../utils/dashboardApi';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [userActivity, setUserActivity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, activityData] = await Promise.all([
          getDashboardStats(),
          getUserActivity()
        ]);
        setDashboardData(statsData);
        setUserActivity(activityData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="spinner-border text-primary" role="status">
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

  const stats = [
    { title: 'Total Documents', value: dashboardData?.totalDocuments || 0, icon: '🗂️', color: 'from-blue-500 to-blue-600' },
    { title: 'Storage Used', value: formatBytes(dashboardData?.totalStorage || 0), icon: '💾', color: 'from-green-500 to-green-600' },
    { title: 'This Week', value: dashboardData?.documentsThisWeek || 0, icon: '📊', color: 'from-purple-500 to-purple-600' },
    { title: isAdmin ? 'Total Users' : 'This Month', value: isAdmin ? dashboardData?.totalUsers || 0 : dashboardData?.documentsThisMonth || 0, icon: isAdmin ? '👥' : '📈', color: 'from-orange-500 to-orange-600' }
  ];

  const recentDocuments = dashboardData?.recentDocuments?.slice(0, 4).map(doc => ({
    name: doc.fileName,
    size: formatBytes(doc.size),
    time: new Date(doc.createdAt).toLocaleDateString(),
    category: doc.fileName.split('.').pop().toUpperCase(),
    icon: '🗃️'
  })) || [];

  const getDocumentsByType = () => {
    if (!dashboardData?.recentDocuments) return [];
    const typeCount = {};
    dashboardData.recentDocuments.forEach(doc => {
      const ext = doc.fileName.split('.').pop().toLowerCase();
      typeCount[ext] = (typeCount[ext] || 0) + 1;
    });
    const total = Object.values(typeCount).reduce((a, b) => a + b, 0);
    return Object.entries(typeCount).map(([type, count]) => ({
      name: type.toUpperCase(),
      count,
      percentage: Math.round((count / total) * 100),
      color: 'bg-blue-500'
    }));
  };

  const categories = getDocumentsByType();

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="card bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-blue-200">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          Welcome back, {user?.firstName}! 👋
        </h1>
        <p className="text-gray-600 text-lg">
          {isAdmin 
            ? 'Monitor your system performance and manage users effectively.' 
            : 'Here\'s what\'s happening with your documents today.'
          }
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="card hover:scale-105 transition-all duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.color} text-white text-2xl`}>
                {stat.icon}
              </div>
              <div className="text-green-600 text-sm font-medium">+12%</div>
            </div>
            <div className="text-3xl font-bold text-gray-800 mb-1">{stat.value}</div>
            <div className="text-gray-600">{stat.title}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Documents */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-800 flex items-center">
                ⚡ Recent Uploads
              </h3>
              <Link to="/documents" className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                View All →
              </Link>
            </div>
            
            <div className="space-y-4">
              {recentDocuments.length > 0 ? recentDocuments.map((doc, index) => (
                <div key={index} className="flex items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group">
                  <div className="text-3xl mr-4">{doc.icon}</div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate group-hover:text-blue-600 transition-colors">
                      {doc.name}
                    </p>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <span>{doc.size}</span>
                      <span className="mx-2">•</span>
                      <span>{doc.time}</span>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0">
                    <span className="px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                      {doc.category}
                    </span>
                  </div>
                  
                  <div className="flex-shrink-0 ml-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-2 text-gray-400 hover:text-blue-600">👁️</button>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">🗂️</div>
                  <p>No recent documents</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Categories & Quick Actions */}
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-800 flex items-center">
                🎯 Categories
              </h3>
            </div>
            
            <div className="space-y-4">
              {categories.length > 0 ? categories.map((category, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    <div className={`w-3 h-3 rounded-full ${category.color} mr-3`}></div>
                    <span className="text-sm font-medium text-gray-700">{category.name}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${category.color}`}
                        style={{ width: `${category.percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-bold text-gray-800 w-8 text-right">{category.count}</span>
                  </div>
                </div>
              )) : (
                <div className="text-center py-4 text-gray-500">
                  <p className="text-sm">No document categories</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              {!isAdmin && (
                <Link
                  to="/upload"
                  className="flex items-center p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl hover:from-blue-100 hover:to-purple-100 transition-all group"
                >
                  <span className="text-2xl mr-3 group-hover:scale-110 transition-transform">⬆️</span>
                  <div>
                    <p className="font-medium text-blue-900 text-sm">Upload Document</p>
                    <p className="text-xs text-blue-600">Add new files to your nexus</p>
                  </div>
                </Link>
              )}
              
              <Link
                to="/documents"
                className="flex items-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl hover:from-green-100 hover:to-emerald-100 transition-all group"
              >
                <span className="text-2xl mr-3 group-hover:scale-110 transition-transform">🗂️</span>
                <div>
                  <p className="font-medium text-green-900 text-sm">View Documents</p>
                  <p className="text-xs text-green-600">Browse your nexus collection</p>
                </div>
              </Link>
              
              {isAdmin && (
                <Link
                  to="/analytics"
                  className="flex items-center p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl hover:from-purple-100 hover:to-pink-100 transition-all group"
                >
                  <span className="text-2xl mr-3 group-hover:scale-110 transition-transform">📊</span>
                  <div>
                    <p className="font-medium text-purple-900 text-sm">View Analytics</p>
                    <p className="text-xs text-purple-600">System insights and reports</p>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;