import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  MagnifyingGlassIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  TrashIcon,
  UserCircleIcon,
  MapPinIcon,
  ArrowPathIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const AdminFoundItems = () => {
  const { api } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all | pending | approved
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [Claims, setClaims] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchItems = async () => {
    setLoading(true);
    try {
      // /admin/found returns ALL found items (no is_approved filter)
      const res = await api.get('/admin/found');
      let fetched = res.data.items || [];
      const[itemsRes, claimsRes] = await Promise.all([
        api.get('/items/found'),
        api.get('/claims'),
      ]);
      setClaims(claimsRes.data.claims || []);

      const getClaimCount = (itemId) => {
        return Claims.filter((claim) => claim.itemId === itemId).length;
      }

      if (filter === 'pending') fetched = fetched.filter((i) => !i.isApproved);
      else if (filter === 'approved') fetched = fetched.filter((i) => i.isApproved);

      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        fetched = fetched.filter(
          (i) =>
            i.title?.toLowerCase().includes(term) ||
            i.category?.toLowerCase().includes(term) ||
            i.location?.toLowerCase().includes(term) ||
            i.reporter?.name?.toLowerCase().includes(term)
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
    fetchItems();
  }, [filter, searchTerm]);

  const handleApprove = async (id) => {
    setActionLoading(true);
    try {
      await api.put(`/items/found/${id}/approve`);
      toast.success('Item approved');
      setSelectedItem(null);
      fetchItems();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id) => {
    setActionLoading(true);
    try {
      await api.put(`/items/found/${id}/reject`);
      toast.success('Item rejected and removed');
      setSelectedItem(null);
      fetchItems();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setActionLoading(true);
    try {
      await api.delete(`/items/found/${id}`);
      toast.success('Item deleted permanently');
      setConfirmDelete(null);
      setSelectedItem(null);
      fetchItems();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally {
      setActionLoading(false);
    }
  };

  const stats = {
    total: items.length,
    pending: items.filter((i) => !i.isApproved).length,
    approved: items.filter((i) => i.isApproved).length,
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Manage Found Items</h1>
        <p className="text-gray-600 mt-1">
          Full oversight of all found item reports — approve, reject, or delete
        </p>
      </div>

      {/* Stat tiles */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <p className="text-xs text-gray-500 uppercase">Total</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4">
          <p className="text-xs text-gray-500 uppercase">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4">
          <p className="text-xs text-gray-500 uppercase">Approved</p>
          <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="bg-white rounded-lg shadow-sm mb-6 flex border-b">
        {[
          { key: 'all', label: 'All' },
          { key: 'pending', label: 'Pending' },
          { key: 'approved', label: 'Approved' },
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
            onClick={fetchItems}
            className="text-sm text-blue-600 hover:underline flex items-center"
          >
            <ArrowPathIcon className="h-4 w-4 mr-1" /> Refresh
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by title, category, location, or reporter..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      {/* Items */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-white rounded-lg shadow-sm animate-pulse"></div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <ExclamationTriangleIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600">No found items found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reporter</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      {item.imageUrl ? (
                        <img
                          src={`http://localhost:5000${item.imageUrl}`}
                          alt={item.title}
                          className="h-12 w-12 object-cover rounded-lg flex-shrink-0"
                        />
                      ) : (
                        <div className="h-12 w-12 bg-red-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <ExclamationTriangleIcon className="h-6 w-6 text-red-500" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{item.title}</p>
                        <p className="text-xs text-gray-500">{item.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <UserCircleIcon className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-900">{item.reporter?.name || 'Unknown'}</p>
                        <p className="text-xs text-gray-500">{item.reporter?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPinIcon className="h-4 w-4 mr-1 text-gray-400" />
                      {item.location || 'N/A'}
                    </div>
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
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedItem(item)}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                      >
                        View
                      </button>
                      <button
                        onClick={() => setConfirmDelete(item)}
                        className="text-red-600 hover:bg-red-50 p-1.5 rounded transition"
                        title="Delete item"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ===== VIEW MODAL ===== */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-xl font-bold">Item Details</h2>
              <button onClick={() => setSelectedItem(null)} className="p-1 hover:bg-gray-100 rounded">
                <XMarkIcon className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-start space-x-4">
                {selectedItem.imageUrl ? (
                  <img
                    src={`http://localhost:5000${selectedItem.imageUrl}`}
                    alt={selectedItem.title}
                    className="h-32 w-32 object-cover rounded-lg"
                  />
                ) : (
                  <div className="h-32 w-32 bg-gray-100 rounded-lg flex items-center justify-center">
                    <ExclamationTriangleIcon className="h-10 w-10 text-gray-400" />
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-bold">{selectedItem.title}</h3>
                  <p className="text-sm text-gray-500">{selectedItem.category}</p>
                  <p className="text-sm text-gray-700 mt-2">{selectedItem.description}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Location</p>
                  <p className="text-sm">{selectedItem.location || 'N/A'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Date Lost</p>
                  <p className="text-sm">{new Date(selectedItem.dateLost || selectedItem.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 uppercase mb-2">Reporter</p>
                <p className="text-sm font-medium">{selectedItem.reporter?.name}</p>
                <p className="text-xs text-gray-500">{selectedItem.reporter?.email}</p>
                {selectedItem.reporter?.phone && (
                  <p className="text-xs text-gray-500">{selectedItem.reporter.phone}</p>
                )}
              </div>
            </div>
            <div className="p-6 border-t flex flex-wrap gap-3">
              {!selectedItem.isApproved && (
                <>
                  <button
                    onClick={() => handleReject(selectedItem.id)}
                    disabled={actionLoading}
                    className="flex-1 px-4 py-2 border-2 border-red-600 text-red-600 hover:bg-red-50 font-semibold rounded-lg transition disabled:opacity-60"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleApprove(selectedItem.id)}
                    disabled={actionLoading}
                    className="flex-1 px-4 py-2 bg-green-700 hover:bg-green-800 text-white font-semibold rounded-lg transition disabled:opacity-60"
                  >
                    Approve
                  </button>
                </>
              )}
              <button
                onClick={() => {
                  setConfirmDelete(selectedItem);
                  setSelectedItem(null);
                }}
                className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== DELETE CONFIRM ===== */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrashIcon className="h-7 w-7 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete permanently?</h3>
            <p className="text-sm text-gray-600 mb-6">
              <strong>{confirmDelete.title}</strong> will be permanently removed. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDelete.id)}
                disabled={actionLoading}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg disabled:opacity-60"
              >
                {actionLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFoundItems;