import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Header = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-effect border-b border-white/20">
      <div className="px-4 lg:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Left */}
          <div className="flex items-center space-x-4">
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded-lg hover:bg-white/10 text-white"
            >
              ☰
            </button>
            
            <div className="flex items-center space-x-2">
              <span className="text-2xl">📁</span>
              <h1 className="text-xl font-bold text-white">Document Vault</h1>
            </div>
          </div>

          {/* Center Search */}
          <div className="hidden md:flex flex-1 max-w-2xl mx-8">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search documents..."
                className="w-full pl-10 pr-4 py-2 bg-white/20 backdrop-blur-lg border border-white/30 rounded-full text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/70">🔍</span>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center space-x-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-white/10 text-white"
            >
              {isDark ? '☀️' : '🌙'}
            </button>

            <button className="relative p-2 rounded-full hover:bg-white/10 text-white">
              🔔
              <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full flex items-center justify-center text-xs">3</span>
            </button>

            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center space-x-2 p-2 rounded-full hover:bg-white/10 text-white"
              >
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="font-medium text-sm">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </span>
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium">{user?.firstName} {user?.lastName}</p>
                  <p className="text-xs opacity-70">{user?.role}</p>
                </div>
                <span>▼</span>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 glass-effect rounded-xl border border-white/20 py-2">
                  <div className="px-4 py-3 border-b border-white/20">
                    <p className="text-sm font-medium text-white">{user?.firstName} {user?.lastName}</p>
                    <p className="text-sm opacity-70 text-white">{user?.email}</p>
                  </div>
                  
                  <a href="/profile" className="flex items-center px-4 py-2 text-sm text-white hover:bg-white/10">
                    👤 Profile
                  </a>
                  
                  <a href="/settings" className="flex items-center px-4 py-2 text-sm text-white hover:bg-white/10">
                    ⚙️ Settings
                  </a>
                  
                  <hr className="my-2 border-white/20" />
                  
                  <button
                    onClick={() => {
                      logout();
                      setUserMenuOpen(false);
                    }}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-400 hover:bg-white/10"
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;