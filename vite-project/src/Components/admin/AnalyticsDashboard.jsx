import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  ArrowTrendingUpIcon,
} from '@heroicons/react/24/outline';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts'; // 👈 Import Recharts
import toast from 'react-hot-toast';

const AnalyticsDashboard = () => {
  const { api } = useAuth();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: 'all',
    status: 'all',
    type: 'all',
    dateRange: 'all',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalLost: 0,
    totalFound: 0,
    pendingLost: 0,
    pendingFound: 0,
    recoveryRate: 0,
  });
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [chartData, setChartData] = useState([]); // 👈 State for chart data

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    applyFiltersAndSearch();
  }, [searchTerm, filters, reports]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [statsRes, lostRes, foundRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/items/lost?limit=1000'),
        api.get('/items/found?limit=1000'),
      ]);

      const statsData = statsRes.data.stats || {};
      const lostItems = lostRes.data.items || [];
      const foundItems = foundRes.data.items || [];

      setStats({
        totalUsers: statsData.totalUsers || 0,
        totalLost: lostItems.length,
        totalFound: foundItems.length,
        pendingLost: lostItems.filter((i) => i.status === 'pending').length,
        pendingFound: foundItems.filter((i) => i.status === 'pending').length,
        recoveryRate: statsData.recoveryRate || 0,
      });

      const allReports = [
        ...lostItems.map((item) => ({ ...item, type: 'lost', reportType: 'Lost Item' })),
        ...foundItems.map((item) => ({ ...item, type: 'found', reportType: 'Found Item' })),
      ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      setReports(allReports);
      setFilteredReports(allReports);

      // 🎯 Generate Chart Data (Last 7 Days)
      generateChartData(allReports);

    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // 📊 Helper to group reports by day for the chart
  const generateChartData = (allReports) => {
    const last7Days = [];
    const today = new Date();

    // Create an array of the last 7 days (formatted like "Mon", "Tue")
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      last7Days.push({
        dateStr: d.toISOString().split('T')[0], // YYYY-MM-DD
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }), // Mon, Tue
        lost: 0,
        found: 0,
        total: 0
      });
    }

    // Count reports per day
    allReports.forEach(report => {
      const reportDate = new Date(report.createdAt).toISOString().split('T')[0];
      const dayMatch = last7Days.find(d => d.dateStr === reportDate);
      if (dayMatch) {
        if (report.type === 'lost') dayMatch.lost += 1;
        if (report.type === 'found') dayMatch.found += 1;
        dayMatch.total += 1;
      }
    });

    setChartData(last7Days);
  };

  const applyFiltersAndSearch = () => {
    let filtered = [...reports];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(
        (report) =>
          report.title?.toLowerCase().includes(term) ||
          report.description?.toLowerCase().includes(term) ||
          report.category?.toLowerCase().includes(term) ||
          report.location?.toLowerCase().includes(term)
      );
    }

    if (filters.category !== 'all') filtered = filtered.filter((r) => r.category === filters.category);
    if (filters.status !== 'all') filtered = filtered.filter((r) => r.status === filters.status);
    if (filters.type !== 'all') filtered = filtered.filter((r) => r.type === filters.type);

    if (filters.dateRange !== 'all') {
      const now = new Date();
      let cutoff = new Date();
      if (filters.dateRange === 'today') cutoff.setHours(0, 0, 0, 0);
      else if (filters.dateRange === 'week') cutoff.setDate(now.getDate() - 7);
      else if (filters.dateRange === 'month') cutoff.setMonth(now.getMonth() - 1);
      filtered = filtered.filter((r) => new Date(r.createdAt) >= cutoff);
    }

    setFilteredReports(filtered);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilters({ category: 'all', status: 'all', type: 'all', dateRange: 'all' });
    setShowFilters(false);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      claimed: 'bg-purple-100 text-purple-800',
      returned: 'bg-blue-100 text-blue-800',
      closed: 'bg-gray-100 text-gray-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getTypeIcon = (type) => (type === 'lost' ? '🔴' : '🟢');

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard 📊</h1>
        <p className="text-gray-600 mt-1">
          Search, filter, and analyze lost and found reports across the platform
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total Reports" value={reports.length} icon={DocumentTextIcon} color="blue" />
        <StatCard label="Lost Items" value={stats.totalLost} icon={ExclamationTriangleIcon} color="red" />
        <StatCard label="Found Items" value={stats.totalFound} icon={CheckCircleIcon} color="green" />
        <StatCard label="Pending" value={stats.pendingLost + stats.pendingFound} icon={ClockIcon} color="orange" />
        <StatCard label="Recovery Rate" value={`${stats.recoveryRate}%`} icon={ArrowTrendingUpIcon} color="purple" />
      </div>

      {/* 🎯 THE NEW CHART SECTION */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Reports Overview</h2>
            <p className="text-sm text-gray-500">Activity over the last 7 days</p>
          </div>
          <span className="text-xs font-medium bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
            Last 7 Days
          </span>
        </div>
        
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis 
                dataKey="dayName" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6B7280', fontSize: 12 }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6B7280', fontSize: 12 }} 
              />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Line 
                type="monotone" 
                dataKey="total" 
                name="Total Reports" 
                stroke="#166534" 
                strokeWidth={3} 
                dot={{ r: 4, fill: '#166534', strokeWidth: 2, stroke: '#fff' }} 
                activeDot={{ r: 6 }} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title, description, category, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center gap-2"
            >
              <FunnelIcon className="h-5 w-5" />
              Filters
              {Object.values(filters).some((f) => f !== 'all') && (
                <span className="bg-green-600 text-white text-xs rounded-full px-2 py-0.5">
                  {Object.values(filters).filter((f) => f !== 'all').length}
                </span>
              )}
            </button>
            {(searchTerm || Object.values(filters).some((f) => f !== 'all')) && (
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition flex items-center gap-2"
              >
                <XMarkIcon className="h-5 w-5" />
                Clear
              </button>
            )}
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-2 md:grid-cols-4 gap-4">
             {/* ... (Keep your existing filter dropdowns here) ... */}
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                <option value="all">All Categories</option>
                <option value="Electronics">Electronics</option>
                <option value="Documents">Documents</option>
                <option value="Accessories">Accessories</option>
                <option value="Books">Books</option>
                <option value="Clothing">Clothing</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="claimed">Claimed</option>
                <option value="returned">Returned</option>
              </select>
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                <option value="all">All Types</option>
                <option value="lost">Lost Items</option>
                <option value="found">Found Items</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
              <select value={filters.dateRange} onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-gray-600">
          Found <span className="font-semibold">{filteredReports.length}</span> results
        </p>
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            {/* ... (Keep your existing table headers and rows) ... */}
             <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredReports.slice(0, 50).map((report) => (
                  <tr key={`${report.type}-${report.id}`} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <span className="text-lg">{getTypeIcon(report.type)}</span>
                      <span className="ml-2 text-sm text-gray-600">{report.reportType}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{report.title}</p>
                        <p className="text-sm text-gray-500 truncate max-w-xs">{report.description}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{report.category || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(report.status)}`}>
                        {report.status || 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Stat Card Component (Keep your existing one)
const StatCard = ({ label, value, icon: Icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    red: 'bg-red-100 text-red-600',
    green: 'bg-green-100 text-green-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    orange: 'bg-orange-100 text-orange-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-2 rounded-full ${colorClasses[color]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;