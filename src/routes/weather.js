const express = require('express');
const { param, query } = require('express-validator');
const weatherController = require('../controllers/weatherController');

const router = express.Router();

// Validation middleware
const validateCoordinates = [
  param('lat')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be a number between -90 and 90'),
  param('lon')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be a number between -180 and 180')
];

const validateCity = [
  param('city')
    .isLength({ min: 1, max: 100 })
    .withMessage('City name must be between 1 and 100 characters')
    .matches(/^[a-zA-Z\s,.-]+$/)
    .withMessage('City name contains invalid characters')
];

const validateHistoryQuery = [
  query('days')
    .optional()
    .isInt({ min: 1, max: 30 })
    .withMessage('Days must be an integer between 1 and 30')
];

// Routes
router.get('/current/:lat/:lon', validateCoordinates, weatherController.getCurrentWeather);
router.get('/current/city/:city', validateCity, weatherController.getCurrentWeatherByCity);
router.get('/forecast/:lat/:lon', validateCoordinates, weatherController.getForecast);
router.get('/history/:lat/:lon', [...validateCoordinates, ...validateHistoryQuery], weatherController.getWeatherHistory);

module.exports = router;