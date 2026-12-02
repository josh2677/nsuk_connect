import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { EyeIcon, CheckCircleIcon, XCircleIcon, ClockIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ManageLostItems = () => {
  const { api } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/lost');
      setItems(response.data.items || []);
    } catch (error) {
      toast.error('Failed to load items');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.put(`/admin/lost/${id}/approve`);
      setItems(items.map(item => 
        item._id === id ? { ...item, isApproved: true, status: 'approved' } : item
      ));
      toast.success('Item approved successfully');
    } catch (error) {
      toast.error('Failed to approve item');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject this item?')) return;
    try {
      await api.put(`/admin/lost/${id}/reject`);
      setItems(items.filter(item => item._id !== id));
      toast.success('Item rejected and removed');
    } catch (error) {
      toast.error('Failed to reject item');
    }
  };

  const filteredItems = items.filter(item => 
    filter === 'all' || item.status === filter
  );

  const pendingCount = items.filter(i => i.status === 'pending').length;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Lost Items</h1>
          <p className="text-gray-600">{items.length} total, {pendingCount} pending approval</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Items</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="matched">Matched</option>
            <option value="claimed">Claimed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <div key={item._id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition p-6">
            <div className="flex items-start justify-between mb-3">
              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                item.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                item.status === 'approved' ? 'bg-green-100 text-green-800' :
                item.status === 'claimed' ? 'bg-purple-100 text-purple-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {item.status}
              </span>
              <span className="text-xs text-gray-400">
                {new Date(item.createdAt).toLocaleDateString()}
              </span>
            </div>

            <h3 className="font-semibold text-gray-900">{item.title}</h3>
            <p className="text-sm text-gray-600 line-clamp-2">{item.description}</p>
            <p className="text-sm text-gray-500 mt-2">📍 {item.location}</p>
            <p className="text-xs text-gray-400">By: {item.reportedBy?.name}</p>

            {item.imageUrl && (
              <img src={item.imageUrl} alt={item.title} className="mt-2 h-24 w-24 object-cover rounded-lg" />
            )}

            {item.status === 'pending' ? (
              <div className="flex space-x-2 mt-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => handleApprove(item._id)}
                  className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition"
                >
                  <CheckCircleIcon className="h-4 w-4 inline mr-1" />
                  Approve
                </button>
                <button
                  onClick={() => handleReject(item._id)}
                  className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition"
                >
                  <XCircleIcon className="h-4 w-4 inline mr-1" />
                  Reject
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setSelectedItem(item);
                  setShowModal(true);
                }}
                className="w-full mt-4 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition"
              >
                <EyeIcon className="h-4 w-4 inline mr-1" />
                View Details
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg max-w-lg w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Item Details</h2>
            <div className="space-y-3">
              <p><span className="font-medium">Title:</span> {selectedItem.title}</p>
              <p><span className="font-medium">Category:</span> {selectedItem.category}</p>
              <p><span className="font-medium">Description:</span> {selectedItem.description}</p>
              <p><span className="font-medium">Location:</span> {selectedItem.location}</p>
              <p><span className="font-medium">Status:</span> {selectedItem.status}</p>
              <p><span className="font-medium">Reported By:</span> {selectedItem.reportedBy?.name}</p>
              {selectedItem.imageUrl && (
                <img src={selectedItem.imageUrl} alt={selectedItem.title} className="mt-2 rounded-lg max-h-64" />
              )}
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

export default ManageLostItems;