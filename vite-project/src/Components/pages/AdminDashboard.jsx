import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  UsersIcon,
  DocumentTextIcon,
  ChartBarIcon,
  UserCircleIcon,
  EnvelopeIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import DashboardBanner from '../dashboard/DashboardBanner';
import ProfileCard from '../dashboard/ProfileCard';
import StatCard from '../dashboard/StatCard';
import ServiceGrid from '../dashboard/ServiceGrid';
import DetailRow from '../dashboard/DetailRow';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0, totalLost: 0, totalFound: 0, recoveryRate: 0, openReports: 0,
  });
  const [usersByRole, setUsersByRole] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/dashboard/admin', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
        setUsersByRole(data.usersByRole || []);
        setRecentUsers(data.recent?.users || []);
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
  const firstName = user?.name?.split(' ')[0] || 'Admin';

  const summaryStats = [
    { label: 'Total Users', value: stats.totalUsers, color: 'blue' },
    { label: 'Lost Items', value: stats.totalLost, color: 'red' },
    { label: 'Found Items', value: stats.totalFound, color: 'green' },
    { label: 'Open Reports', value: stats.openReports, color: 'yellow' },
    { label: 'Recovery Rate', value: `${stats.recoveryRate}%`, color: 'purple' },
  ];

  const services = [
    { name: 'Manage Users', href: '/admin/users', icon: UsersIcon, color: 'text-purple-600 bg-purple-50' },
    { name: 'Manage Items', href: '/admin/lost-items', icon: DocumentTextIcon, color: 'text-blue-600 bg-blue-50' },
    { name: 'Analytics', href: '/admin/analytics', icon: ChartBarIcon, color: 'text-green-600 bg-green-50' },
  ];

  return (
    <div className="min-h-screen bg-gray-100 pb-12">
      <DashboardBanner
        greeting={greeting}
        firstName={firstName}
        subtitle="Monitor system activity and manage users."
        role="Admin"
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
            <div className="flex justify-between items-center mb-4 pb-2 border-b">
              <h3 className="text-sm font-bold uppercase tracking-wider">Recent Users</h3>
              <button onClick={fetchData} className="text-xs text-blue-600 hover:underline flex items-center">
                <ArrowPathIcon className="h-4 w-4 mr-1" /> Refresh
              </button>
            </div>
            {loading ? (
              <div className="space-y-2">{[1, 2, 3].map((i) => <div key={i} className="h-12 bg-gray-100 rounded animate-pulse"></div>)}</div>
            ) : recentUsers.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No users yet.</p>
            ) : (
              recentUsers.map((u) => (
                <div key={u.id} className="flex items-center py-2 border-b last:border-0">
                  {u.profilePicture ? (
                    <img src={`http://localhost:5000${u.profilePicture}`} alt={u.name} className="h-9 w-9 rounded-full object-cover mr-3" />
                  ) : (
                    <div className="h-9 w-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-3 font-semibold text-sm">
                      {u.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{u.name}</p>
                    <p className="text-xs text-gray-500 truncate">{u.email}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    u.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                    u.role === 'staff' ? 'bg-blue-100 text-blue-800' :
                    u.role === 'security' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>{u.role}</span>
                </div>
              ))
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4 pb-2 border-b">Users by Role</h3>
            {loading ? (
              <div className="space-y-2">{[1, 2, 3].map((i) => <div key={i} className="h-8 bg-gray-100 rounded animate-pulse"></div>)}</div>
            ) : (
              usersByRole.map((r) => (
                <div key={r.role} className="flex justify-between py-2 border-b last:border-0">
                  <span className="text-sm text-gray-700 capitalize">{r.role}</span>
                  <span className="text-sm font-semibold text-gray-900">{r.count}</span>
                </div>
              ))
            )}
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <DetailRow label="Recovery Rate" value={`${stats.recoveryRate}%`} />
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-bold uppercase tracking-wider mb-3">Admin Tools</h3>
          <ServiceGrid services={services} />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;