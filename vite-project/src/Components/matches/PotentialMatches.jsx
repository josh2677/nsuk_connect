import React from 'react';
import { Link } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  CheckCircleIcon,
  MapPinIcon,
  CalendarDaysIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

const PotentialMatches = ({ matches, title = 'Potential Matches', compact = false }) => {
  if (!matches || matches.length === 0) {
    return null;
  }

  const getScoreColor = (score) => {
    if (score >= 75) return 'bg-green-100 text-green-800 border-green-300';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    return 'bg-blue-100 text-blue-800 border-blue-300';
  };

  const getScoreLabel = (score) => {
    if (score >= 75) return 'Strong Match';
    if (score >= 60) return 'Good Match';
    return 'Possible Match';
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <div className="flex items-center mb-4 pb-2 border-b">
        <SparklesIcon className="h-5 w-5 text-yellow-500 mr-2" />
        <h3 className="text-sm font-bold uppercase tracking-wider">
          {title} ({matches.length})
        </h3>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Our system found {matches.length} {matches.length === 1 ? 'item' : 'items'} that may match.
        Review them below.
      </p>

      <div className={`space-y-3 ${compact ? 'max-h-96 overflow-y-auto' : ''}`}>
        {matches.map((match) => (
          <Link
            key={match.id}
            to={`/items/found/${match.id}`}
            className="block border border-gray-200 rounded-xl hover:border-green-400 hover:shadow-md transition p-3 group"
          >
            <div className="flex items-start gap-3">
              {match.imageUrl ? (
                <img
                  src={`http://localhost:5000${match.imageUrl}`}
                  alt={match.title}
                  className="h-16 w-16 object-cover rounded-lg flex-shrink-0"
                />
              ) : (
                <div className="h-16 w-16 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircleIcon className="h-8 w-8 text-green-500" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{match.title}</p>
                    <p className="text-xs text-gray-500">{match.category}</p>
                  </div>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${getScoreColor(
                      match.matchScore
                    )}`}
                  >
                    {match.matchScore}%
                  </span>
                </div>

                <div className="flex items-center text-xs text-gray-500 mt-1.5">
                  <MapPinIcon className="h-3 w-3 mr-1" />
                  <span className="truncate">{match.location || 'Unknown'}</span>
                  <span className="mx-2">·</span>
                  <CalendarDaysIcon className="h-3 w-3 mr-1" />
                  {new Date(match.dateFound || match.createdAt).toLocaleDateString()}
                </div>

                <p className="text-xs text-gray-600 mt-1 truncate">
                  {match.description}
                </p>

                {!compact && match.matchBreakdown && (
                  <div className="flex gap-1 mt-2">
                    {match.matchBreakdown.title > 0 && (
                      <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                        Title {match.matchBreakdown.title}%
                      </span>
                    )}
                    {match.matchBreakdown.description > 0 && (
                      <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                        Desc {match.matchBreakdown.description}%
                      </span>
                    )}
                    {match.matchBreakdown.category === 100 && (
                      <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                        ✓ Category
                      </span>
                    )}
                    {match.matchBreakdown.location === 100 && (
                      <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                        ✓ Location
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-2 text-xs text-green-700 font-medium group-hover:underline text-right">
              View details →
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default PotentialMatches;