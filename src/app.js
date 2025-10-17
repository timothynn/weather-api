const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const connectDB = require('./utils/database');
const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');
const weatherRoutes = require('./routes/weather');
const locationRoutes = require('./routes/location');

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB();

// Security middleware
app.use(helmet());
app.use(cors());
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.'
  }
});
app.use('/api', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API routes
app.use('/api/weather', weatherRoutes);
app.use('/api/locations', locationRoutes);

// API documentation endpoint
app.get('/api', (req, res) => {
  res.json({
    name: 'Weather Data API',
    version: '1.0.0',
    description: 'Cloud-Native RESTful API for real-time weather data',
    endpoints: {
      weather: {
        'GET /api/weather/current/:lat/:lon': 'Get current weather for coordinates',
        'GET /api/weather/current/city/:city': 'Get current weather for city',
        'GET /api/weather/forecast/:lat/:lon': 'Get 5-day forecast for coordinates',
        'GET /api/weather/history/:lat/:lon': 'Get historical weather data'
      },
      locations: {
        'GET /api/locations/search/:query': 'Search for locations',
        'POST /api/locations/favorites': 'Add location to favorites',
        'GET /api/locations/favorites': 'Get favorite locations'
      },
      system: {
        'GET /health': 'Health check endpoint',
        'GET /api': 'API documentation'
      }
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: `The requested endpoint ${req.originalUrl} was not found on this server.`
  });
});

// Error handling middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  logger.info(`🌤️  Weather API server is running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`Health check: http://localhost:${PORT}/health`);
  logger.info(`API docs: http://localhost:${PORT}/api`);
});

module.exports = app;