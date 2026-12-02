import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import {
  CheckCircleIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import PotentialMatches from '../matches/PotentialMatches';

const ReportLost = () => {
  const { api } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    location: '',
    dateLost: '',
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // ✅ Success state with matches
  const [submitted, setSubmitted] = useState(false);
  const [submittedItem, setSubmittedItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [matchingLoading, setMatchingLoading] = useState(false);

  const categories = ['Electronics', 'Documents', 'Accessories', 'Books', 'Clothing', 'Other'];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }
    setImage(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const resetForm = () => {
    setFormData({ title: '', category: '', description: '', location: '', dateLost: '' });
    setImage(null);
    setImagePreview(null);
    setSubmitted(false);
    setSubmittedItem(null);
    setMatches([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('You must be logged in');
        setLoading(false);
        return;
      }

      // ===== 1. Submit the lost report =====
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('location', formData.location);
      formDataToSend.append('dateLost', formData.dateLost);
      if (image) formDataToSend.append('image', image);

      const res = await fetch('http://localhost:5000/api/items/lost', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formDataToSend,
      });
      const result = await res.json();

      if (!result.success) {
        toast.error(result.message || 'Failed to submit');
        setLoading(false);
        return;
      }

      // ✅ Backend returns { success, message, lostItem } — NOT { item }
      const newItem = result.lostItem;
      setSubmittedItem(newItem);
      setSubmitted(true);
      toast.success('Lost item reported!');

      // ===== 2. Find matches using the SUBMITTED data (ad-hoc endpoint) =====
      setMatchingLoading(true);
      try {
        const matchRes = await fetch('http://localhost:5000/api/matches/find', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: formData.title,
            description: formData.description,
            category: formData.category,
            location: formData.location,
          }),
        });
        const matchData = await matchRes.json();
        if (matchData.success) {
          setMatches(matchData.matches || []);
        }
      } catch (err) {
        console.error('Match search failed:', err);
      } finally {
        setMatchingLoading(false);
      }

      setLoading(false);
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong');
      setLoading(false);
    }
  };

  // ============================================================
  // SUCCESS SCREEN (with matches)
  // ============================================================
  if (submitted) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircleIcon className="h-12 w-12 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Report Submitted!</h2>
          <p className="text-gray-600 mt-2">
            Your lost item <strong>{submittedItem?.title}</strong> has been reported.
          </p>
          <p className="text-sm text-gray-500 mt-1">
            It will appear publicly once approved by staff.
          </p>

          <div className="mt-6 flex justify-center gap-3 flex-wrap">
            <Link
              to="/my-reports"
              className="px-6 py-2 bg-green-700 hover:bg-green-800 text-white font-medium rounded-lg"
            >
              View My Reports
            </Link>
            <button
              onClick={resetForm}
              className="px-6 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium rounded-lg"
            >
              Report Another Item
            </button>
          </div>
        </div>

        {/* ===== MATCHES ===== */}
        {matchingLoading && (
          <div className="mt-6 bg-white rounded-2xl shadow-md p-6 flex items-center justify-center">
            <ArrowPathIcon className="h-5 w-5 text-green-700 animate-spin mr-2" />
            <span className="text-sm text-gray-600">Searching for potential matches...</span>
          </div>
        )}

        {!matchingLoading && matches.length > 0 && (
          <div className="mt-6">
            <PotentialMatches
              matches={matches}
              title="We found potential matches!"
            />
          </div>
        )}

        {!matchingLoading && matches.length === 0 && submitted && (
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-5 text-sm text-blue-800">
            <p className="font-medium">No matches found yet</p>
            <p className="mt-1 text-blue-700">
              We'll email you if a matching found item is reported later.
            </p>
          </div>
        )}
      </div>
    );
  }

  // ============================================================
  // FORM
  // ============================================================
  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Report Lost Item</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-4">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="input-field"
            placeholder="e.g., Black Laptop"
            required
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="input-field"
            required
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            className="input-field"
            placeholder="Describe the item in detail (color, brand, distinguishing features)..."
            required
          />
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            className="input-field"
            placeholder="e.g., Library, Lecture Hall A"
            required
          />
        </div>

        {/* Date Lost */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date Lost *</label>
          <input
            type="date"
            name="dateLost"
            value={formData.dateLost}
            onChange={handleChange}
            className="input-field"
            max={new Date().toISOString().split('T')[0]}
            required
          />
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Upload Image</label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-green-500 transition">
            {imagePreview ? (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="max-h-48 rounded-lg object-cover"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : (
              <div className="space-y-1 text-center">
                <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                  <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div className="flex text-sm text-gray-600 justify-center">
                  <label className="relative cursor-pointer bg-white rounded-md font-medium text-green-700 hover:text-green-600">
                    <span>Upload a file</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="sr-only"
                    />
                  </label>
                </div>
                <p className="text-xs text-gray-500">PNG, JPG, WEBP up to 5MB</p>
              </div>
            )}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold py-3 rounded-lg transition disabled:opacity-60"
        >
          {loading ? 'Submitting...' : 'Report Lost Item'}
        </button>
      </form>
    </div>
  );
};

export default ReportLost;