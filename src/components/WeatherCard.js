import React from 'react';

const WeatherCard = ({ title, value, unit, icon }) => {
  // Function to format the value safely
  const formatValue = (val) => {
    if (val === undefined || val === null || val === 'N/A') {
      return 'N/A';
    }
    if (typeof val === 'number') {
      return val.toFixed(1);
    }
    if (typeof val === 'string' && !isNaN(parseFloat(val))) {
      return parseFloat(val).toFixed(1);
    }
    return val;
  };

  const displayValue = formatValue(value);

  return (
    <div className="weather-card">
      <div className="card-icon">{icon}</div>
      <div className="card-content">
        <h3 className="card-title">{title}</h3>
        <p className="card-value">
          {displayValue}
          {unit && displayValue !== 'N/A' && <span className="card-unit">{unit}</span>}
        </p>
      </div>
    </div>
  );
};

export default WeatherCard;