import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { subYears, format, differenceInDays } from 'date-fns';
import ChartBlock from '../components/ChartBlock';
import Loader from '../components/Loader';
import { fetchHistoricalWeather } from '../services/weatherApi';
import '../styles/main.css';

const RangeWeather = ({ location }) => {
  const [startDate, setStartDate] = useState(subYears(new Date(), 1));
  const [endDate, setEndDate] = useState(new Date());
  const [historicalData, setHistoricalData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadHistoricalData = async () => {
      const daysDiff = differenceInDays(endDate, startDate);
      if (daysDiff > 730) {
        setError('Date range cannot exceed 2 years (730 days)');
        return;
      }
      if (daysDiff < 0) {
        setError('End date must be after start date');
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const startStr = format(startDate, 'yyyy-MM-dd');
        const endStr = format(endDate, 'yyyy-MM-dd');
        const data = await fetchHistoricalWeather(location.lat, location.lon, startStr, endStr);
        setHistoricalData(data);
      } catch (error) {
        console.error('Error loading historical data:', error);
        setError('Failed to load historical data');
      } finally {
        setLoading(false);
      }
    };

    if (startDate && endDate) {
      loadHistoricalData();
    }
  }, [location, startDate, endDate]);

  if (loading) return <Loader />;

  const formatChartData = () => {
    if (!historicalData) return [];

    return historicalData.dates.map((date, index) => ({
      date: format(new Date(date), 'MMM dd, yyyy'),
      temperatureMax: historicalData.temperature.max[index],
      temperatureMin: historicalData.temperature.min[index],
      temperatureMean: historicalData.temperature.mean[index],
      sunrise: historicalData.sunCycle.sunrise[index] ? 
        format(new Date(historicalData.sunCycle.sunrise[index]), 'HH:mm') : 'N/A',
      sunset: historicalData.sunCycle.sunset[index] ? 
        format(new Date(historicalData.sunCycle.sunset[index]), 'HH:mm') : 'N/A',
      precipitation: historicalData.precipitation[index],
      windSpeedMax: historicalData.wind.maxSpeed[index],
      windDirection: historicalData.wind.dominantDirection[index],
      pm10: historicalData.airQuality.pm10[index],
      pm25: historicalData.airQuality.pm25[index]
    }));
  };

  const chartData = formatChartData();

  return (
    <div className="page-container">
      <div className="date-range-selector">
        <div className="date-input-group">
          <label>Start Date: </label>
          <DatePicker
            selected={startDate}
            onChange={(date) => setStartDate(date)}
            maxDate={endDate}
            minDate={subYears(endDate, 2)}
            dateFormat="MMMM d, yyyy"
            className="date-picker"
          />
        </div>
        <div className="date-input-group">
          <label>End Date: </label>
          <DatePicker
            selected={endDate}
            onChange={(date) => setEndDate(date)}
            minDate={startDate}
            maxDate={new Date()}
            dateFormat="MMMM d, yyyy"
            className="date-picker"
          />
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {historicalData && chartData.length > 0 && (
        <div className="historical-charts">
          <h2>Historical Weather Analysis</h2>
          <p className="date-range-info">
            Showing data from {format(startDate, 'MMMM d, yyyy')} to {format(endDate, 'MMMM d, yyyy')}
          </p>

          <ChartBlock 
            title="Temperature Trends (Mean, Max & Min)"
            data={chartData}
            dataKeys={[
              { name: 'temperatureMean', label: 'Mean Temperature (°C)' },
              { name: 'temperatureMax', label: 'Max Temperature (°C)' },
              { name: 'temperatureMin', label: 'Min Temperature (°C)' }
            ]}
            xAxisKey="date"
            type="line"
            colors={['#3498db', '#e74c3c', '#2ecc71']}
          />

          <ChartBlock 
            title="Sunrise & Sunset Times (IST)"
            data={chartData}
            dataKeys={[
              { name: 'sunrise', label: 'Sunrise (IST)' },
              { name: 'sunset', label: 'Sunset (IST)' }
            ]}
            xAxisKey="date"
            type="line"
            colors={['#f39c12', '#e67e22']}
          />

          <ChartBlock 
            title="Total Precipitation"
            data={chartData}
            dataKeys={[{ name: 'precipitation', label: 'Precipitation (mm)' }]}
            xAxisKey="date"
            type="bar"
            colors={['#2980b9']}
          />

          <ChartBlock 
            title="Wind Analysis"
            data={chartData}
            dataKeys={[
              { name: 'windSpeedMax', label: 'Max Wind Speed (km/h)' },
              { name: 'windDirection', label: 'Dominant Wind Direction (°)' }
            ]}
            xAxisKey="date"
            type="line"
            colors={['#16a085', '#27ae60']}
          />

          <ChartBlock 
            title="Air Quality Trends"
            data={chartData}
            dataKeys={[
              { name: 'pm10', label: 'PM10 (µg/m³)' },
              { name: 'pm25', label: 'PM2.5 (µg/m³)' }
            ]}
            xAxisKey="date"
            type="line"
            colors={['#e74c3c', '#c0392b']}
          />
        </div>
      )}
    </div>
  );
};

export default RangeWeather;