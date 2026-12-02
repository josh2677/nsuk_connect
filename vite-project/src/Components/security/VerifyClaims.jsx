import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getImageUrl } from '../../utils/imageHelper';
import {
  QrCodeIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
  UserCircleIcon,
  EnvelopeIcon,
  PhoneIcon,
  IdentificationIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const VerifyClaims = () => {
  const { api } = useAuth();

  const [qrInput, setQrInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifiedClaim, setVerifiedClaim] = useState(null);
  const [pendingPickups, setPendingPickups] = useState([]);
  const [loadingPending, setLoadingPending] = useState(true);

  // Load approved claims waiting for pickup
  const fetchPendingPickups = async () => {
    setLoadingPending(true);
    try {
      const res = await api.get('/claims/pending-pickup');
      setPendingPickups(res.data.claims || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPending(false);
    }
  };

  useEffect(() => {
    fetchPendingPickups();
  }, []);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!qrInput.trim()) {
      toast.error('Please enter a QR code');
      return;
    }

    setVerifying(true);
    try {
      const res = await api.post('/claims/verify', { qrCode: qrInput.trim() });
      toast.success('QR code verified! Item marked as returned.');
      setVerifiedClaim(res.data.claim);
      setQrInput('');
      fetchPendingPickups(); // refresh list
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid QR code');
    } finally {
      setVerifying(false);
    }
  };

  const handleQuickVerify = (qrCode) => {
    setQrInput(qrCode);
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <ShieldCheckIcon className="h-8 w-8 text-green-700 mr-3" />
          Verify Claims
        </h1>
        <p className="text-gray-600 mt-1">
          Verify QR codes and hand over items to their rightful owners
        </p>
      </div>

      {/* ============================================================
          QR VERIFICATION FORM
      ============================================================ */}
      <div className="bg-gradient-to-br from-green-700 to-emerald-700 rounded-2xl p-6 md:p-8 text-white shadow-lg mb-6">
        <div className="flex items-center mb-4">
          <QrCodeIcon className="h-8 w-8 mr-2" />
          <h2 className="text-xl font-bold">Scan or Enter QR Code</h2>
        </div>
        <p className="text-green-100 text-sm mb-4">
          Ask the claimant to show their QR code. Type or paste it below to verify.
        </p>

        <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder="Paste QR code here..."
            className="flex-1 px-4 py-3 rounded-lg text-gray-900 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-white"
            disabled={verifying}
          />
          <button
            type="submit"
            disabled={verifying || !qrInput.trim()}
            className="px-8 py-3 bg-white text-green-800 hover:bg-gray-100 font-semibold rounded-lg transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center"
          >
            <ShieldCheckIcon className="h-5 w-5 mr-2" />
            {verifying ? 'Verifying...' : 'Verify'}
          </button>
        </form>

        {/* Verified success card */}
        {verifiedClaim && (
          <div className="mt-4 p-4 bg-white/10 backdrop-blur-sm border border-white/30 rounded-lg">
            <div className="flex items-start">
              <CheckCircleIcon className="h-6 w-6 text-green-300 mr-2 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">✅ Verified and returned!</p>
                <p className="text-sm text-green-100 mt-1">
                  <strong>{verifiedClaim.foundItem?.title}</strong> handed to{' '}
                  <strong>{verifiedClaim.claimant?.name}</strong>
                </p>
                {verifiedClaim.claimant?.phone && (
                  <p className="text-xs text-green-200 mt-1">
                    Phone: {verifiedClaim.claimant.phone}
                  </p>
                )}
              </div>
              <button
                onClick={() => setVerifiedClaim(null)}
                className="text-white/70 hover:text-white"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================
          PENDING PICKUPS (helpful fallback)
      ============================================================ */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="p-5 border-b flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              Claims Awaiting Pickup
            </h3>
            <p className="text-sm text-gray-500 mt-0.5">
              Approved claims — items ready to be handed over
            </p>
          </div>
          <button
            onClick={fetchPendingPickups}
            className="text-sm text-blue-600 hover:underline flex items-center"
          >
            <ArrowPathIcon className="h-4 w-4 mr-1" /> Refresh
          </button>
        </div>

        {loadingPending ? (
          <div className="p-6 space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-100 rounded animate-pulse"></div>
            ))}
          </div>
        ) : pendingPickups.length === 0 ? (
          <div className="p-12 text-center">
            <CheckCircleIcon className="h-12 w-12 text-green-500 mx-auto mb-3" />
            <p className="text-gray-600 font-medium">No items awaiting pickup</p>
            <p className="text-sm text-gray-500 mt-1">
              All approved claims have been processed.
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {pendingPickups.map((claim) => (
              <div
                key={claim.id}
                className="p-4 hover:bg-gray-50 transition flex items-center justify-between gap-4"
              >
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  {claim.foundItem?.imageUrl ? (
                    <img
                      src={getImageUrl(claim.foundItem.imageUrl)}
                      alt={claim.foundItem.title}
                      className="h-14 w-14 object-cover rounded-lg flex-shrink-0"
                    />
                  ) : (
                    <div className="h-14 w-14 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <CheckCircleIcon className="h-6 w-6 text-gray-400" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900 truncate">
                      {claim.foundItem?.title}
                    </p>
                    <div className="flex items-center text-xs text-gray-500 mt-1">
                      <UserCircleIcon className="h-3 w-3 mr-1" />
                      <span className="truncate">{claim.claimant?.name}</span>
                      {claim.claimant?.studentId && (
                        <span className="ml-2 text-gray-400">
                          ({claim.claimant.studentId})
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 flex-shrink-0">
                  <div className="hidden md:block text-xs font-mono bg-gray-100 px-2 py-1 rounded text-gray-600 max-w-[180px] truncate">
                    {claim.qrCode?.substring(0, 16)}...
                  </div>
                  <button
                    onClick={() => handleQuickVerify(claim.qrCode)}
                    className="px-3 py-1.5 bg-green-700 hover:bg-green-800 text-white text-xs font-medium rounded-lg transition flex items-center"
                  >
                    <QrCodeIcon className="h-4 w-4 mr-1" />
                    Verify
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-5">
        <h4 className="text-sm font-semibold text-blue-900 mb-2 flex items-center">
          <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
          How to verify a claim
        </h4>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Ask the claimant to show their QR code (they get it once approved)</li>
          <li>Type or paste the code in the box above</li>
          <li>
            Or use the &quot;Verify&quot; button on the pending pickup list
          </li>
          <li>Confirm the claimant&apos;s identity matches before handing over the item</li>
          <li>The system marks the item as &quot;returned&quot; automatically</li>
        </ol>
      </div>
    </div>
  );
};

export default VerifyClaims;