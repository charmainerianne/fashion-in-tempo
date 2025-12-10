import React from 'react';

const OutfitCard = ({ outfit, note }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-shadow duration-300">
      <div className="p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">
          ✨ Recommendation
        </h3>
        
        {/* List of Clothing Items */}
        <ul className="space-y-2 mb-4">
          {outfit.map((item, index) => (
            <li key={index} className="flex items-center text-gray-700">
              <span className="w-2 h-2 bg-indigo-500 rounded-full mr-2"></span>
              {item}
            </li>
          ))}
        </ul>

        {/* AI Note */}
        <div className="bg-indigo-50 p-3 rounded-lg">
          <p className="text-sm text-indigo-800 italic">
            " {note} "
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {rationale && (
            <div className="text-sm text-gray-600">
              <span className="font-bold text-gray-800 block"> Why this works:</span>
              {rationale}
            </div>
          )}
          {scent && (
            <div className="text-sm text-gray-600">
              <span className="font-bold text-gray-800 block"> Scent Pairing:</span>
              {scent}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OutfitCard;