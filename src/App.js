import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import TodayWeather from './pages/TodayWeather';
import RangeWeather from './pages/RangeWeather';
import { getUserLocation } from './services/weatherApi';
import './App.css';

function App() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const getLocation = async () => {
      try {
        const coords = await getUserLocation();
        setLocation(coords);
        setLoading(false);
      } catch (err) {
        setError('Unable to get your location. Please enable GPS and refresh the page.');
        setLoading(false);
      }
    };

    getLocation();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Detecting your location...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message">
          <h2>⚠️ Location Error</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/today" />} />
          <Route path="/today" element={<TodayWeather location={location} />} />
          <Route path="/range" element={<RangeWeather location={location} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;