import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../utils/translations';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAdminLogin, setIsAdminLogin] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(formData.email, formData.password, isAdminLogin);
    
    if (result.success) {
      navigate('/home');
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const fillDemoCredentials = (isAdmin = false) => {
    setFormData({
      email: isAdmin ? 'admin@vault.com' : 'user@vault.com',
      password: isAdmin ? 'admin123' : 'user123'
    });
    setIsAdminLogin(isAdmin);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-lg rounded-3xl mb-4">
            <span className="text-3xl font-bold text-white">📁</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Document Vault</h1>
          <p className="text-white/80">Professional Document Management</p>
        </div>

        {/* Login Form */}
        <div className="card">
          <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
            {isAdminLogin ? 'Admin Login' : 'Welcome Back'}
          </h2>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('Email Address')}
              </label>
              <input
                name="email"
                type="email"
                required
                className="input-field"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('Password')}
              </label>
              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="input-field pr-10"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="admin-login"
                  name="admin-login"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 rounded"
                  checked={isAdminLogin}
                  onChange={(e) => setIsAdminLogin(e.target.checked)}
                />
                <label htmlFor="admin-login" className="ml-2 text-sm text-gray-700">
                  Admin Login
                </label>
              </div>
              <Link to="/forgot-password" className="text-sm text-blue-600 hover:text-blue-500">
                {t('Forgot Password?')}
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50"
            >
              {loading ? t('Loading...') : t('SECURE LOGIN')}
            </button>

            {/* Demo Credentials */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => fillDemoCredentials(true)}
                className="w-full btn-secondary text-sm"
              >
                🔑 Use Demo Admin (admin@vault.com)
              </button>
              <button
                type="button"
                onClick={() => fillDemoCredentials(false)}
                className="w-full btn-secondary text-sm"
              >
                👤 Use Demo User (user@vault.com)
              </button>
            </div>
          </form>

          <div className="text-center mt-6">
            <p className="text-sm text-gray-600">
              {t('New to Document Vault?')}{' '}
              <Link to="/register" className="text-blue-600 hover:text-blue-500 font-medium">
                {t('Create Enterprise Account')}
              </Link>
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4 mt-8">
          <div className="text-center text-white">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-lg rounded-2xl flex items-center justify-center mx-auto mb-2">
              <span className="text-xl">🔒</span>
            </div>
            <p className="text-sm font-medium">Secure</p>
          </div>
          <div className="text-center text-white">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-lg rounded-2xl flex items-center justify-center mx-auto mb-2">
              <span className="text-xl">☁️</span>
            </div>
            <p className="text-sm font-medium">Cloud Storage</p>
          </div>
          <div className="text-center text-white">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-lg rounded-2xl flex items-center justify-center mx-auto mb-2">
              <span className="text-xl">📊</span>
            </div>
            <p className="text-sm font-medium">Analytics</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;