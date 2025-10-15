import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-cream-100 to-green-800">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600 mx-auto mb-8"></div>
        <div className="bg-white bg-opacity-90 rounded-2xl p-8 shadow-xl">
          <div className="flex items-center justify-center mb-4">
            <img
              src="/logo.png"
              alt="KWS Logo"
              className="w-16 h-16 object-contain mr-4"
            />
            <h2 className="text-2xl font-bold text-gray-800">KWS Portal</h2>
          </div>
          <p className="text-lg text-gray-600">Loading...</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;