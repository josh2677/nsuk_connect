import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  CheckCircleIcon,
  ShieldCheckIcon,
  PlusCircleIcon,
  ClockIcon,
  UserCircleIcon,
  EnvelopeIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import DashboardBanner from '../dashboard/DashboardBanner';
import ProfileCard from '../dashboard/ProfileCard';
import StatCard from '../dashboard/StatCard';
import ServiceGrid from '../dashboard/ServiceGrid';
import DetailRow from '../dashboard/DetailRow';

const SecurityDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ foundItems: 0, pendingClaims: 0, returnedItems: 0, totalHandled: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/dashboard/security', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
        setRecent(data.recent || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const firstName = user?.name?.split(' ')[0] || 'Officer';

  const summaryStats = [
    { label: 'Found Items', value: stats.foundItems, color: 'blue' },
    { label: 'Claims to Verify', value: stats.pendingClaims, color: 'yellow' },
    { label: 'Returned Items', value: stats.returnedItems, color: 'green' },
    { label: 'Total Handled', value: stats.totalHandled, color: 'purple' },
  ];

  const services = [
    { name: 'Report Found', href: '/report-found', icon: PlusCircleIcon, color: 'text-green-600 bg-green-50' },
    { name: 'Found Items', href: '/security/found', icon: CheckCircleIcon, color: 'text-blue-600 bg-blue-50' },
    { name: 'Verify Claims', href: '/security/claims', icon: ShieldCheckIcon, color: 'text-yellow-600 bg-yellow-50' },
  ];

  return (
    <div className="min-h-screen bg-gray-100 pb-12">
      <DashboardBanner
        greeting={greeting}
        firstName={firstName}
        subtitle="Verify ownership and manage found items."
        role="Security"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <ProfileCard user={user} showEdit={false} />

        <div className="border-t border-gray-100 bg-gray-50 px-6 py-4 rounded-b-2xl">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {loading
              ? [1, 2, 3, 4].map((i) => <div key={i} className="h-16 bg-gray-200 rounded animate-pulse"></div>)
              : summaryStats.map((s, i) => <StatCard key={i} {...s} />)}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-6">
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4 pb-2 border-b">Your Details</h3>
            <div className="space-y-3">
              <DetailRow icon={UserCircleIcon} label="Full Name" value={user?.name} />
              <DetailRow icon={EnvelopeIcon} label="Email" value={user?.email} />
              <DetailRow label="Department" value={user?.department || 'Security Unit'} />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <div className="flex justify-between items-center mb-4 pb-2 border-b">
              <h3 className="text-sm font-bold uppercase tracking-wider">Claims to Verify</h3>
              <button onClick={fetchData} className="text-xs text-blue-600 hover:underline flex items-center">
                <ArrowPathIcon className="h-4 w-4 mr-1" /> Refresh
              </button>
            </div>
            {loading ? (
              <div className="space-y-2">{[1, 2, 3].map((i) => <div key={i} className="h-10 bg-gray-100 rounded animate-pulse"></div>)}</div>
            ) : recent.length === 0 ? (
              <div className="text-center py-6">
                <CheckCircleIcon className="h-10 w-10 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-gray-600">No pending claims to verify.</p>
              </div>
            ) : (
              recent.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-2 border-b last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{item.title}</p>
                    <p className="text-xs text-gray-500">{item.category}</p>
                  </div>
                  <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">Claimed</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-bold uppercase tracking-wider mb-3">Security Tools</h3>
          <ServiceGrid services={services} />
        </div>
      </div>
    </div>
  );
};

export default SecurityDashboard;