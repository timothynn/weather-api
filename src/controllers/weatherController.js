const weatherService = require('../services/weatherService');
const { validationResult } = require('express-validator');
const logger = require('../utils/logger');

class WeatherController {
  async getCurrentWeather(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { lat, lon } = req.params;
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lon);

      const weatherData = await weatherService.getCurrentWeather(latitude, longitude);
      
      res.json({
        success: true,
        data: weatherData
      });
      
    } catch (error) {
      logger.error('Error in getCurrentWeather:', error.message);
      next(error);
    }
  }

  async getCurrentWeatherByCity(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { city } = req.params;
      const weatherData = await weatherService.getCurrentWeatherByCity(city);
      
      res.json({
        success: true,
        data: weatherData
      });
      
    } catch (error) {
      logger.error(`Error in getCurrentWeatherByCity for ${req.params.city}:`, error.message);
      next(error);
    }
  }

  async getForecast(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { lat, lon } = req.params;
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lon);

      const forecastData = await weatherService.getForecast(latitude, longitude);
      
      res.json({
        success: true,
        data: forecastData
      });
      
    } catch (error) {
      logger.error('Error in getForecast:', error.message);
      next(error);
    }
  }

  async getWeatherHistory(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { lat, lon } = req.params;
      const { days = 7 } = req.query;
      
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lon);
      const daysBack = parseInt(days);

      // Get historical data from cache (last X days)
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - daysBack);

      const WeatherData = require('../models/WeatherData');
      const historicalData = await WeatherData.find({
        'location.latitude': { $gte: latitude - 0.01, $lte: latitude + 0.01 },
        'location.longitude': { $gte: longitude - 0.01, $lte: longitude + 0.01 },
        timestamp: { $gte: startDate }
      }).sort({ timestamp: -1 }).limit(100);

      res.json({
        success: true,
        data: {
          location: {
            latitude,
            longitude
          },
          period: {
            start: startDate,
            end: new Date(),
            days: daysBack
          },
          history: historicalData.map(record => ({
            timestamp: record.timestamp,
            weather: record.weather,
            location: record.location
          }))
        }
      });
      
    } catch (error) {
      logger.error('Error in getWeatherHistory:', error.message);
      next(error);
    }
  }
}

module.exports = new WeatherController();