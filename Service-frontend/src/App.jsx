import React, { useState, useEffect, useCallback } from 'react';

// --- Configuration ---
// The full URL of your Flask API backend.
// Change this if your backend is running on a different host or port.
const API_URL = 'http://127.0.0.1:5000/api/services';

// How often to automatically refresh the data, in milliseconds.
const REFRESH_INTERVAL = 5000; // 5 seconds

// --- Helper Components ---

// A simple loading spinner component
const Spinner = () => (
  <div className="flex justify-center items-center h-64">
    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-500"></div>
  </div>
);

// Component to display an error message
const ErrorDisplay = ({ message, onRetry }) => (
  <div className="text-center p-8 bg-red-900/50 rounded-lg shadow-lg">
    <h3 className="text-2xl text-red-400 font-bold mb-2">Connection Failed</h3>
    <p className="text-red-300 mb-4">Could not connect to the backend service.</p>
    <p className="text-xs text-gray-400 mb-6">Error: {message}</p>
    <button
      onClick={onRetry}
      className="bg-red-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-600 transition-colors duration-300"
    >
      Retry
    </button>
  </div>
);

// Component to render the status with a colored badge
const StatusBadge = ({ status }) => {
  const statusStyles = {
    running: 'bg-green-500/20 text-green-400',
    stopped: 'bg-red-500/20 text-red-400',
    starting: 'bg-yellow-500/20 text-yellow-400',
    stopping: 'bg-orange-500/20 text-orange-400',
    paused: 'bg-blue-500/20 text-blue-400',
  };

  // Fallback style for any unknown statuses
  const defaultStyle = 'bg-gray-500/20 text-gray-400';
  const style = statusStyles[status.toLowerCase()] || defaultStyle;

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold leading-tight ${style}`}>
      {status}
    </span>
  );
};


// Component for an individual service card
const ServiceCard = ({ service }) => (
  <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-lg shadow-lg p-4 flex flex-col justify-between hover:bg-gray-700/50 transition-colors duration-200">
    <div>
      <h3 className="font-bold text-lg text-gray-100 truncate" title={service.display_name}>
        {service.display_name}
      </h3>
      <p className="text-sm text-gray-400 mb-3 truncate" title={service.name}>
        {service.name}
      </p>
    </div>
    <div className="text-right">
      <StatusBadge status={service.status} />
    </div>
  </div>
);


// --- Main App Component ---

function App() {
  // State to hold the list of services
  const [services, setServices] = useState([]);
  // State to manage loading status
  const [isLoading, setIsLoading] = useState(true);
  // State to hold any potential error messages
  const [error, setError] = useState(null);
  // State to show the last updated time
  const [lastUpdated, setLastUpdated] = useState(null);

  // Function to fetch data from the API
  const fetchServices = useCallback(async () => {
    setIsLoading(true);
    setError(null); // Clear previous errors on a new fetch
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const data = await response.json();
      setServices(data);
      setLastUpdated(new Date());
    } catch (e) {
      console.error("Failed to fetch services:", e);
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  }, []); // useCallback ensures this function doesn't get recreated on every render

  // useEffect to fetch data on initial component mount
  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  // useEffect to set up the auto-refresh interval
  useEffect(() => {
    const intervalId = setInterval(fetchServices, REFRESH_INTERVAL);
    
    // Cleanup function to clear the interval when the component unmounts
    return () => clearInterval(intervalId);
  }, [fetchServices]);

  // Main render logic
  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto">
        
        {/* Header Section */}
        <header className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold text-cyan-400">Service Dashboard</h1>
              <p className="text-gray-400">Live status of Windows services on the host machine.</p>
            </div>
            <div className="flex items-center gap-4">
              {lastUpdated && !error && (
                <div className="text-right text-sm text-gray-500">
                   Last updated: {lastUpdated.toLocaleTimeString()}
                </div>
              )}
              <button
                onClick={fetchServices}
                disabled={isLoading}
                className="bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-cyan-600 transition-colors duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M4 4l16 16" />
                </svg>
                {isLoading ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
          </div>
        </header>

        {/* Content Section */}
        <main>
          {error && <ErrorDisplay message={error} onRetry={fetchServices} />}
          
          {isLoading && services.length === 0 && !error && <Spinner />}

          {!isLoading && !error && services.length === 0 && (
             <div className="text-center p-8 bg-gray-800 rounded-lg">
                <h3 className="text-2xl text-gray-300 font-bold">No Services Found</h3>
                <p className="text-gray-500">The backend returned an empty list of services.</p>
             </div>
          )}

          {!error && services.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {services.map(service => (
                <ServiceCard key={service.name} service={service} />
              ))}
            </div>
          )}
        </main>

      </div>
    </div>
  );
}

export default App;
