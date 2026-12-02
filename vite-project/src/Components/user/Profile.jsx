import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  UserCircleIcon,
  CameraIcon,
  CheckCircleIcon,
  XCircleIcon,
  EnvelopeIcon,
  PhoneIcon,
  IdentificationIcon,
  BuildingOfficeIcon,
  ArrowPathIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline';

const Profile = () => {
  const { user, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    department: '',
    phone: '',
  });
  const [profilePic, setProfilePic] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  // Load user data into form
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        studentId: user.studentId || '',
        department: user.department || '',
        phone: user.phone || '',
      });
      if (user.profilePicture) {
        setPreview(`http://localhost:5000${user.profilePicture}`);
      }
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be less than 5MB');
      return;
    }
    setProfilePic(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    // Validate phone (11 digits if provided)
    if (formData.phone) {
      const cleanPhone = formData.phone.replace(/\D/g, '');
      if (cleanPhone.length !== 11) {
        setError('Phone number must be 11 digits');
        return;
      }
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const data = new FormData();
      data.append('name', formData.name.trim());
      data.append('studentId', formData.studentId.trim());
      data.append('department', formData.department.trim());
      data.append('phone', formData.phone.trim());
      if (profilePic) data.append('profilePicture', profilePic);

      const res = await fetch('http://localhost:5000/api/auth/update-profile', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: data,
      });

      const result = await res.json();

      if (result.success) {
        // ✅ Update global state so sidebar, dashboard reflect changes instantly
        updateUser?.(result.user);
        localStorage.setItem('user', JSON.stringify(result.user));
        setProfilePic(null);
        setSuccessMsg('Profile updated successfully!');
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        setError(result.message || 'Update failed');
      }
    } catch (err) {
      console.error('Profile update error:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    user?.name || 'User'
  )}&size=200&background=166534&color=fff`;

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage your personal information and profile picture
          </p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Avatar Section */}
          <div className="bg-gradient-to-r from-green-700 to-emerald-700 p-8 flex flex-col sm:flex-row items-center gap-6">
            <div className="relative flex-shrink-0">
              <img
                src={preview || fallbackAvatar}
                alt="Profile"
                className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-lg bg-gray-200"
              />
              <label
                htmlFor="profilePic"
                className="absolute bottom-1 right-1 bg-white text-green-700 p-2 rounded-full cursor-pointer shadow-md hover:bg-gray-100 transition"
                title="Change photo"
              >
                <CameraIcon className="h-4 w-4" />
                <input
                  id="profilePic"
                  type="file"
                  accept="image/jpeg,image/png,image/jpg"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </label>
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-xl font-bold text-white">{user?.name}</h2>
              <p className="text-green-100 text-sm">{user?.email}</p>
              <div className="mt-2 flex flex-wrap justify-center sm:justify-start gap-2">
                <span className="text-xs bg-white/20 text-white px-3 py-1 rounded-full font-medium">
                  {user?.role?.toUpperCase()}
                </span>
                {user?.profileCompleted ? (
                  <span className="text-xs bg-white/20 text-white px-3 py-1 rounded-full font-medium flex items-center">
                    <CheckCircleIcon className="h-3 w-3 mr-1" /> Complete
                  </span>
                ) : (
                  <span className="text-xs bg-white/20 text-white px-3 py-1 rounded-full font-medium flex items-center">
                    <XCircleIcon className="h-3 w-3 mr-1" /> Incomplete
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Success/Error */}
            {successMsg && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800 flex items-center">
                <CheckCircleIcon className="h-5 w-5 mr-2" />
                {successMsg}
              </div>
            )}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800 flex items-center">
                <ExclamationCircleIcon className="h-5 w-5 mr-2" />
                {error}
              </div>
            )}

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <div className="relative">
                <UserCircleIcon className="h-5 w-5 absolute left-3 top-2.5 text-gray-400" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field pl-10"
                  placeholder="John Doe"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            {/* Email (read-only) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <EnvelopeIcon className="h-5 w-5 absolute left-3 top-2.5 text-gray-400" />
                <input
                  type="email"
                  value={user?.email || ''}
                  className="input-field pl-10 bg-gray-50 cursor-not-allowed"
                  disabled
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Email cannot be changed. Contact admin if needed.
              </p>
            </div>

            {/* Role (read-only) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <input
                type="text"
                value={user?.role || ''}
                className="input-field bg-gray-50 cursor-not-allowed capitalize"
                disabled
              />
            </div>

            {/* Matric / Staff ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {user?.role === 'staff' || user?.role === 'admin'
                  ? 'Staff ID'
                  : 'Matric Number'}
              </label>
              <div className="relative">
                <IdentificationIcon className="h-5 w-5 absolute left-3 top-2.5 text-gray-400" />
                <input
                  type="text"
                  name="studentId"
                  value={formData.studentId}
                  onChange={handleChange}
                  className="input-field pl-10"
                  placeholder={
                    user?.role === 'staff' || user?.role === 'admin'
                      ? 'NSU/STAFF/001'
                      : 'FT22BCMP0152'
                  }
                  disabled={loading}
                />
              </div>
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Department / Unit
              </label>
              <div className="relative">
                <BuildingOfficeIcon className="h-5 w-5 absolute left-3 top-2.5 text-gray-400" />
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="input-field pl-10"
                  placeholder="Computer Science"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <div className="relative">
                <PhoneIcon className="h-5 w-5 absolute left-3 top-2.5 text-gray-400" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="input-field pl-10"
                  placeholder="08012345678"
                  disabled={loading}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                11 digits (e.g., 08012345678)
              </p>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold py-3 rounded-lg transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <ArrowPathIcon className="h-5 w-5 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Account Info */}
        <div className="mt-6 bg-white rounded-2xl shadow-md p-6">
          <h3 className="text-sm font-bold uppercase tracking-wider mb-4 pb-2 border-b">
            Account Information
          </h3>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Member Since</p>
              <p className="text-gray-900 font-medium">
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })
                  : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Account Status</p>
              <p className={`font-medium ${user?.isActive ? 'text-green-700' : 'text-red-700'}`}>
                {user?.isActive ? 'Active' : 'Inactive'}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Profile Status</p>
              <p className={`font-medium ${user?.profileCompleted ? 'text-green-700' : 'text-yellow-700'}`}>
                {user?.profileCompleted ? 'Complete' : 'Incomplete'}
              </p>
            </div>
            <div>
              <p className="text-gray-500">User ID</p>
              <p className="text-gray-900 font-mono">#{user?.id}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;