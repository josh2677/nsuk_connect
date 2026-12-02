import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PotentialMatches from '../matches/PotentialMatches';
import { getImageUrl } from '../../utils/imageHelper';  
import {
  MapPinIcon,
  CalendarDaysIcon,
  UserCircleIcon,
  EnvelopeIcon,
  PhoneIcon,
  BuildingOfficeIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';

const ItemDetail = () => {
  const { type, id } = useParams();
  const { user, api } = useAuth();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [claimData, setClaimData] = useState({ proofDescription: '' });
  const [claimFile, setClaimFile] = useState(null);
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimSuccess, setClaimSuccess] = useState(false);
  const [Matches, setMatches] = useState([]);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await api.get(`/items/public/${type}/${id}`);
        setItem(res.data.item);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load item');
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [type, id]);

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    if (!claimData.proofDescription.trim()) return;

    setClaimLoading(true);
    try {
      const formData = new FormData();
      formData.append('foundItemId', item.id);
      formData.append('proofDescription', claimData.proofDescription);
      if (claimFile) formData.append('image', claimFile);

      await api.post('/claims', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setClaimSuccess(true);
      setShowClaimForm(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit claim');
    } finally {
      setClaimLoading(false);
    }
  };

  useEffect(() => {
  const fetchItem = async () => {
    try {
      const res = await api.get(`/items/public/${type}/${id}`);
      setItem(res.data.item);

      // If this is a lost item, fetch potential matches
      if (type === 'lost') {
        try {
          const matchRes = await api.get(`/matches/for-lost/${id}`);
          setMatches(matchRes.data.matches || []);
        } catch (err) {
          // silent fail
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load item');
    } finally {
      setLoading(false);
    }
  };
  fetchItem();
}, [type, id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin h-12 w-12 border-b-2 border-green-600 rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center">
        <ExclamationTriangleIcon className="h-16 w-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Item Not Available</h2>
        <p className="text-gray-600 mb-6">{error}</p>
        <Link to="/" className="btn-primary">Back to Home</Link>
      </div>
    );
  }

  const isFound = type === 'found';
  const isReporter = user && item.reporter && user.id === item.reporter.id;
  const isClaimable = isFound && item.status === 'approved' && !isReporter && user;

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-sm text-gray-600 hover:text-green-700 mb-4"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-1" />
          Back
        </button>

        {/* Success banner */}
        {claimSuccess && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start">
            <CheckCircleIcon className="h-6 w-6 text-green-600 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-green-900">Claim submitted!</p>
              <p className="text-sm text-green-700">
                Your claim is being reviewed by our team. You'll be notified once approved.
              </p>
              <Link to="/my-reports" className="text-sm text-green-800 underline mt-1 inline-block">
                View my claims →
              </Link>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="grid md:grid-cols-2">
            {/* Image */}
            <div className="bg-gray-100 h-64 md:h-auto min-h-[300px] relative">
              {item.imageUrl ? (
                <img
                  src={getImageUrl(item.imageUrl)}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ExclamationTriangleIcon className="h-20 w-20 text-gray-300" />
                </div>
              )}
              <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold ${
                isFound ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
              }`}>
                {isFound ? 'FOUND ITEM' : 'LOST ITEM'}
              </span>
            </div>

            {/* Details */}
            <div className="p-6 md:p-8">
              <h1 className="text-2xl font-bold text-gray-900">{item.title}</h1>
              <p className="text-sm text-gray-500 mt-1">{item.category}</p>

              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center text-gray-600">
                  <MapPinIcon className="h-4 w-4 mr-2 text-gray-400" />
                  {isFound ? item.locationFound : item.location} 
                </div>
                <div className="flex items-center text-gray-600">
                  <CalendarDaysIcon className="h-4 w-4 mr-2 text-gray-400" />
                  {isFound
                    ? `Found on ${new Date(item.dateFound || item.createdAt).toLocaleDateString()}`
                    : `Lost on ${new Date(item.dateLost || item.createdAt).toLocaleDateString()}`}
                </div>
              </div>

              <div className="mt-6">
                <p className="text-sm font-medium text-gray-700 mb-1">Description</p>
                <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
              </div>

              {/* Status badge */}
              <div className="mt-6">
                <span className={`inline-block text-xs px-3 py-1 rounded-full font-medium ${
                  item.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  item.status === 'approved' ? 'bg-green-100 text-green-800' :
                  item.status === 'claimed' ? 'bg-purple-100 text-purple-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {item.status?.toUpperCase()}
                </span>
              </div>

              {/* Reporter info (masked) */}
              <div className="mt-6 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 uppercase mb-1">Reported by</p>
                <div className="flex items-center">
                  <UserCircleIcon className="h-8 w-8 text-gray-400 mr-2" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.reporter?.name || 'Anonymous'}</p>
                    <p className="text-xs text-gray-500">{item.reporter?.department || 'NSUK'}</p>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                {isClaimable && (
                  <button
                    onClick={() => setShowClaimForm(true)}
                    className="flex-1 bg-green-700 hover:bg-green-800 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center"
                  >
                    <ShieldCheckIcon className="h-5 w-5 mr-2" />
                    This is mine — Claim it
                  </button>
                )}
                {isFound && item.status === 'claimed' && (
                  <div className="flex-1 bg-purple-50 border border-purple-200 text-purple-800 text-center py-3 rounded-lg text-sm font-medium">
                    Already claimed
                  </div>
                )}
                {isFound && item.status === 'returned' && (
                  <div className="flex-1 bg-gray-50 border border-gray-200 text-gray-700 text-center py-3 rounded-lg text-sm font-medium">
                    Successfully returned to owner
                  </div>
                )}
                {isReporter && (
                  <div className="flex-1 bg-blue-50 border border-blue-200 text-blue-800 text-center py-3 rounded-lg text-sm font-medium">
                    You reported this item
                  </div>
                )}
                {!user && isFound && item.status === 'approved' && (
                  <Link
                    to="/login"
                    className="flex-1 bg-green-700 hover:bg-green-800 text-white font-semibold py-3 rounded-lg transition text-center"
                  >
                    Sign in to claim
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============ CLAIM MODAL ============ */}
      {showClaimForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">Submit a Claim</h2>
                <button
                  onClick={() => setShowClaimForm(false)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <XMarkIcon className="h-5 w-5 text-gray-500" />
                </button>
              </div>

              <p className="text-sm text-gray-600 mb-4">
                To claim <strong>{item.title}</strong>, please describe proof of ownership. Include distinctive features only the real owner would know.
              </p>

              <form onSubmit={handleClaimSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Proof of Ownership *
                  </label>
                  <textarea
                    value={claimData.proofDescription}
                    onChange={(e) => setClaimData({ ...claimData, proofDescription: e.target.value })}
                    rows={5}
                    required
                    className="input-field"
                    placeholder="e.g., 'The laptop has a small scratch on the top-left corner, and my name 'John' is written on a sticker under the keyboard. The wallpaper is a picture of a beach.'"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Be specific. Vague claims may be rejected.
                  </p>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Supporting Photo (optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setClaimFile(e.target.files[0])}
                    className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Upload a photo of you with the item (before losing it) if available.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowClaimForm(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={claimLoading}
                    className="flex-1 bg-green-700 hover:bg-green-800 text-white font-semibold py-2 rounded-lg transition disabled:opacity-60"
                  >
                    {claimLoading ? 'Submitting...' : 'Submit Claim'}
                  </button>
                </div>
                {type === 'lost' && matches.length > 0 && (
                  <div className="mt-6">
                    <PotentialMatches matches={matches} title="Possible Matches Found" />
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemDetail;