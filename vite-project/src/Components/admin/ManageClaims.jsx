import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldCheckIcon,
  XCircleIcon,
  CheckCircleIcon,
  ClockIcon,
  UserCircleIcon,
  EnvelopeIcon,
  PhoneIcon,
  IdentificationIcon,
  QrCodeIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ManageClaims = () => {
  const { api } = useAuth();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchClaims = async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const res = await api.get(`/claims${params}`);
      setClaims(res.data.claims || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load claims');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, [filter]);

  const handleApprove = async (claimId) => {
    setActionLoading(true);
    try {
      const res = await api.put(`/claims/${claimId}/approve`, {
        reviewNotes: reviewNotes || null,
      });
      toast.success('Claim approved! QR code generated.');
      setSelectedClaim(null);
      setReviewNotes('');
      fetchClaims();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Approval failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (claimId) => {
    if (!reviewNotes.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }
    setActionLoading(true);
    try {
      await api.put(`/claims/${claimId}/reject`, { reviewNotes });
      toast.success('Claim rejected');
      setSelectedClaim(null);
      setReviewNotes('');
      fetchClaims();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rejection failed');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return styles[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Claims</h1>
          <p className="text-gray-600 mt-1">
            Review ownership claims and approve or reject them
          </p>
        </div>
        <button
          onClick={fetchClaims}
          className="flex items-center text-sm text-blue-600 hover:underline"
        >
          <ArrowPathIcon className="h-4 w-4 mr-1" /> Refresh
        </button>
      </div>

      {/* Filter tabs */}
      <div className="bg-white rounded-lg shadow-sm mb-6 flex border-b">
        {['all', 'pending', 'approved', 'rejected'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-6 py-3 text-sm font-medium capitalize transition ${
              filter === tab
                ? 'border-b-2 border-green-700 text-green-700'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab}
            {tab === 'pending' && claims.filter((c) => c.status === 'pending').length > 0 && (
              <span className="ml-2 bg-yellow-200 text-yellow-800 text-xs px-2 py-0.5 rounded-full">
                {claims.filter((c) => c.status === 'pending').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Claims list */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-white rounded-lg shadow-sm animate-pulse"></div>
          ))}
        </div>
      ) : claims.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <ShieldCheckIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600">No claims found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Claimant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Proof</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {claims.map((claim) => (
                <tr key={claim.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      {claim.foundItem?.imageUrl ? (
                        <img
                          src={`http://localhost:5000${claim.foundItem.imageUrl}`}
                          alt={claim.foundItem.title}
                          className="h-12 w-12 object-cover rounded"
                        />
                      ) : (
                        <div className="h-12 w-12 bg-gray-100 rounded flex items-center justify-center">
                          <CheckCircleIcon className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-900">{claim.foundItem?.title}</p>
                        <p className="text-xs text-gray-500">{claim.foundItem?.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      {claim.claimant?.profilePicture ? (
                        <img
                          src={`http://localhost:5000${claim.claimant.profilePicture}`}
                          alt={claim.claimant.name}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <span className="text-xs font-bold text-blue-700">
                            {claim.claimant?.name?.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-900">{claim.claimant?.name}</p>
                        <p className="text-xs text-gray-500">{claim.claimant?.studentId || claim.claimant?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-700 truncate max-w-xs">
                      {claim.proofDescription}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${getStatusBadge(claim.status)}`}>
                      {claim.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(claim.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => {
                        setSelectedClaim(claim);
                        setReviewNotes('');
                      }}
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                      {claim.status === 'pending' ? 'Review' : 'View'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ============================================================
          REVIEW MODAL
      ============================================================ */}
      {selectedClaim && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">
                {selectedClaim.status === 'pending' ? 'Review Claim' : 'Claim Details'}
              </h2>
              <button
                onClick={() => setSelectedClaim(null)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <XMarkIcon className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Claimed item */}
              <div>
                <p className="text-xs text-gray-500 uppercase mb-2">Claimed Item</p>
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  {selectedClaim.foundItem?.imageUrl ? (
                    <img
                      src={`http://localhost:5000${selectedClaim.foundItem.imageUrl}`}
                      alt={selectedClaim.foundItem.title}
                      className="h-16 w-16 object-cover rounded"
                    />
                  ) : (
                    <div className="h-16 w-16 bg-gray-200 rounded flex items-center justify-center">
                      <CheckCircleIcon className="h-8 w-8 text-gray-400" />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-gray-900">{selectedClaim.foundItem?.title}</p>
                    <p className="text-sm text-gray-500">{selectedClaim.foundItem?.category}</p>
                    <p className="text-xs text-gray-400">Status: {selectedClaim.foundItem?.status}</p>
                  </div>
                </div>
              </div>

              {/* Claimant info */}
              <div>
                <p className="text-xs text-gray-500 uppercase mb-2">Claimant</p>
                <div className="p-3 bg-gray-50 rounded-lg space-y-2">
                  <div className="flex items-center text-sm text-gray-700">
                    <UserCircleIcon className="h-4 w-4 mr-2 text-gray-400" />
                    {selectedClaim.claimant?.name}
                  </div>
                  <div className="flex items-center text-sm text-gray-700">
                    <IdentificationIcon className="h-4 w-4 mr-2 text-gray-400" />
                    {selectedClaim.claimant?.studentId || 'Not provided'}
                  </div>
                  <div className="flex items-center text-sm text-gray-700">
                    <EnvelopeIcon className="h-4 w-4 mr-2 text-gray-400" />
                    {selectedClaim.claimant?.email}
                  </div>
                  {selectedClaim.claimant?.phone && (
                    <div className="flex items-center text-sm text-gray-700">
                      <PhoneIcon className="h-4 w-4 mr-2 text-gray-400" />
                      {selectedClaim.claimant.phone}
                    </div>
                  )}
                </div>
              </div>

              {/* Proof */}
              <div>
                <p className="text-xs text-gray-500 uppercase mb-2">Proof of Ownership</p>
                <p className="text-sm text-gray-700 p-3 bg-gray-50 rounded-lg leading-relaxed">
                  {selectedClaim.proofDescription}
                </p>
                {selectedClaim.proofImage && (
                  <img
                    src={`http://localhost:5000${selectedClaim.proofImage}`}
                    alt="Proof"
                    className="mt-2 rounded-lg max-h-64 object-contain"
                  />
                )}
              </div>

              {/* QR code (if approved) */}
              {selectedClaim.status === 'approved' && selectedClaim.qrCode && (
                <div>
                  <p className="text-xs text-gray-500 uppercase mb-2 flex items-center">
                    <QrCodeIcon className="h-4 w-4 mr-1" /> QR Code
                  </p>
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-xs text-gray-600 mb-1">Show this code to security for item pickup:</p>
                    <code className="block text-sm font-mono text-green-900 break-all bg-white p-2 rounded border">
                      {selectedClaim.qrCode}
                    </code>
                  </div>
                </div>
              )}

              {/* Review notes */}
              {selectedClaim.status === 'pending' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Review Notes (required for rejection)
                  </label>
                  <textarea
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    rows={3}
                    className="input-field"
                    placeholder="e.g., 'Proof matches item description. Approved.' or 'Insufficient proof — item details don't match.'"
                  />
                </div>
              )}

              {/* Existing review notes (if already reviewed) */}
              {selectedClaim.status !== 'pending' && selectedClaim.reviewNotes && (
                <div>
                  <p className="text-xs text-gray-500 uppercase mb-2">Review Notes</p>
                  <p className="text-sm text-gray-700 p-3 bg-gray-50 rounded-lg">
                    {selectedClaim.reviewNotes}
                  </p>
                  {selectedClaim.reviewer && (
                    <p className="text-xs text-gray-500 mt-1">
                      Reviewed by {selectedClaim.reviewer.name} on{' '}
                      {new Date(selectedClaim.reviewedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            {selectedClaim.status === 'pending' && (
              <div className="p-6 border-t flex gap-3">
                <button
                  onClick={() => handleReject(selectedClaim.id)}
                  disabled={actionLoading}
                  className="flex-1 px-4 py-2 border-2 border-red-600 text-red-600 hover:bg-red-50 font-semibold rounded-lg transition disabled:opacity-60 flex items-center justify-center"
                >
                  <XCircleIcon className="h-5 w-5 mr-1" />
                  Reject
                </button>
                <button
                  onClick={() => handleApprove(selectedClaim.id)}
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

export default ManageClaims;