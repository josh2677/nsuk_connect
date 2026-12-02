import React from 'react';

const StatCard = ({ label, value, color = 'blue' }) => {
  // Map the color string to actual Tailwind classes
  const colorMap = {
    red: 'text-red-600 bg-red-50',
    green: 'text-green-600 bg-green-50',
    blue: 'text-blue-600 bg-blue-50',
    yellow: 'text-yellow-600 bg-yellow-50',
    purple: 'text-purple-600 bg-purple-50',
    gray: 'text-gray-600 bg-gray-50',
  };

  const iconColor = colorMap[color] || colorMap.blue;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconColor}`}>
        {/* Simple placeholder icon circle if no icon is passed */}
        <div className="w-5 h-5 rounded-sm bg-current opacity-70"></div>
      </div>
    </div>
  );
};

export default StatCard;