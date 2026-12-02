import React from 'react';

const DetailRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start text-sm">
    {Icon && <Icon className="h-5 w-5 text-gray-400 mr-3 mt-0.5 flex-shrink-0" />}
    <div className="flex-1 min-w-0">
      <span className="text-gray-500 block text-xs">{label}</span>
      <span className="text-gray-900 font-medium break-words">{value}</span>
    </div>
  </div>
);

export default DetailRow;