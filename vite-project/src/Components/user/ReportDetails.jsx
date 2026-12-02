import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, DocumentTextIcon, MapPinIcon, CalendarIcon, UserIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ReportDetail = () => {
  const { id } = useParams();
  const { api } = useAuth();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [id]);

  const fetchReport = async () => {
    try {
      const response = await api.get(`/reports/${id}`);
      setReport(response.data.report);
    } catch (error) {
      toast.error('Failed to load report');
      navigate('/my-reports');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!report) {
    return <div className="text-center py-12">Report not found</div>;
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Link to="/my-reports" className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6">
        <ArrowLeftIcon className="h-5 w-5 mr-2" />
        Back to My Reports
      </Link>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
            report.type === 'lost' ? 'bg-red-100 text-red-800' :
            report.type === 'found' ? 'bg-green-100 text-green-800' :
            'bg-yellow-100 text-yellow-800'
          }`}>
            {report.type.charAt(0).toUpperCase() + report.type.slice(1)}
          </span>
          <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
            report.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
            report.status === 'approved' ? 'bg-green-100 text-green-800' :
            report.status === 'resolved' ? 'bg-blue-100 text-blue-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {report.status}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900">{report.title}</h1>
        <p className="text-gray-600 mt-4">{report.description}</p>

        <div className="grid grid-cols-2 gap-4 mt-6 p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="text-sm text-gray-500">Location</p>
            <p className="font-medium flex items-center">
              <MapPinIcon className="h-4 w-4 mr-1 text-gray-400" />
              {report.location}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Date</p>
            <p className="font-medium flex items-center">
              <CalendarIcon className="h-4 w-4 mr-1 text-gray-400" />
              {new Date(report.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Reported By</p>
            <p className="font-medium flex items-center">
              <UserIcon className="h-4 w-4 mr-1 text-gray-400" />
              {report.reportedBy?.name || 'Unknown'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Category</p>
            <p className="font-medium">{report.category}</p>
          </div>
        </div>

        {report.imageUrl && (
          <div className="mt-6">
            <p className="text-sm text-gray-500 mb-2">Image</p>
            <img src={report.imageUrl} alt={report.title} className="max-h-96 rounded-lg border border-gray-200" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportDetail;