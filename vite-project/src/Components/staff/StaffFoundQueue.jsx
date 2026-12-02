import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getImageUrl } from '../../utils/imageHelper';
import {
  MagnifyingGlassIcon,
  CheckCircleIcon,
  XCircleIcon,
  UserCircleIcon,
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  ArrowPathIcon,
  XMarkIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const StaffFoundQueue = () => {
  const { api } = useAuth();
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [itemsRes, claimsRes] = await Promise.all([
        api.get('/items/staff/found'),
        api.get('/claims'),
      ]);
      let fetched = itemsRes.data.items || [];
      setClaims(claimsRes.data.claims || []);

      if (filter === 'pending') fetched = fetched.filter((i) => !i.isApproved);
      else if (filter === 'approved') fetched = fetched.filter((i) => i.isApproved);

      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        fetched = fetched.filter(
          (i) =>
            i.title?.toLowerCase().includes(term) ||
            i.description?.toLowerCase().includes(term) ||
            i.category?.toLowerCase().includes(term)
        );
      }

      setItems(fetched);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filter, searchTerm]);

  const getClaimsCount = (itemId) =>
    claims.filter((c) => c.foundItemId === itemId && c.status === 'pending').length;

  const handleApprove = async (id) => {
    setActionLoading(true);
    try {
      await api.put(`/items/found/${id}/approve`);
      toast.success('Found item approved — now visible to users');
      setSelectedItem(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Approval failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id) => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }
    setActionLoading(true);
    try {
      await api.put(`/items/found/${id}/reject`, { reason: rejectReason });
      toast.success('Item rejected and removed');
      setSelectedItem(null);
      setRejectReason('');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rejection failed');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Found Items Queue</h1>
        <p className="text-gray-600 mt-1">
          Review and approve found item reports before users can claim them
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-sm mb-6 flex border-b">
        {[
          { key: 'pending', label: 'Pending' },
          { key: 'approved', label: 'Approved' },
          { key: 'all', label: 'All' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-6 py-3 text-sm font-medium transition ${
              filter === tab.key
                ? 'border-b-2 border-green-700 text-green-700'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
        <div className="ml-auto pr-3 flex items-center">
          <button
            onClick={fetchData}
            className="text-sm text-blue-600 hover:underline flex items-center"
          >
            <ArrowPathIcon className="h-4 w-4 mr-1" /> Refresh
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by title, description, or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-white rounded-lg shadow-sm animate-pulse"></div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <CheckCircleIcon className="h-12 w-12 text-green-500 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">
            {filter === 'pending' ? 'All caught up!' : 'No items found'}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {filter === 'pending'
              ? 'No pending found items to review right now.'
              : 'Try a different filter or search term.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Finder</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Claims</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {items.map((item) => {
                const pendingClaims = getClaimsCount(item.id);
                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        {item.imageUrl ? (
                          <img
                            src={getImageUrl(item.imageUrl)}
                            alt={item.title}
                            className="h-14 w-14 object-cover rounded-lg flex-shrink-0"
                          />
                        ) : (
                          <div className="h-14 w-14 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                            <CheckCircleIcon className="h-6 w-6 text-green-500" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 truncate">{item.title}</p>
                          <p className="text-xs text-gray-500">{item.category}</p>
                          <p className="text-xs text-gray-400 truncate max-w-xs mt-1">
                            {item.description?.substring(0, 60)}...
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-900">{item.reporter?.name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{item.reporter?.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPinIcon className="h-4 w-4 mr-1 text-gray-400" />
                        {item.location || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {pendingClaims > 0 ? (
                        <span className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-800 font-semibold flex items-center w-fit">
                          <ShieldCheckIcon className="h-3 w-3 mr-1" />
                          {pendingClaims} claim{pendingClaims > 1 ? 's' : ''}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">None</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-semibold ${
                          item.isApproved
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {item.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedItem(item);
                          setRejectReason('');
                        }}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                      >
                        {item.isApproved ? 'View' : 'Review'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Review modal — same structure as lost queue */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">
                {selectedItem.isApproved ? 'Item Details' : 'Review Found Item'}
              </h2>
              <button
                onClick={() => setSelectedItem(null)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <XMarkIcon className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-start space-x-4">
                {selectedItem.imageUrl ? (
                  <img
                    src={`http://localhost:5000${selectedItem.imageUrl}`}
                    alt={selectedItem.title}
                    className="h-32 w-32 object-cover rounded-lg"
                  />
                ) : (
                  <div className="h-32 w-32 bg-gray-100 rounded-lg flex items-center justify-center">
                    <CheckCircleIcon className="h-10 w-10 text-gray-400" />
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{selectedItem.title}</h3>
                  <p className="text-sm text-gray-500">{selectedItem.category}</p>
                  <p className="text-sm text-gray-700 mt-2">{selectedItem.description}</p>
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-500 uppercase mb-2">Reported by</p>
                <div className="p-3 bg-gray-50 rounded-lg space-y-2">
                  <div className="flex items-center text-sm text-gray-700">
                    <UserCircleIcon className="h-4 w-4 mr-2 text-gray-400" />
                    {selectedItem.reporter?.name}
                  </div>
                  <div className="flex items-center text-sm text-gray-700">
                    <EnvelopeIcon className="h-4 w-4 mr-2 text-gray-400" />
                    {selectedItem.reporter?.email}
                  </div>
                  {selectedItem.reporter?.phone && (
                    <div className="flex items-center text-sm text-gray-700">
                      <PhoneIcon className="h-4 w-4 mr-2 text-gray-400" />
                      {selectedItem.reporter.phone}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Location Found</p>
                  <p className="text-sm text-gray-900">{selectedItem.location || 'N/A'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Date Found</p>
                  <p className="text-sm text-gray-900">
                    {new Date(selectedItem.dateFound || selectedItem.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {!selectedItem.isApproved && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rejection Reason (required if rejecting)
                  </label>
                  <textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    rows={3}
                    className="input-field"
                    placeholder="e.g., 'Duplicate report' or 'No image / insufficient info'"
                  />
                </div>
              )}
            </div>

            {!selectedItem.isApproved && (
              <div className="p-6 border-t flex gap-3">
                <button
                  onClick={() => handleReject(selectedItem.id)}
                  disabled={actionLoading}
                  className="flex-1 px-4 py-2 border-2 border-red-600 text-red-600 hover:bg-red-50 font-semibold rounded-lg transition disabled:opacity-60 flex items-center justify-center"
                >
                  <XCircleIcon className="h-5 w-5 mr-1" />
                  Reject
                </button>
                <button
                  onClick={() => handleApprove(selectedItem.id)}
                  disabled={actionLoading}
                  className="flex-1 px-4 py-2 bg-green-700 hover:bg-green-800 text-white font-semibold rounded-lg transition disabled:opacity-60 flex items-center justify-center"
                >
                  <CheckCircleIcon className="h-5 w-5 mr-1" />
                  {actionLoading ? 'Processing...' : 'Approve'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffFoundQueue;