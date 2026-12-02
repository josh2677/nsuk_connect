import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const InviteUser = () => {
  const { api } = useAuth();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('staff');
  const [loading, setLoading] = useState(false);
  const [inviteLink, setInviteLink] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setInviteLink('');
    try {
      const { data } = await api.post('/invites/create', { email, role });
      toast.success(`Invite sent to ${email}`);
      setInviteLink(data.link); // dev convenience
      setEmail('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create invite');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Invite Staff or Security</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="input-field"
          >
            <option value="staff">Staff</option>
            <option value="security">Security</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Admins cannot be invited — create them directly.
          </p>
        </div>

        <button type="submit" disabled={loading} className="w-full btn-primary py-2">
          {loading ? 'Sending...' : 'Send Invitation'}
        </button>
      </form>

      {inviteLink && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm">
          <p className="font-semibold text-green-800 mb-1">Invite link generated:</p>
          <code className="text-xs break-all text-green-900">{inviteLink}</code>
        </div>
      )}
    </div>
  );
};

export default InviteUser;