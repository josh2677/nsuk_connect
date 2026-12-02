import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ManageReports = () => {
  const { api } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [lostRes, foundRes] = await Promise.all([
        api.get('/items/lost?limit=100'),
        api.get('/items/found?limit=100'),
      ]);

      const allReports = [
        ...lostRes.data.items.map(item => ({ ...item, reportType: 'lost' })),
        ...foundRes.data.items.map(item => ({ ...item, reportType: 'found' })),
      ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      setReports(allReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (reportId, type) => {
    try {
      const endpoint = type === 'lost' ? `/admin/lost/${reportId}/approve` : `/admin/found/${reportId}/approve`;
      await api.put(endpoint);
      
      setReports(reports.map(report => 
        report._id === reportId 
          ? { ...report, isApproved: true, status: 'approved' }
          : report
      ));
      
      toast.success('Report approved successfully');
    } catch (error) {
      toast.error('Failed to approve report');
    }
  };

  const handleReject = async (reportId, type) => {
    try {
      const endpoint = type === 'lost' ? `/admin/lost/${reportId}/reject` : `/admin/found/${reportId}/reject`;
      await api.put(endpoint);
      
      setReports(reports.filter(report => report._id !== reportId));
      toast.success('Report rejected and removed');
    } catch (error) {
      toast.error('Failed to reject report');
    }
  };

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || report.status === filter || 
                         (filter === 'pending' && report.status === 'pending' && !report.isApproved);
    return matchesSearch && matchesFilter;
  });

  const pendingCount = reports.filter(r => r.status === 'pending' && !r.isApproved).length;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Reports</h1>
          <p className="text-gray-600 mt-1">
            {reports.length} total reports, {pendingCount} pending approval
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-2">
          <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
            pendingCount > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
          }`}>
            {pendingCount} Pending
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search reports..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Reports</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="claimed">Claimed</option>
          </select>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReports.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            No reports found
          </div>
        ) : (
          filteredReports.map((report) => (
            <div key={report._id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    report.reportType === 'lost' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {report.reportType === 'lost' ? '🔴 Lost' : '🟢 Found'}
                  </span>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    report.isApproved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {report.isApproved ? 'Approved' : 'Pending'}
                  </span>
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(report.createdAt).toLocaleDateString()}
                </span>
              </div>

              {/* Content */}
              <h3 className="font-semibold text-gray-900 mb-2">{report.title}</h3>
              <p className="text-sm text-gray-600 line-clamp-2">{report.description}</p>
              <p className="text-sm text-gray-500 mt-2">📍 {report.location}</p>

              {/* Actions */}
              {!report.isApproved && report.status === 'pending' ? (
                <div className="flex space-x-2 mt-4 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => handleApprove(report._id, report.reportType)}
                    className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition"
                  >
                    <CheckCircleIcon className="h-4 w-4 inline mr-1" />
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(report._id, report.reportType)}
                    className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition"
                  >
                    <XCircleIcon className="h-4 w-4 inline mr-1" />
                    Reject
                  </button>
                </div>
              ) : (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => {
                      setSelectedReport(report);
                      setShowModal(true);
                    }}
                    className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition"
                  >
                    <EyeIcon className="h-4 w-4 inline mr-1" />
                    View Details
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg max-w-lg w-full mx-4 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Report Details</h2>
            <div className="space-y-3">
              <p><span className="font-medium">Title:</span> {selectedReport.title}</p>
              <p><span className="font-medium">Category:</span> {selectedReport.category}</p>
              <p><span className="font-medium">Description:</span> {selectedReport.description}</p>
              <p><span className="font-medium">Location:</span> {selectedReport.location}</p>
              <p><span className="font-medium">Status:</span> {selectedReport.status}</p>
              <p><span className="font-medium">Reported:</span> {new Date(selectedReport.createdAt).toLocaleString()}</p>
            </div>
            <button
              onClick={() => setShowModal(false)}
              className="mt-6 w-full btn-primary"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageReports;