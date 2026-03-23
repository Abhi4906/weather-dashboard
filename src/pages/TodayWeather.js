import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import WeatherCard from '../components/WeatherCard';
import ChartBlock from '../components/ChartBlock';
import Loader from '../components/Loader';
import { fetchCurrentWeather } from '../services/weatherApi';
import '../styles/main.css';

const TodayWeather = ({ location }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [temperatureUnit, setTemperatureUnit] = useState('celsius');

  useEffect(() => {
    const loadWeather = async () => {
      setLoading(true);
      try {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const data = await fetchCurrentWeather(location.lat, location.lon, dateStr);
        setWeatherData(data);
      } catch (error) {
        console.error('Error loading weather:', error);
      } finally {
        setLoading(false);
      }
    };

    loadWeather();
  }, [location, selectedDate]);

  const convertTemp = (temp) => {
    if (!temp || typeof temp !== 'number') return null;
    if (temperatureUnit === 'fahrenheit') {
      return (temp * 9/5) + 32;
    }
    return temp;
  };

  if (loading) return <Loader />;
  if (!weatherData) return <div className="error-message">No data available</div>;

  const formatTime = (timeStr) => {
    if (!timeStr) return 'N/A';
    try {
      return format(new Date(timeStr), 'hh:mm a');
    } catch (e) {
      return 'N/A';
    }
  };

  // Safely create hourly data
  const hourlyData = weatherData.hourly?.time?.map((time, index) => ({
    time: time ? format(new Date(time), 'HH:00') : 'N/A',
    temperature: weatherData.hourly.temperature?.[index] ? convertTemp(weatherData.hourly.temperature[index]) : null,
    relativeHumidity: weatherData.hourly.relativeHumidity?.[index] || null,
    precipitation: weatherData.hourly.precipitation?.[index] || null,
    windSpeed: weatherData.hourly.windSpeed?.[index] || null,
    visibility: weatherData.hourly.visibility?.[index] || null,
    pm10: weatherData.hourly.pm10?.[index] || null,
    pm25: weatherData.hourly.pm25?.[index] || null
  })).slice(0, 24) || [];

  return (
    <div className="page-container">
      <div className="date-selector">
        <label>Select Date: </label>
        <DatePicker
          selected={selectedDate}
          onChange={(date) => setSelectedDate(date)}
          maxDate={new Date()}
          dateFormat="MMMM d, yyyy"
          className="date-picker"
        />
      </div>

      <div className="temperature-toggle">
        <button 
          className={temperatureUnit === 'celsius' ? 'active' : ''}
          onClick={() => setTemperatureUnit('celsius')}
        >
          °C
        </button>
        <button 
          className={temperatureUnit === 'fahrenheit' ? 'active' : ''}
          onClick={() => setTemperatureUnit('fahrenheit')}
        >
          °F
        </button>
      </div>

      <div className="weather-section">
        <h2>Current Weather Conditions</h2>
        <div className="weather-grid">
          <WeatherCard 
            title="Temperature" 
            value={convertTemp(weatherData.current?.temperature)} 
            unit={temperatureUnit === 'celsius' ? '°C' : '°F'}
            icon="🌡️"
          />
          <WeatherCard 
            title="Min Temperature" 
            value={convertTemp(weatherData.current?.temperatureMin)} 
            unit={temperatureUnit === 'celsius' ? '°C' : '°F'}
            icon="📉"
          />
          <WeatherCard 
            title="Max Temperature" 
            value={convertTemp(weatherData.current?.temperatureMax)} 
            unit={temperatureUnit === 'celsius' ? '°C' : '°F'}
            icon="📈"
          />
          <WeatherCard 
            title="Precipitation" 
            value={weatherData.current?.precipitation} 
            unit="mm"
            icon="🌧️"
          />
          <WeatherCard 
            title="Sunrise" 
            value={formatTime(weatherData.current?.sunrise)} 
            icon="🌅"
          />
          <WeatherCard 
            title="Sunset" 
            value={formatTime(weatherData.current?.sunset)} 
            icon="🌇"
          />
          <WeatherCard 
            title="Max Wind Speed" 
            value={weatherData.current?.windSpeedMax} 
            unit="km/h"
            icon="💨"
          />
          <WeatherCard 
            title="Relative Humidity" 
            value={weatherData.current?.relativeHumidity} 
            unit="%"
            icon="💧"
          />
          <WeatherCard 
            title="UV Index" 
            value={weatherData.current?.uvIndex} 
            icon="☀️"
          />
          <WeatherCard 
            title="Precipitation Probability" 
            value={weatherData.current?.precipitationProbabilityMax} 
            unit="%"
            icon="🎲"
          />
        </div>

        <h2>Air Quality Metrics</h2>
        <div className="weather-grid">
          <WeatherCard title="Air Quality Index" value={weatherData.airQuality?.aqi} icon="🌫️" />
          <WeatherCard title="PM10" value={weatherData.airQuality?.pm10} unit="µg/m³" icon="🔬" />
          <WeatherCard title="PM2.5" value={weatherData.airQuality?.pm25} unit="µg/m³" icon="🔬" />
          <WeatherCard title="CO" value={weatherData.airQuality?.co} unit="µg/m³" icon="💨" />
          <WeatherCard title="CO₂" value={weatherData.airQuality?.co2} unit="µg/m³" icon="🌫️" />
          <WeatherCard title="NO₂" value={weatherData.airQuality?.no2} unit="µg/m³" icon="⚠️" />
          <WeatherCard title="SO₂" value={weatherData.airQuality?.so2} unit="µg/m³" icon="⚠️" />
        </div>

        <h2>Hourly Forecast</h2>
        {hourlyData.length > 0 && (
          <>
            <ChartBlock 
              title="Temperature Trends"
              data={hourlyData}
              dataKeys={[{ name: 'temperature', label: `Temperature (${temperatureUnit === 'celsius' ? '°C' : '°F'})` }]}
              xAxisKey="time"
              type="line"
              colors={['#f39c12']}
            />

            <ChartBlock 
              title="Relative Humidity"
              data={hourlyData}
              dataKeys={[{ name: 'relativeHumidity', label: 'Humidity (%)' }]}
              xAxisKey="time"
              type="line"
              colors={['#3498db']}
            />

            <ChartBlock 
              title="Precipitation"
              data={hourlyData}
              dataKeys={[{ name: 'precipitation', label: 'Precipitation (mm)' }]}
              xAxisKey="time"
              type="bar"
              colors={['#2980b9']}
            />

            <ChartBlock 
              title="Visibility"
              data={hourlyData}
              dataKeys={[{ name: 'visibility', label: 'Visibility (km)' }]}
              xAxisKey="time"
              type="line"
              colors={['#2ecc71']}
            />

            <ChartBlock 
              title="Wind Speed"
              data={hourlyData}
              dataKeys={[{ name: 'windSpeed', label: 'Wind Speed (km/h)' }]}
              xAxisKey="time"
              type="line"
              colors={['#e67e22']}
            />

            <ChartBlock 
              title="PM10 & PM2.5 Levels"
              data={hourlyData}
              dataKeys={[
                { name: 'pm10', label: 'PM10 (µg/m³)' },
                { name: 'pm25', label: 'PM2.5 (µg/m³)' }
              ]}
              xAxisKey="time"
              type="line"
              colors={['#e74c3c', '#c0392b']}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default TodayWeather;