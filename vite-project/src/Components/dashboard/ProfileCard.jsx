import React from 'react';
import { CameraIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

const ProfileCard = ({ user, onImageChange, preview, showEdit = true }) => {
  const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    user?.name || 'User'
  )}&size=200&background=2563eb&color=fff`;

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="p-6 flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="relative flex-shrink-0">
          <img
            src={preview || fallback}
            alt="Profile"
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-white shadow-lg bg-gray-200"
          />
          {showEdit && onImageChange && (
            <label
              htmlFor="profilePic"
              className="absolute bottom-1 right-1 bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full cursor-pointer shadow-md"
            >
              <CameraIcon className="h-4 w-4" />
              <input
                id="profilePic"
                type="file"
                accept="image/jpeg,image/png,image/jpg"
                className="hidden"
                onChange={onImageChange}
              />
            </label>
          )}
        </div>

        <div className="flex-1 text-center sm:text-left">
          <h2 className="text-2xl font-bold text-gray-900">{user?.name || 'Student'}</h2>
          <p className="text-gray-600 font-mono text-sm mt-1">
            {user?.studentId || 'No ID set'}
          </p>
          <div className="mt-2 flex flex-wrap justify-center sm:justify-start gap-2">
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full ${
                user?.role === 'admin'
                  ? 'bg-purple-100 text-purple-800'
                  : user?.role === 'staff'
                  ? 'bg-blue-100 text-blue-800'
                  : user?.role === 'security'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {user?.role?.toUpperCase() || 'USER'}
            </span>
            {user?.profileCompleted ? (
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-800 flex items-center">
                <CheckCircleIcon className="h-3 w-3 mr-1" /> Profile Complete
              </span>
            ) : (
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-red-100 text-red-800 flex items-center">
                <XCircleIcon className="h-3 w-3 mr-1" /> Profile Incomplete
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;