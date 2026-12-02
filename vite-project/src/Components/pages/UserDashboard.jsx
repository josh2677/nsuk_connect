import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  PlusCircleIcon,
  ClipboardDocumentListIcon,
  DocumentTextIcon,
  UserCircleIcon,
  EnvelopeIcon,
  PhoneIcon,
  IdentificationIcon,
  BuildingOfficeIcon,
  ArrowPathIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import DashboardBanner from '../dashboard/DashboardBanner';
import ProfileCard from '../dashboard/ProfileCard';
import StatCard from '../dashboard/StatCard';
import ServiceGrid from '../dashboard/ServiceGrid';
import ProfileForm from '../dashboard/ProfileForm';
import DetailRow from '../dashboard/DetailRow';

const UserDashboard = () => {
  const { user, updateUser, api } = useAuth();

  const [formData, setFormData] = useState({
    name: '', studentId: '', department: '', phone: '',
  });
  const [profilePic, setProfilePic] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [myClaims, setMyClaims] = useState([]);

  const [stats, setStats] = useState({
    lostReports: 0,
    foundReports: 0,
    recovered: 0,
    recoveryRate: 0,
    pendingLost: 0,
    pendingFound: 0,
  });
  const [recent, setRecent] = useState({ lost: [], found: [] });
  const [dataLoading, setDataLoading] = useState(true);

  // Load form data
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

  // Fetch dashboard data
  useEffect(() => {
  const fetchDashboard = async () => {
    setDataLoading(true);
    try {
      const token = localStorage.getItem('token');

      // ✅ Fetch dashboard data
      const res = await fetch('http://localhost:5000/api/dashboard/user', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
        setRecent(data.recent);
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    }

    // ✅ Fetch claims separately — failure doesn't break the rest
    try {
      const claimsRes = await api.get('/claims/my');
      setMyClaims(claimsRes.data.claims || []);
    } catch (err) {
      console.error('Claims fetch error:', err);
      // silently fail — claims panel just won't render
    }

    setDataLoading(false);
  };
  if (user) fetchDashboard();
}, [user, api]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) return alert('Image must be < 5MB');
      setProfilePic(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const data = new FormData();
      Object.entries(formData).forEach(([k, v]) => data.append(k, v));
      if (profilePic) data.append('profilePicture', profilePic);

      const res = await fetch('http://localhost:5000/api/auth/update-profile', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: data,
      });
      const result = await res.json();
      if (result.success) {
        updateUser?.(result.user);
        setSuccessMsg('Profile updated successfully!');
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        alert(result.message);
      }
    } catch {
      alert('Update failed');
    }
    setLoading(false);
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const firstName = user?.name?.split(' ')[0] || 'Student';

  const summaryStats = [
    { label: 'Lost Reports', value: stats.lostReports, color: 'red' },
    { label: 'Found Reports', value: stats.foundReports, color: 'green' },
    { label: 'Recovered', value: stats.recovered, color: 'blue' },
    { label: 'Recovery Rate', value: `${stats.recoveryRate}%`, color: 'purple' },
    {
      label: 'Profile',
      value: user?.profileCompleted ? 'Complete' : 'Incomplete',
      color: user?.profileCompleted ? 'green' : 'red',
    },
  ];

  const services = [
    { name: 'Report Lost', href: '/report-lost', icon: PlusCircleIcon, color: 'red' },
    { name: 'Report Found', href: '/report-found', icon: PlusCircleIcon, color: 'green' },
    { name: 'My Reports', href: '/my-reports', icon: ClipboardDocumentListIcon, color: 'blue' },
    { name: 'Browse Items', href: '/found-items', icon: DocumentTextIcon, color: 'purple' },
  ];

  const renderReportCard = (item, type) => (
    <div key={item.id} className="flex items-center justify-between border-b py-2 last:border-b-0">
      <div className="flex items-center space-x-3 min-w-0">
        {item.imageUrl ? (
          <img
            src={`http://localhost:5000${item.imageUrl}`}
            alt={item.title}
            className="h-10 w-10 object-cover rounded-md"
          />
        ) : (
          <div className={`h-10 w-10 rounded-md flex items-center justify-center ${type === 'lost' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
            <DocumentTextIcon className="h-5 w-5" />
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">{item.title}</p>
          <p className="text-xs text-gray-500">{item.category} · {new Date(item.createdAt).toLocaleDateString()}</p>
        </div>
      </div>
      <span className={`text-xs px-2 py-0.5 rounded-full ml-2 ${
        item.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
        item.status === 'approved' ? 'bg-blue-100 text-blue-800' :
        item.status === 'claimed' ? 'bg-purple-100 text-purple-800' :
        'bg-gray-100 text-gray-800'
      }`}>
        {item.status}
      </span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 pb-12">
      <DashboardBanner
        greeting={greeting}
        firstName={firstName}
        subtitle="Your next lost item could find its way home."
        role="Student"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <ProfileCard user={user} preview={preview} onImageChange={handleImageChange} />

        {/* Stats */}
        <div className="border-t border-gray-100 bg-gray-50 px-6 py-4 rounded-b-2xl">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {dataLoading ? (
              [1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-16 bg-gray-200 rounded animate-pulse"></div>
              ))
            ) : (
              summaryStats.map((s, i) => <StatCard key={i} {...s} />)
            )}
          </div>
        </div>

        {/* Details */}
        <div className="grid md:grid-cols-2 gap-6 mt-6">
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4 pb-2 border-b">Personal Details</h3>
            <div className="space-y-3">
              <DetailRow icon={UserCircleIcon} label="Full Name" value={user?.name || 'Not set'} />
              <DetailRow icon={EnvelopeIcon} label="Email" value={user?.email} />
              <DetailRow icon={PhoneIcon} label="Phone" value={user?.phone || 'Not set'} />
              <DetailRow icon={IdentificationIcon} label="Matric No." value={user?.studentId || 'Not set'} />
              <DetailRow icon={BuildingOfficeIcon} label="Department" value={user?.department || 'Not set'} />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4 pb-2 border-b">Recent Activity</h3>
            {dataLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => <div key={i} className="h-10 bg-gray-100 rounded animate-pulse"></div>)}
              </div>
            ) : (
              <>
                {recent.lost.length === 0 && recent.found.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-sm text-gray-500">No activity yet.</p>
                    <a href="/report-lost" className="text-sm text-blue-600 hover:underline mt-1 inline-block">
                      Report your first item →
                    </a>
                  </div>
                ) : (
                  <>
                    {recent.lost.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-red-600 uppercase mb-1">Lost Reports</p>
                        {recent.lost.map((item) => renderReportCard(item, 'lost'))}
                      </div>
                    )}
                    {recent.found.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-green-600 uppercase mb-1">Found Reports</p>
                        {recent.found.map((item) => renderReportCard(item, 'found'))}
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {myClaims.length > 0 && (
  <div className="mt-6 bg-white rounded-2xl shadow-md p-6">
    <h3 className="text-sm font-bold uppercase tracking-wider mb-4 pb-2 border-b">
      My Claims
    </h3>
    {myClaims.map((claim) => (
      <div key={claim.id} className="border-b last:border-0 py-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <p className="font-medium text-gray-900">{claim.foundItem?.title}</p>
            <p className="text-xs text-gray-500">
              {new Date(claim.createdAt).toLocaleDateString()}
            </p>
          </div>
          <span className={`text-xs px-2 py-1 rounded-full ${
            claim.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
            claim.status === 'approved' ? 'bg-green-100 text-green-800' :
            'bg-red-100 text-red-800'
          }`}>
            {claim.status}
          </span>
        </div>
        {claim.status === 'approved' && claim.qrCode && (
          <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded">
            <p className="text-xs text-gray-600 mb-1">Show this to security for pickup:</p>
            <code className="text-xs font-mono text-green-900 break-all">
              {claim.qrCode}
            </code>
          </div>
        )}
      </div>
    ))}
  </div>
)}

        {/* Services */}
        <div className="mt-6">
          <h3 className="text-sm font-bold uppercase tracking-wider mb-3">Services</h3>
          <ServiceGrid services={services} />
        </div>

        {/* Profile Form */}
        <ProfileForm
          formData={formData}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          loading={loading}
          successMsg={successMsg}
          profileComplete={user?.profileCompleted}
        />
      </div>
    </div>
  );
};

export default UserDashboard;