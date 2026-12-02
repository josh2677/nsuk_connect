import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { EyeIcon, PhotoIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const MyReports = () => {
  const { api } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [lostRes, foundRes, complaintRes] = await Promise.all([
        api.get('/items/lost?status=all'),
        api.get('/items/found?status=all'),
        api.get('/complaints/my'),
      ]);

      const allReports = [
        ...lostRes.data.items.map(item => ({ ...item, type: 'lost' })),
        ...foundRes.data.items.map(item => ({ ...item, type: 'found' })),
        ...complaintRes.data.complaints.map(item => ({ ...item, type: 'complaint' })),
      ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      setReports(allReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const [matches, setMatches] = useState({});

const findMatches = async (reportId, type) => {
  try {
    const response = await api.get(`/items/matches/${reportId}`);
    setMatches(prev => ({ ...prev, [reportId]: response.data.matches }));
  } catch (error) {
    console.error('Error finding matches:', error);
  }
};

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      resolved: 'bg-blue-100 text-blue-800',
      claimed: 'bg-purple-100 text-purple-800',
      closed: 'bg-gray-100 text-gray-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getTypeColor = (type) => {
    const colors = {
      lost: 'bg-red-100 text-red-800',
      found: 'bg-green-100 text-green-800',
      complaint: 'bg-yellow-100 text-yellow-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">My Reports</h1>

      {reports.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-gray-100 rounded-full p-6">
              <PhotoIcon className="h-12 w-12 text-gray-400" />
            </div>
          </div>
          <p className="text-gray-500 text-lg">You haven't submitted any reports yet</p>
          <p className="text-gray-400 text-sm mt-1">Start by reporting a lost or found item</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/report-lost" className="btn-primary">Report Lost</Link>
            <Link to="/report-found" className="btn-secondary">Report Found</Link>
            <Link to="/submit-complaint" className="btn-primary">Submit Complaint</Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report._id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1">
                  {/* Tags */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(report.type)}`}>
                      {report.type.charAt(0).toUpperCase() + report.type.slice(1)}
                    </span>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(report.status)}`}>
                      {report.status || 'Pending'}
                    </span>
                    {report.priority && (
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        report.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                        report.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                        report.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {report.priority}
                      </span>
                    )}
                  </div>

                  {/* Title & Description */}
                  <h3 className="font-semibold text-gray-900 mt-2 text-lg">{report.title}</h3>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">{report.description}</p>
                  
                  {/* Location & Date */}
                  <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500">
                    <span>📍 {report.location}</span>
                    <span>📅 {new Date(report.createdAt).toLocaleDateString()}</span>
                    <span>🕐 {new Date(report.createdAt).toLocaleTimeString()}</span>
                  </div>

                {report.type === 'lost' && (
                  <button
                    onClick={() => findMatches(report._id, 'lost')}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Find Matches
                  </button>
                )}
                {matches[report._id] && matches[report._id].length > 0 && (
                  <div className="mt-2 p-3 bg-green-50 rounded-lg">
                    <p className="text-sm font-medium text-green-800">
                      Found {matches[report._id].length} potential matches!
                    </p>
                  </div>
                )}

                  {/* Image Preview */}
                  {report.imageUrl && (
                    <div className="mt-3">
                      <img
                        src={report.imageUrl}
                        alt={report.title}
                        className="h-32 w-32 object-cover rounded-lg border border-gray-200"
                      />
                    </div>
                  )}
                </div>

                {/* View Details Button */}
                <Link
                  to={`/reports/${report._id}`}
                  className="flex-shrink-0 p-3 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200 self-start"
                >
                  <EyeIcon className="h-5 w-5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReports;