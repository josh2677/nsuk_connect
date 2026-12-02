import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { ShieldCheckIcon, ClipboardDocumentListIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const SecurityDashboard = () => {
  const { user, api } = useAuth();
  const [stats, setStats] = useState({ found: 0, claimed: 0, pending: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const foundRes = await api.get('/items/found?limit=100');
      const foundItems = foundRes.data.items || [];
      setStats({
        found: foundItems.length,
        claimed: foundItems.filter(i => i.status === 'claimed').length,
        pending: foundItems.filter(i => i.status === 'pending').length,
      });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Security Dashboard 🛡️</h1>
        <p className="text-gray-600">Welcome, {user?.name}! Manage found items and claims</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-green-500">
          <p className="text-sm text-gray-500">Found Items</p>
          <p className="text-2xl font-bold">{stats.found}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-blue-500">
          <p className="text-sm text-gray-500">Claimed Items</p>
          <p className="text-2xl font-bold">{stats.claimed}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-yellow-500">
          <p className="text-sm text-gray-500">Pending Verification</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/admin/reports" className="bg-green-600 hover:bg-green-700 text-white rounded-lg p-6 text-center transition">
          <ClipboardDocumentListIcon className="h-10 w-10 mx-auto mb-2" />
          <span className="font-semibold">Manage Found Items</span>
        </Link>
        <Link to="/admin/complaints" className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg p-6 text-center transition">
          <ShieldCheckIcon className="h-10 w-10 mx-auto mb-2" />
          <span className="font-semibold">Verify Claims</span>
        </Link>
      </div>
    </div>
  );
};

export default SecurityDashboard;