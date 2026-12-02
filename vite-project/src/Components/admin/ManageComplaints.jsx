import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  ChatBubbleLeftRightIcon,
  PencilIcon,
  PhotoIcon,
  EyeIcon,
  UserIcon,
  CalendarIcon,
  FolderIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ManageComplaints = () => {
  const { api } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [resolution, setResolution] = useState('');

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await api.get('/complaints?limit=100');
      setComplaints(response.data.complaints || []);
    } catch (error) {
      console.error('Error fetching complaints:', error);
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (complaintId, status, notes = '', resolutionText = '') => {
    try {
      await api.put(`/complaints/${complaintId}/status`, {
        status,
        adminNotes: notes || adminNotes,
        resolution: resolutionText || resolution,
      });
      
      setComplaints(complaints.map(complaint => 
        complaint._id === complaintId 
          ? { ...complaint, status, adminNotes: notes || adminNotes, resolution: resolutionText || resolution }
          : complaint
      ));
      
      toast.success(`Complaint ${status} successfully`);
      setShowModal(false);
    } catch (error) {
      toast.error('Failed to update complaint');
    }
  };

  const filteredComplaints = complaints.filter(complaint => {
    const matchesSearch = complaint.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         complaint.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || complaint.status === filter;
    return matchesSearch && matchesFilter;
  });

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'bg-blue-100 text-blue-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      urgent: 'bg-red-100 text-red-800',
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      'in-progress': 'bg-blue-100 text-blue-800',
      resolved: 'bg-green-100 text-green-800',
      closed: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityLabel = (priority) => {
    return priority.charAt(0).toUpperCase() + priority.slice(1);
  };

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
          <h1 className="text-3xl font-bold text-gray-900">Manage Complaints</h1>
          <p className="text-gray-600 mt-1">
            {complaints.length} total complaints
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-2">
          <span className="px-3 py-1 text-sm font-semibold rounded-full bg-red-100 text-red-800">
            {complaints.filter(c => c.status === 'pending').length} Pending
          </span>
          <span className="px-3 py-1 text-sm font-semibold rounded-full bg-green-100 text-green-800">
            {complaints.filter(c => c.status === 'resolved' || c.status === 'closed').length} Resolved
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
              placeholder="Search complaints..."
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
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Complaints List */}
      <div className="space-y-4">
        {filteredComplaints.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No complaints found
          </div>
        ) : (
          filteredComplaints.map((complaint) => (
            <div key={complaint._id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition p-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1">
                  <div className="flex items-center flex-wrap gap-2 mb-2">
                    <h3 className="font-semibold text-gray-900">{complaint.title}</h3>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(complaint.priority)}`}>
                      {complaint.priority}
                    </span>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(complaint.status)}`}>
                      {complaint.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2">{complaint.description}</p>
                  
                  {/* Image Preview */}
                  {complaint.imageUrl && (
                    <div className="mt-3">
                      <button
                        onClick={() => {
                          setSelectedComplaint(complaint);
                          setShowImageModal(true);
                        }}
                        className="flex items-center text-sm text-blue-600 hover:text-blue-800"
                      >
                        <PhotoIcon className="h-4 w-4 mr-1" />
                        View attached image
                      </button>
                    </div>
                  )}
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-gray-500">
                    <span>📂 {complaint.category}</span>
                    <span>📅 {new Date(complaint.createdAt).toLocaleDateString()}</span>
                    {complaint.resolvedAt && (
                      <span>✅ Resolved: {new Date(complaint.resolvedAt).toLocaleDateString()}</span>
                    )}
                    {complaint.reportedBy && (
                      <span>👤 {complaint.reportedBy.name}</span>
                    )}
                  </div>
                </div>
                <div className="mt-4 sm:mt-0 flex space-x-2">
                  {/* ✅ View Full Report Button */}
                  <button
                    onClick={() => {
                      setSelectedComplaint(complaint);
                      setShowViewModal(true);
                    }}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition"
                  >
                    <EyeIcon className="h-4 w-4 inline mr-1" />
                    View Report
                  </button>
                  <button
                    onClick={() => {
                      setSelectedComplaint(complaint);
                      setAdminNotes(complaint.adminNotes || '');
                      setResolution(complaint.resolution || '');
                      setShowModal(true);
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition"
                  >
                    <PencilIcon className="h-4 w-4 inline mr-1" />
                    Update
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ✅ VIEW FULL REPORT MODAL */}
      {showViewModal && selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg max-w-2xl w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Complaint Report</h2>
              <button
                onClick={() => setShowViewModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ✕
              </button>
            </div>

            {/* Status Header */}
            <div className="flex flex-wrap items-center gap-3 mb-6 p-4 bg-gray-50 rounded-lg">
              <span className={`px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(selectedComplaint.status)}`}>
                {selectedComplaint.status.toUpperCase()}
              </span>
              <span className={`px-3 py-1 text-sm font-semibold rounded-full ${getPriorityColor(selectedComplaint.priority)}`}>
                Priority: {getPriorityLabel(selectedComplaint.priority)}
              </span>
              <span className="text-sm text-gray-500">
                ID: #{selectedComplaint._id.slice(-6)}
              </span>
            </div>

            {/* Report Details */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">Title</label>
                <p className="text-lg font-semibold text-gray-900">{selectedComplaint.title}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">Description</label>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-700 whitespace-pre-wrap">{selectedComplaint.description}</p>
                </div>
              </div>

              {selectedComplaint.imageUrl && (
                <div>
                  <label className="block text-sm font-medium text-gray-500">Attached Image</label>
                  <img
                    src={selectedComplaint.imageUrl}
                    alt="Complaint attachment"
                    className="max-h-64 rounded-lg border border-gray-200 mt-1"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">Category</label>
                  <p className="text-gray-700 flex items-center">
                    <FolderIcon className="h-4 w-4 mr-1 text-gray-400" />
                    {selectedComplaint.category}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Date Submitted</label>
                  <p className="text-gray-700 flex items-center">
                    <CalendarIcon className="h-4 w-4 mr-1 text-gray-400" />
                    {new Date(selectedComplaint.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Reported By</label>
                  <p className="text-gray-700 flex items-center">
                    <UserIcon className="h-4 w-4 mr-1 text-gray-400" />
                    {selectedComplaint.reportedBy?.name || 'Unknown'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Email</label>
                  <p className="text-gray-700 text-sm">
                    {selectedComplaint.reportedBy?.email || 'N/A'}
                  </p>
                </div>
              </div>

              {selectedComplaint.adminNotes && (
                <div>
                  <label className="block text-sm font-medium text-gray-500">Admin Notes</label>
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-gray-700 text-sm">{selectedComplaint.adminNotes}</p>
                  </div>
                </div>
              )}

              {selectedComplaint.resolution && (
                <div>
                  <label className="block text-sm font-medium text-gray-500">Resolution</label>
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-gray-700 text-sm">{selectedComplaint.resolution}</p>
                  </div>
                </div>
              )}

              {selectedComplaint.resolvedAt && (
                <div>
                  <label className="block text-sm font-medium text-gray-500">Resolved At</label>
                  <p className="text-gray-700">{new Date(selectedComplaint.resolvedAt).toLocaleString()}</p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex space-x-3 mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => {
                  setShowViewModal(false);
                  setShowModal(true);
                }}
                className="flex-1 btn-primary"
              >
                <PencilIcon className="h-4 w-4 inline mr-1" />
                Update Complaint
              </button>
              <button
                onClick={() => setShowViewModal(false)}
                className="flex-1 btn-outline"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update Modal */}
      {showModal && selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg max-w-lg w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Update Complaint</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <p className="text-gray-900 font-medium">{selectedComplaint.title}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <p className="text-gray-600 text-sm line-clamp-3">{selectedComplaint.description}</p>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setShowViewModal(true);
                  }}
                  className="text-xs text-blue-600 hover:text-blue-800 mt-1"
                >
                  View full description →
                </button>
              </div>

              {selectedComplaint.imageUrl && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Attached Image</label>
                  <img
                    src={selectedComplaint.imageUrl}
                    alt="Complaint attachment"
                    className="max-h-48 rounded-lg border border-gray-200"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={selectedComplaint.status}
                  onChange={(e) => {
                    setSelectedComplaint({ ...selectedComplaint, status: e.target.value });
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Admin Notes</label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add notes about this complaint..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Resolution (if resolved)</label>
                <textarea
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  rows="2"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="How was this complaint resolved?"
                />
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => handleUpdateStatus(
                  selectedComplaint._id,
                  selectedComplaint.status,
                  adminNotes,
                  resolution
                )}
                className="flex-1 btn-primary"
              >
                Update Complaint
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 btn-outline"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Preview Modal */}
      {showImageModal && selectedComplaint && selectedComplaint.imageUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
          <div className="relative max-w-3xl w-full mx-4">
            <button
              onClick={() => setShowImageModal(false)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 text-2xl"
            >
              ✕
            </button>
            <img
              src={selectedComplaint.imageUrl}
              alt="Complaint attachment"
              className="w-full rounded-lg"
            />
            <p className="text-white text-center mt-2 text-sm">
              {selectedComplaint.title} - Attached Image
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageComplaints;