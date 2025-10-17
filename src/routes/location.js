const express = require('express');
const { param, body, query } = require('express-validator');
const locationController = require('../controllers/locationController');

const router = express.Router();

// Validation middleware
const validateSearchQuery = [
  param('query')
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters')
    .matches(/^[a-zA-Z0-9\s,.-]+$/)
    .withMessage('Search query contains invalid characters')
];

const validateLimitQuery = [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be an integer between 1 and 50')
];

const validateFavoriteLocation = [
  body('name')
    .isLength({ min: 1, max: 100 })
    .withMessage('Name must be between 1 and 100 characters'),
  body('country')
    .isLength({ min: 2, max: 50 })
    .withMessage('Country must be between 2 and 50 characters'),
  body('state')
    .optional()
    .isLength({ max: 50 })
    .withMessage('State must be less than 50 characters'),
  body('latitude')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be a number between -90 and 90'),
  body('longitude')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be a number between -180 and 180')
];

const validateLocationId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid location ID')
];

// Routes
router.get('/search/:query', [...validateSearchQuery, ...validateLimitQuery], locationController.searchLocations);
router.post('/favorites', validateFavoriteLocation, locationController.addFavoriteLocation);
router.get('/favorites', validateLimitQuery, locationController.getFavoriteLocations);
router.delete('/favorites/:id', validateLocationId, locationController.removeFavoriteLocation);

module.exports = router;