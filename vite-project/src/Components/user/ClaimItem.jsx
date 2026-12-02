import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';
import { QrCodeIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ClaimItem = () => {
  const { id } = useParams();
  const { api } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [item, setItem] = useState(null);
  const [qrCode, setQrCode] = useState(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    fetchItemDetails();
  }, [id]);

  const fetchItemDetails = async () => {
    try {
      const response = await api.get(`/items/found/${id}`);
      setItem(response.data.item);
      if (response.data.item.qrCode) {
        setQrCode(response.data.item.qrCode);
      }
    } catch (error) {
      toast.error('Failed to load item details');
    }
  };

  const handleGenerateQR = async () => {
    try {
      setLoading(true);
      const response = await api.post(`/items/found/${id}/generate-qr`);
      setQrCode(response.data.qrCode);
      toast.success('QR Code generated successfully');
    } catch (error) {
      toast.error('Failed to generate QR code');
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async () => {
    if (!window.confirm('Are you sure you want to claim this item?')) return;
    
    try {
      setVerifying(true);
      await api.post(`/items/claim/${id}`);
      toast.success('Item claimed successfully!');
      navigate('/my-reports');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to claim item');
    } finally {
      setVerifying(false);
    }
  };

  if (!item) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Claim Found Item</h1>

      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
        {/* Item Details */}
        <div className="border-b border-gray-200 pb-4">
          <h2 className="text-xl font-semibold text-gray-900">{item.title}</h2>
          <p className="text-gray-600 mt-2">{item.description}</p>
          <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
            <div>
              <span className="text-gray-500">Category:</span>
              <span className="ml-2 font-medium">{item.category}</span>
            </div>
            <div>
              <span className="text-gray-500">Location:</span>
              <span className="ml-2 font-medium">{item.location}</span>
            </div>
            <div>
              <span className="text-gray-500">Date Found:</span>
              <span className="ml-2 font-medium">
                {new Date(item.dateFound).toLocaleDateString()}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Status:</span>
              <span className={`ml-2 px-2 py-0.5 text-xs font-semibold rounded-full ${
                item.status === 'claimed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
              }`}>
                {item.status}
              </span>
            </div>
          </div>
        </div>

        {/* QR Code Section */}
        <div className="border-b border-gray-200 pb-4">
          <h3 className="font-semibold text-gray-900 mb-4">QR Code Verification</h3>
          {qrCode ? (
            <div className="flex flex-col items-center">
              <img src={qrCode} alt="QR Code" className="w-48 h-48 border rounded-lg" />
              <p className="text-sm text-gray-500 mt-2">Scan this QR code to verify ownership</p>
            </div>
          ) : (
            <button
              onClick={handleGenerateQR}
              disabled={loading}
              className="btn-primary flex items-center"
            >
              <QrCodeIcon className="h-5 w-5 mr-2" />
              {loading ? 'Generating...' : 'Generate QR Code'}
            </button>
          )}
        </div>

        {/* Claim Button */}
        {item.status !== 'claimed' && qrCode && (
          <button
            onClick={handleClaim}
            disabled={verifying}
            className="w-full btn-secondary py-3 flex items-center justify-center"
          >
            <CheckCircleIcon className="h-5 w-5 mr-2" />
            {verifying ? 'Verifying...' : 'Claim This Item'}
          </button>
        )}

        {item.status === 'claimed' && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <CheckCircleIcon className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-green-700 font-semibold">This item has been claimed</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClaimItem;