import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Home = () => {
  const { user, isAdmin } = useAuth();

  const features = [
    {
      icon: '📄',
      title: 'Document Management',
      description: 'Upload, organize, and manage your documents with advanced search capabilities.',
      link: '/documents'
    },
    {
      icon: '☁️',
      title: 'Cloud Storage',
      description: 'Secure cloud storage for your documents.',
      link: '/upload'
    },
    {
      icon: '🔒',
      title: 'Settings',
      description: 'Change the theme and language.',
      link: '/settings'
    },
    {
      icon: '📊',
      title: 'Analytics & Insights',
      description: 'Track usage, monitor storage, and get detailed insights.',
      link: isAdmin ? '/analytics' : '/dashboard'
    }
  ];

  const stats = [
    { label: 'Documents', value: '-', icon: '📄' },
    { label: 'Users', value: '-', icon: '👥' },
    { label: 'Storage', value: '-', icon: '💾' },
    { label: 'Uptime', value: '-', icon: '⚡' }
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="text-center">
        <div className="inline-flex items-center px-4 py-2 bg-white/20 backdrop-blur-lg rounded-full text-white text-sm font-medium mb-6">
          <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
          Welcome back, {user?.firstName}!
        </div>
        
        <h1 className="text-5xl lg:text-7xl font-bold text-white mb-6">
          Your Digital
          <br />
          <span className="bg-gradient-to-r from-yellow-400 to-pink-400 bg-clip-text text-transparent">
            Document Vault
          </span>
        </h1>
        
        <p className="text-xl text-white/80 mb-8 max-w-3xl mx-auto leading-relaxed">
          Secure, organize, and manage all your important documents in one professional platform. 
          Experience the future of document management with advanced features.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/dashboard"
            className="btn-primary text-lg px-8 py-4"
          >
            🚀 Go to Dashboard
          </Link>
          
          <Link
            to="/documents"
            className="btn-secondary text-lg px-8 py-4"
          >
            📁 View Documents
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="card text-center">
            <div className="text-4xl mb-4">{stat.icon}</div>
            <div className="text-3xl font-bold text-gray-800 mb-2">{stat.value}</div>
            <div className="text-gray-600">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Features */}
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold text-white mb-4">
          Powerful Features
        </h2>
        <p className="text-xl text-white/80 max-w-2xl mx-auto">
          Everything you need to manage your documents efficiently and securely.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        {features.map((feature, index) => (
          <Link
            key={index}
            to={feature.link}
            className="card hover:scale-105 transition-all duration-300 text-center group"
          >
            <div className="text-5xl mb-6 group-hover:scale-110 transition-transform duration-200">
              {feature.icon}
            </div>
            
            <h3 className="text-xl font-bold text-gray-800 mb-3">
              {feature.title}
            </h3>
            
            <p className="text-gray-600 leading-relaxed">
              {feature.description}
            </p>
          </Link>
        ))}
      </div>

      {/* CTA Section */}
      <div className="card text-center bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-blue-200">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          Ready to get started?
        </h2>
        <p className="text-xl text-gray-600 mb-8">
          {isAdmin 
            ? 'Manage your system and monitor users with powerful admin tools.'
            : 'Upload your first document or explore your existing files.'
          }
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {!isAdmin && (
            <Link
              to="/upload"
              className="btn-primary"
            >
              📤 Upload Document
            </Link>
          )}
          
          <Link
            to={isAdmin ? "/users" : "/documents"}
            className="btn-secondary"
          >
            {isAdmin ? '👥 Manage Users' : '📄 View Documents'}
          </Link>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Recent Activity</h2>
          <Link to="/dashboard" className="text-blue-600 hover:text-blue-700 font-medium">
            View all →
          </Link>
        </div>
        
        <div className="space-y-4">
          {[
            { action: 'Document uploaded', file: 'Project_Report.pdf', time: '2 minutes ago', icon: '📤' },
            { action: 'Document downloaded', file: 'Invoice_001.xlsx', time: '15 minutes ago', icon: '📥' },
            { action: 'Profile updated', time: '1 hour ago', icon: '👤' },
            { action: 'Settings changed', time: '2 hours ago', icon: '⚙️' }
          ].map((activity, index) => (
            <div key={index} className="flex items-center p-4 bg-gray-50 rounded-xl">
              <div className="text-2xl mr-4">{activity.icon}</div>
              <div className="flex-1">
                <p className="font-medium text-gray-800">
                  {activity.action}
                  {activity.file && <span className="text-blue-600"> {activity.file}</span>}
                </p>
                <p className="text-sm text-gray-500">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;