import React from 'react';
import { useAuth } from '../context/AuthContext';

const Footer = () => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) return null;

  return (
    <footer className="glass-effect border-t border-white/20 lg:ml-64 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-2xl">📁</span>
              <span className="text-xl font-bold text-white">Document Vault</span>
            </div>
            <p className="text-white/70 text-sm leading-relaxed max-w-md">
              Professional document management system with enterprise-grade security, 
              advanced analytics, and modern user experience.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><a href="/dashboard" className="text-white/70 hover:text-white text-sm">Dashboard</a></li>
              <li><a href="/documents" className="text-white/70 hover:text-white text-sm">Documents</a></li>
              <li><a href="/upload" className="text-white/70 hover:text-white text-sm">Upload</a></li>
              <li><a href="/settings" className="text-white/70 hover:text-white text-sm">Settings</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase mb-4">Support</h3>
            <ul className="space-y-2">
              <li><a href="/help" className="text-white/70 hover:text-white text-sm">Help Center</a></li>
              <li><a href="/privacy" className="text-white/70 hover:text-white text-sm">Privacy Policy</a></li>
              <li><a href="/terms" className="text-white/70 hover:text-white text-sm">Terms of Service</a></li>
              <li><a href="/contact" className="text-white/70 hover:text-white text-sm">Contact Us</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/20 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="text-sm text-white/70">
            © 2024 Document Vault. All rights reserved.
          </div>
          <div className="flex items-center space-x-6 mt-4 md:mt-0">
            <div className="flex items-center text-sm text-white/70">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
              System Online
            </div>
            <div className="text-sm text-white/70">v1.0.0</div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;