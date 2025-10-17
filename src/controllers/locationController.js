const Location = require('../models/Location');
const { validationResult } = require('express-validator');
const logger = require('../utils/logger');

class LocationController {
  async searchLocations(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { query } = req.params;
      const { limit = 10 } = req.query;

      // Search in database first
      const locations = await Location.find({
        $text: { $search: query }
      }).limit(parseInt(limit));

      // If no results, you could integrate with a geocoding service here
      res.json({
        success: true,
        data: {
          query,
          count: locations.length,
          locations
        }
      });
      
    } catch (error) {
      logger.error('Error in searchLocations:', error.message);
      next(error);
    }
  }

  async addFavoriteLocation(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { name, country, state, latitude, longitude } = req.body;

      let location = await Location.findOne({
        latitude: { $gte: latitude - 0.001, $lte: latitude + 0.001 },
        longitude: { $gte: longitude - 0.001, $lte: longitude + 0.001 }
      });

      if (location) {
        location.is_favorite = true;
        await location.save();
      } else {
        location = new Location({
          name,
          country,
          state,
          latitude,
          longitude,
          is_favorite: true
        });
        await location.save();
      }

      res.status(201).json({
        success: true,
        data: location
      });
      
    } catch (error) {
      logger.error('Error in addFavoriteLocation:', error.message);
      next(error);
    }
  }

  async getFavoriteLocations(req, res, next) {
    try {
      const { limit = 20 } = req.query;

      const favorites = await Location.find({
        is_favorite: true
      }).limit(parseInt(limit)).sort({ last_searched: -1 });

      res.json({
        success: true,
        data: {
          count: favorites.length,
          favorites
        }
      });
      
    } catch (error) {
      logger.error('Error in getFavoriteLocations:', error.message);
      next(error);
    }
  }

  async removeFavoriteLocation(req, res, next) {
    try {
      const { id } = req.params;

      const location = await Location.findById(id);
      if (!location) {
        return res.status(404).json({
          error: 'Location not found'
        });
      }

      location.is_favorite = false;
      await location.save();

      res.json({
        success: true,
        message: 'Location removed from favorites'
      });
      
    } catch (error) {
      logger.error('Error in removeFavoriteLocation:', error.message);
      next(error);
    }
  }
}

module.exports = new LocationController();