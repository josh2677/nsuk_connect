import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import GoogleLoginButton from './GoogleLoginButton';
import {
  MagnifyingGlassIcon,
  QrCodeIcon,
  BellIcon,
  UserGroupIcon,
  ShieldCheckIcon,
  BuildingLibraryIcon,
  EyeIcon,
  EyeSlashIcon,
  ExclamationCircleIcon,
  CheckIcon,
  XMarkIcon,
  EnvelopeIcon, // 👈 Added this missing import
} from '@heroicons/react/24/outline';

import nsukLogo from '../../assets/nsuk logo.jpg';
import srcLogo from '../../assets/SRC logo.png';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // State for email verification
  const [isVerifying, setIsVerifying] = useState(false); // 👈 Renamed for clarity
  const [verifyCode, setVerifyCode] = useState('');
  const [registrationEmail, setRegistrationEmail] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search); 
  const emailToVerify = queryParams.get('verify');
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  // Password strength indicators
  const passwordChecks = {
    length: formData.password.length >= 8,
    hasLetter: /[a-zA-Z]/.test(formData.password),
    hasNumber: /\d/.test(formData.password),
    match:
      formData.password.length > 0 &&
      formData.password === formData.confirmPassword,
  };

  // 🔄 STEP 1: Submit Registration
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...userData } = formData;
      const result = await register({
        ...userData,
        name: userData.name.trim(),
        email: userData.email.trim().toLowerCase(),
      });

      setLoading(false);

      if (!result.success) {
        setError(result.message || 'Registration failed. Please try again.');
        setLoading(false);
        return;
      }

      console.log('✅ Registration successful, email sent:', result.email);

      // Switch to verification screen
      setRegistrationEmail(formData.email.trim().toLowerCase());
      setIsVerifying(true); 
      navigate(`/register?verify=${formData.email.trim().toLowerCase()}`);
      setLoading(false);
    } catch (err) {
      console.error('Registration error:', err);
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  // 🔄 STEP 2: Submit Verification Code
  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try { 
      const result = await fetch('http://localhost:5000/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: registrationEmail || emailToVerify, code: verifyCode }),
      });
      const data = await result.json();

      if (data.success) { // ✅ Fixed: Check for success, not failure
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.href = '/complete-profile';
      } else {
        setError(data.message || 'Verification failed. Please try again.');
        setLoading(false);
      }
    } catch (err) {
      console.error('Verification error:', err);
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const benefits = [
    { icon: MagnifyingGlassIcon, text: 'Report & recover lost items fast' },
    { icon: QrCodeIcon, text: 'Verify ownership with QR codes' },
    { icon: BellIcon, text: 'Get real-time email notifications' },
    { icon: ShieldCheckIcon, text: 'Track complaints to resolution' },
    { icon: UserGroupIcon, text: 'Role-based access for everyone' },
  ];

  const CheckItem = ({ ok, label }) => (
    <li className={`flex items-center text-xs ${ok ? 'text-green-600' : 'text-gray-400'}`}>
      {ok ? (
        <CheckIcon className="h-4 w-4 mr-1" />
      ) : (
        <XMarkIcon className="h-4 w-4 mr-1" />
      )}
      {label}
    </li>
  );

  // ==========================================
  // RENDER: VERIFICATION SCREEN
  // ==========================================
  if (isVerifying || emailToVerify) { // ✅ Fixed: Check for emailToVerify in query params
    return (
      <div className="min-h-screen flex justify-center p-4 sm:p-8 bg-gray-100">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden mt-10 h-fit">
          <div className="bg-green-700 p-6 text-center text-white">
            <EnvelopeIcon className="h-12 w-12 mx-auto mb-3" />
            <h2 className="text-2xl font-bold">Check your email</h2>
            <p className="text-green-100 mt-1 text-sm">
              We sent a 6-digit code to <br/><strong>{registrationEmail || emailToVerify}</strong>
            </p>
          </div>
          
          <div className="p-8">
            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center">
                <ExclamationCircleIcon className="h-5 w-5 mr-2" /> {error}
              </div>
            )}
            
            {/* ✅ Fixed: Changed onSubmit to handleVerifyCode */}
            <form onSubmit={handleVerifyCode}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2 text-center">
                  Enter Verification Code
                </label>
                <input
                  type="text"
                  maxLength="6"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center text-3xl tracking-[0.5em] font-bold input-field py-3"
                  placeholder="000000"
                  required
                />
              </div>
              
              <button
                type="submit"
                disabled={loading || verifyCode.length !== 6}
                className="w-full btn-primary py-3 disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify Account'}
              </button>
            </form>

            <div className="text-center mt-6 text-sm text-gray-500">
              Didn't receive it?{' '}
              {/* ✅ Fixed: Changed setIsVerifying to correct state */}
              <button onClick={() => setIsVerifying(false)} className="text-green-700 font-medium hover:underline">
                Try again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER: REGISTRATION FORM
  // ==========================================
  return (
    <div className="min-h-screen flex justify-center p-4 sm:p-8 bg-gray-100">
      <div className="max-w-5xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden grid md:grid-cols-2">
        {/* LEFT PANEL */}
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
            <img src={nsukLogo} alt="NSUK Logo" className="h-14 w-14 object-contain bg-white rounded-full p-1 shadow-md" />
          </div>

          <div className="my-8">
            <h1 className="text-3xl font-bold leading-tight">Join NSUK Connect</h1>
            <p className="text-sm text-green-100 mt-1">
              Your campus lost & found and complaint hub
            </p>
            <p className="text-xs text-green-200 mt-2">
              Nasarawa State University, Keffi
            </p>

            <p className="mt-6 text-xs uppercase tracking-wider text-green-200 font-semibold">
              What you get
            </p>
            <ul className="mt-3 space-y-3">
              {benefits.map((item, index) => (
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

        {/* RIGHT PANEL */}
        <div className="p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
          <div className="text-center mb-6">
            <div className="flex justify-center items-center space-x-2 mb-4 md:hidden">
              <img src={nsukLogo} alt="NSUK Logo" className="h-10 w-10 object-contain" />
            </div>
            <h2 className="text-3xl font-bold text-primary-800">Create Account 🎓</h2>
            <p className="text-gray-600 mt-2">Join the Campus Lost and Found System</p>
          </div>

          <div className="mb-4">
            <GoogleLoginButton />
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or sign up with email</span>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start text-sm text-red-700">
              <ExclamationCircleIcon className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} className="input-field" placeholder="John Doe" required disabled={loading} />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} className="input-field" placeholder="you@example.com" required disabled={loading} />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} className="input-field pr-10" placeholder="Min 8 characters" required minLength={8} disabled={loading} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700" tabIndex={-1}>
                  {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>

              {formData.password.length > 0 && (
                <ul className="mt-2 space-y-1">
                  <CheckItem ok={passwordChecks.length} label="At least 8 characters" />
                  <CheckItem ok={passwordChecks.hasLetter} label="Contains a letter" />
                  <CheckItem ok={passwordChecks.hasNumber} label="Contains a number" />
                </ul>
              )}
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password *</label>
              <div className="relative">
                <input type={showConfirm ? 'text' : 'password'} name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className="input-field pr-10" placeholder="Re-enter password" required disabled={loading} />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700" tabIndex={-1}>
                  {showConfirm ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>
              {formData.confirmPassword.length > 0 && (
                <ul className="mt-2">
                  <CheckItem ok={passwordChecks.match} label="Passwords match" />
                </ul>
              )}
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary py-2 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-4">
            Already have an account?{' '}<Link to="/login" className="link-primary font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;