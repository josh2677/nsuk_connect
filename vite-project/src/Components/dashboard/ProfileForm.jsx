import React from 'react';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

const ProfileForm = ({ formData, handleChange, handleSubmit, loading, successMsg, profileComplete }) => (
  <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">
    <h3 className="text-lg font-bold text-gray-900 mb-4">Update Your Profile</h3>

    {!profileComplete && (
      <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800 flex items-start">
        <XCircleIcon className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
        Complete your profile to unlock submitting and claiming items.
      </div>
    )}

    <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-5">
      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
        <input name="name" value={formData.name} onChange={handleChange}
          className="input-field" required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Matric / Staff ID</label>
        <input name="studentId" value={formData.studentId} onChange={handleChange}
          className="input-field" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
        <input name="department" value={formData.department} onChange={handleChange}
          className="input-field" />
      </div>
      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
        <input name="phone" value={formData.phone} onChange={handleChange}
          className="input-field" placeholder="08012345678" />
      </div>
      {successMsg && (
        <div className="md:col-span-2 p-3 bg-green-50 border border-green-200 text-green-800 rounded-lg text-sm flex items-center">
          <CheckCircleIcon className="h-5 w-5 mr-2" /> {successMsg}
        </div>
      )}
      <div className="md:col-span-2">
        <button type="submit" disabled={loading} className="w-full btn-primary py-3 font-semibold">
          {loading ? 'Updating...' : 'Update Profile'}
        </button>
      </div>
    </form>
  </div>
);

export default ProfileForm;