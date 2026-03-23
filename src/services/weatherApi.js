import axios from 'axios';

const BASE_URL = 'https://archive-api.open-meteo.com/v1/archive';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const AIR_QUALITY_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

export const getUserLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
    } else {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lon: position.coords.longitude
          });
        },
        (error) => {
          reject(new Error('Unable to retrieve your location'));
        },
        { timeout: 10000, enableHighAccuracy: true }
      );
    }
  });
};

export const fetchCurrentWeather = async (lat, lon, date) => {
  try {
    const [weatherResponse, airQualityResponse] = await Promise.all([
      axios.get(FORECAST_URL, {
        params: {
          latitude: lat,
          longitude: lon,
          hourly: 'temperature_2m,relativehumidity_2m,precipitation,precipitation_probability,windspeed_10m,winddirection_10m,visibility',
          daily: 'temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,windspeed_10m_max',
          timezone: 'auto',
          start_date: date,
          end_date: date
        }
      }),
      axios.get(AIR_QUALITY_URL, {
        params: {
          latitude: lat,
          longitude: lon,
          hourly: 'pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,us_aqi',
          timezone: 'auto',
          start_date: date,
          end_date: date
        }
      }).catch(() => ({ data: { hourly: {} } })) // Fallback if air quality fails
    ]);

    const weatherData = weatherResponse.data;
    const airData = airQualityResponse.data;

    const currentHour = new Date().getHours();
    const hourlyData = weatherData.hourly || {};
    const currentIndex = Math.min(currentHour, (hourlyData.time?.length || 0) - 1);

    return {
      current: {
        temperature: hourlyData.temperature_2m?.[currentIndex],
        relativeHumidity: hourlyData.relativehumidity_2m?.[currentIndex],
        precipitation: hourlyData.precipitation?.[currentIndex],
        windSpeed: hourlyData.windspeed_10m?.[currentIndex],
        visibility: hourlyData.visibility?.[currentIndex] ? hourlyData.visibility[currentIndex] / 1000 : null,
        uvIndex: weatherData.daily?.uv_index_max?.[0],
        precipitationProbabilityMax: weatherData.daily?.precipitation_probability_max?.[0],
        sunrise: weatherData.daily?.sunrise?.[0],
        sunset: weatherData.daily?.sunset?.[0],
        temperatureMax: weatherData.daily?.temperature_2m_max?.[0],
        temperatureMin: weatherData.daily?.temperature_2m_min?.[0],
        windSpeedMax: weatherData.daily?.windspeed_10m_max?.[0]
      },
      airQuality: {
        aqi: airData.hourly?.us_aqi?.[currentIndex],
        pm10: airData.hourly?.pm10?.[currentIndex],
        pm25: airData.hourly?.pm2_5?.[currentIndex],
        co: airData.hourly?.carbon_monoxide?.[currentIndex],
        co2: airData.hourly?.carbon_dioxide?.[currentIndex],
        no2: airData.hourly?.nitrogen_dioxide?.[currentIndex],
        so2: airData.hourly?.sulphur_dioxide?.[currentIndex]
      },
      hourly: {
        time: hourlyData.time || [],
        temperature: hourlyData.temperature_2m || [],
        relativeHumidity: hourlyData.relativehumidity_2m || [],
        precipitation: hourlyData.precipitation || [],
        windSpeed: hourlyData.windspeed_10m || [],
        visibility: hourlyData.visibility ? hourlyData.visibility.map(v => v / 1000) : [],
        pm10: airData.hourly?.pm10 || [],
        pm25: airData.hourly?.pm2_5 || []
      }
    };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    throw error;
  }
};

export const fetchHistoricalWeather = async (lat, lon, startDate, endDate) => {
  try {
    const [weatherResponse, airQualityResponse] = await Promise.all([
      axios.get(BASE_URL, {
        params: {
          latitude: lat,
          longitude: lon,
          daily: 'temperature_2m_max,temperature_2m_min,temperature_2m_mean,sunrise,sunset,precipitation_sum,windspeed_10m_max,winddirection_10m_dominant',
          timezone: 'auto',
          start_date: startDate,
          end_date: endDate
        }
      }),
      axios.get(AIR_QUALITY_URL, {
        params: {
          latitude: lat,
          longitude: lon,
          daily: 'pm10,pm2_5',
          timezone: 'auto',
          start_date: startDate,
          end_date: endDate
        }
      }).catch(() => ({ data: { daily: {} } }))
    ]);

    const weatherData = weatherResponse.data;
    const airData = airQualityResponse.data;

    return {
      dates: weatherData.daily?.time || [],
      temperature: {
        max: weatherData.daily?.temperature_2m_max || [],
        min: weatherData.daily?.temperature_2m_min || [],
        mean: weatherData.daily?.temperature_2m_mean || []
      },
      sunCycle: {
        sunrise: weatherData.daily?.sunrise || [],
        sunset: weatherData.daily?.sunset || []
      },
      precipitation: weatherData.daily?.precipitation_sum || [],
      wind: {
        maxSpeed: weatherData.daily?.windspeed_10m_max || [],
        dominantDirection: weatherData.daily?.winddirection_10m_dominant || []
      },
      airQuality: {
        pm10: airData.daily?.pm10 || [],
        pm25: airData.daily?.pm2_5 || []
      }
    };
  } catch (error) {
    console.error('Error fetching historical weather:', error);
    throw error;
  }
};