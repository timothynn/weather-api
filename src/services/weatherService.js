const axios = require('axios');
const WeatherData = require('../models/WeatherData');
const logger = require('../utils/logger');

class WeatherService {
  constructor() {
    this.apiKey = process.env.WEATHER_API_KEY;
    this.baseUrl = process.env.WEATHER_API_BASE_URL || 'https://api.openweathermap.org/data/2.5';
    this.cacheTimeout = 10 * 60 * 1000; // 10 minutes in milliseconds
  }

  async getCurrentWeather(lat, lon, city = null) {
    try {
      // Check cache first
      const cachedWeather = await this.getCachedWeather(lat, lon);
      if (cachedWeather) {
        logger.info(`Returning cached weather data for ${lat}, ${lon}`);
        return this.formatWeatherData(cachedWeather);
      }

      // Fetch from external API
      const url = `${this.baseUrl}/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`;
      const response = await axios.get(url);
      
      const weatherData = this.processWeatherResponse(response.data, lat, lon, city);
      
      // Cache the data
      await this.cacheWeatherData(weatherData);
      
      logger.info(`Fetched fresh weather data for ${lat}, ${lon}`);
      return this.formatWeatherData(weatherData);
      
    } catch (error) {
      logger.error('Error fetching weather data:', error.message);
      throw new Error('Failed to fetch weather data');
    }
  }

  async getCurrentWeatherByCity(city) {
    try {
      // Check cache first by city name
      const cachedWeather = await this.getCachedWeatherByCity(city);
      if (cachedWeather) {
        logger.info(`Returning cached weather data for city: ${city}`);
        return this.formatWeatherData(cachedWeather);
      }

      // Fetch from external API
      const url = `${this.baseUrl}/weather?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric`;
      const response = await axios.get(url);
      
      const weatherData = this.processWeatherResponse(
        response.data, 
        response.data.coord.lat, 
        response.data.coord.lon, 
        city
      );
      
      // Cache the data
      await this.cacheWeatherData(weatherData);
      
      logger.info(`Fetched fresh weather data for city: ${city}`);
      return this.formatWeatherData(weatherData);
      
    } catch (error) {
      logger.error(`Error fetching weather data for city ${city}:`, error.message);
      throw new Error(`Failed to fetch weather data for city: ${city}`);
    }
  }

  async getForecast(lat, lon) {
    try {
      const url = `${this.baseUrl}/forecast?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`;
      const response = await axios.get(url);
      
      return this.processForecastResponse(response.data);
      
    } catch (error) {
      logger.error('Error fetching forecast data:', error.message);
      throw new Error('Failed to fetch forecast data');
    }
  }

  async getCachedWeather(lat, lon) {
    const now = new Date();
    return await WeatherData.findOne({
      'location.latitude': { $gte: lat - 0.01, $lte: lat + 0.01 },
      'location.longitude': { $gte: lon - 0.01, $lte: lon + 0.01 },
      cached_until: { $gt: now }
    }).sort({ timestamp: -1 });
  }

  async getCachedWeatherByCity(city) {
    const now = new Date();
    return await WeatherData.findOne({
      'location.city': new RegExp(city, 'i'),
      cached_until: { $gt: now }
    }).sort({ timestamp: -1 });
  }

  async cacheWeatherData(weatherData) {
    try {
      const weather = new WeatherData(weatherData);
      await weather.save();
      logger.debug('Weather data cached successfully');
    } catch (error) {
      logger.error('Error caching weather data:', error.message);
    }
  }

  processWeatherResponse(data, lat, lon, city = null) {
    const cachedUntil = new Date(Date.now() + this.cacheTimeout);
    
    return {
      location: {
        latitude: lat,
        longitude: lon,
        city: city || data.name,
        country: data.sys.country
      },
      weather: {
        temperature: Math.round(data.main.temp * 10) / 10,
        feels_like: Math.round(data.main.feels_like * 10) / 10,
        humidity: data.main.humidity,
        pressure: data.main.pressure,
        visibility: data.visibility,
        wind: {
          speed: data.wind.speed,
          direction: data.wind.deg,
          gust: data.wind.gust || null
        },
        clouds: data.clouds.all,
        weather_condition: {
          main: data.weather[0].main,
          description: data.weather[0].description,
          icon: data.weather[0].icon
        }
      },
      cached_until: cachedUntil
    };
  }

  processForecastResponse(data) {
    return {
      location: {
        latitude: data.city.coord.lat,
        longitude: data.city.coord.lon,
        city: data.city.name,
        country: data.city.country
      },
      forecast: data.list.map(item => ({
        datetime: new Date(item.dt * 1000),
        temperature: {
          current: Math.round(item.main.temp * 10) / 10,
          min: Math.round(item.main.temp_min * 10) / 10,
          max: Math.round(item.main.temp_max * 10) / 10,
          feels_like: Math.round(item.main.feels_like * 10) / 10
        },
        humidity: item.main.humidity,
        pressure: item.main.pressure,
        wind: {
          speed: item.wind.speed,
          direction: item.wind.deg,
          gust: item.wind.gust || null
        },
        clouds: item.clouds.all,
        weather_condition: {
          main: item.weather[0].main,
          description: item.weather[0].description,
          icon: item.weather[0].icon
        },
        pop: item.pop || 0 // Probability of precipitation
      }))
    };
  }

  formatWeatherData(weatherData) {
    return {
      location: weatherData.location,
      weather: weatherData.weather,
      timestamp: weatherData.timestamp || weatherData.updatedAt,
      source: weatherData.source || 'OpenWeatherMap',
      cached: !!weatherData._id
    };
  }
}

module.exports = new WeatherService();