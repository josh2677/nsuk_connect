import React from 'react';
import { Link } from 'react-router-dom';

const ServiceGrid = ({ services }) => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
    {services.map((s, i) => (
      <Link
        key={i}
        to={s.href}
        className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-5 text-center"
      >
        <div className={`w-12 h-12 rounded-lg mx-auto mb-3 flex items-center justify-center ${s.color}`}>
          <s.icon className="h-6 w-6" />
        </div>
        <p className="text-sm font-semibold text-gray-800">{s.name}</p>
      </Link>
    ))}
  </div>
);

export default ServiceGrid;