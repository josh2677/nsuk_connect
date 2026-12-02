import React from 'react';
import NotificationBell from '../NotificationBell';

const DashboardBanner = ({ greeting, firstName, subtitle, role }) => (
  <div className="bg-gray-50 border-b border-gray-200">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              {greeting}, {firstName}!
            </h1>
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
              2025/2026 Session
            </span>
          </div>
          <p className="text-sm text-gray-500">{subtitle}</p>
        </div>
        <div className="flex items-center space-x-4 self-end md:self-auto">
          <NotificationBell />
          <div className="h-10 w-10 rounded-full bg-green-600 flex items-center justify-center text-white font-bold text-lg">
            {firstName.charAt(0)}
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default DashboardBanner;