import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import GoogleLoginButton from './GoogleLoginButton';
import {
  CheckCircleIcon,
  MagnifyingGlassIcon,
  QrCodeIcon,
  BellIcon,
  BuildingLibraryIcon,
  EyeIcon,
  EyeSlashIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline';

import nsukLogo from '../../assets/nsuk logo.jpg';
import srcLogo from '../../assets/SRC logo.png';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(email.trim(), password);

      if (!result.success) {
        setError(result.message || 'Invalid email or password');
        setLoading(false);
        return;
      }

      const { role, profileCompleted } = result.user;

      // 1. Incomplete profile → force completion first
      if (!profileCompleted) {
        navigate('/complete-profile', { replace: true });
        return;
      }

      // 2. Redirect based on role
      const destination =
        role === 'admin'
          ? '/admin-dashboard'
          : role === 'staff'
          ? '/staff-dashboard'
          : role === 'security'
          ? '/security-dashboard'
          : '/dashboard';

      navigate(destination, { replace: true });
    } catch (err) {
      console.error('Login error:', err);
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const highlights = [
    { icon: MagnifyingGlassIcon, text: 'Smart item matching technology' },
    { icon: QrCodeIcon, text: 'Secure QR code verification' },
    { icon: BellIcon, text: 'Real-time email notifications' },
    { icon: CheckCircleIcon, text: 'Efficient complaint resolution' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 bg-gray-100">
      <div className="max-w-5xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden grid md:grid-cols-2">

        {/* ================= LEFT PANEL: BRANDING ================= */}
        <div
          className="relative hidden md:flex flex-col justify-between p-8 text-white"
          style={{
            backgroundImage:
              'linear-gradient(135deg, rgba(22, 101, 52, 0.92), rgba(21, 94, 117, 0.92)), url(../../assets/images/download.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="flex items-center space-x-3">
            <img
              src={nsukLogo}
              alt="NSUK Logo"
              className="h-14 w-14 object-contain bg-white rounded-full p-1 shadow-md"
            />
            <img
              src={srcLogo}
              alt="SRC Logo"
              className="h-14 w-14 object-contain bg-white rounded-full p-1 shadow-md"
            />
          </div>

          <div className="my-8">
            <h1 className="text-3xl font-bold leading-tight">NSUK Connect</h1>
            <p className="text-sm text-green-100 mt-1">
              Lost & Found Management System
            </p>
            <p className="text-xs text-green-200 mt-2">
              Nasarawa State University, Keffi
            </p>

            <ul className="mt-8 space-y-3">
              {highlights.map((item, index) => (
                <li key={index} className="flex items-center text-sm text-green-50">
                  <item.icon className="h-5 w-5 mr-3 flex-shrink-0 text-white" />
                  {item.text}
                </li>
              ))}
            </ul>
          </div>

          <div className="text-xs text-green-200 flex items-center">
            <BuildingLibraryIcon className="h-4 w-4 mr-2" />
            Department of Computer Science
          </div>
        </div>

        {/* ================= RIGHT PANEL: LOGIN FORM ================= */}
        <div className="p-8 sm:p-10">
          <div className="text-center mb-8">
            {/* Mobile-only logos */}
            <div className="flex justify-center items-center space-x-2 mb-4 md:hidden">
              <img src={nsukLogo} alt="NSUK Logo" className="h-10 w-10 object-contain" />
              <img src={srcLogo} alt="SRC Logo" className="h-10 w-10 object-contain" />
            </div>
            <h2 className="text-3xl font-bold text-primary-800">Welcome Back 👋</h2>
            <p className="text-gray-600 mt-2">Sign in to your account</p>
          </div>

          {/* Google Login */}
          <div className="mb-6">
            <GoogleLoginButton />
          </div>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">
                Or continue with email
              </span>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start text-sm text-red-700">
              <ExclamationCircleIcon className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="name@nsuk.com.ng"
                autoComplete="email"
                required
                disabled={loading}
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pr-10"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5" />
                  ) : (
                    <EyeIcon className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-4">
            Don't have an account?{' '}
            <Link to="/register" className="link-primary font-medium">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;