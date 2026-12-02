import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  DocumentTextIcon,
  CheckCircleIcon,
  ClockIcon,
  UserCircleIcon,
  EnvelopeIcon,
  IdentificationIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import DashboardBanner from '../dashboard/DashboardBanner';
import ProfileCard from '../dashboard/ProfileCard';
import StatCard from '../dashboard/StatCard';
import ServiceGrid from '../dashboard/ServiceGrid';
import DetailRow from '../dashboard/DetailRow';

const StaffDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    pendingLost: 0, pendingFound: 0, approvedLost: 0, approvedFound: 0, totalPending: 0,
  });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/dashboard/staff', {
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
    if (user?.id) fetchData();
  }, [user?.id]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const firstName = user?.name?.split(' ')[0] || 'Staff';

  const summaryStats = [
    { label: 'Pending Lost', value: stats.pendingLost, color: 'red' },
    { label: 'Pending Found', value: stats.pendingFound, color: 'green' },
    { label: 'Total Pending', value: stats.totalPending, color: 'yellow' },
    { label: 'Approved Lost', value: stats.approvedLost, color: 'blue' },
    { label: 'Approved Found', value: stats.approvedFound, color: 'purple' },
  ];

  const services = [
    { name: 'Lost Queue', href: '/staff/lost', icon: DocumentTextIcon, color: 'text-red-600 bg-red-50' },
    { name: 'Found Queue', href: '/staff/found', icon: CheckCircleIcon, color: 'text-green-600 bg-green-50' },
    { name: 'Approvals', href: '/staff/approvals', icon: ClockIcon, color: 'text-blue-600 bg-blue-50' },
  ];

  return (
    <div className="min-h-screen bg-gray-100 pb-12">
      <DashboardBanner
        greeting={greeting}
        firstName={firstName}
        subtitle="Help the campus community recover lost property."
        role="Staff"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <ProfileCard user={user} showEdit={false} />

        <div className="border-t border-gray-100 bg-gray-50 px-6 py-4 rounded-b-2xl">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {loading
              ? [1, 2, 3, 4, 5].map((i) => <div key={i} className="h-16 bg-gray-200 rounded animate-pulse"></div>)
              : summaryStats.map((s, i) => <StatCard key={i} {...s} />)}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-6">
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4 pb-2 border-b">Your Details</h3>
            <div className="space-y-3">
              <DetailRow icon={UserCircleIcon} label="Full Name" value={user?.name} />
              <DetailRow icon={EnvelopeIcon} label="Email" value={user?.email} />
              <DetailRow icon={IdentificationIcon} label="Staff ID" value={user?.studentId || 'Not set'} />
              <DetailRow label="Department" value={user?.department || 'Not set'} />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <div className="flex justify-between items-center mb-4 pb-2 border-b">
              <h3 className="text-sm font-bold uppercase tracking-wider">Pending Approvals</h3>
              <button onClick={fetchData} className="text-xs text-blue-600 hover:underline flex items-center">
                <ArrowPathIcon className="h-4 w-4 mr-1" /> Refresh
              </button>
            </div>
            {loading ? (
              <div className="space-y-2">{[1, 2, 3].map((i) => <div key={i} className="h-10 bg-gray-100 rounded animate-pulse"></div>)}</div>
            ) : recent.length === 0 ? (
              <div className="text-center py-6">
                <CheckCircleIcon className="h-10 w-10 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-gray-600">All caught up — no pending items.</p>
              </div>
            ) : (
              recent.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-2 border-b last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{item.title}</p>
                    <p className="text-xs text-gray-500">{item.category}</p>
                  </div>
                  <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">Pending</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-bold uppercase tracking-wider mb-3">Staff Tools</h3>
          <ServiceGrid services={services} />
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;