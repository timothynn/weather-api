# 🌤️ Cloud-Native Weather Data API

A RESTful API service providing real-time weather data for specific geographical locations, built with cloud-native principles and containerized using Docker.

## 🚀 Features

- **Real-time Weather Data**: Get current weather conditions for any location
- **5-Day Forecast**: Access detailed weather forecasts
- **Historical Data**: Query past weather records (cached data)
- **Location Management**: Search and manage favorite locations
- **Caching Layer**: MongoDB-based caching for improved performance
- **Rate Limiting**: Built-in API rate limiting for fair usage
- **Cloud-Native**: Designed for scalability and resilience
- **Docker Support**: Fully containerized with Docker Compose
- **Comprehensive Logging**: Winston-based logging system
- **Input Validation**: Robust request validation with express-validator
- **Error Handling**: Centralized error handling with detailed error responses

## 🛠️ Technologies Used

- **Backend**: Node.js (v20+) with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Containerization**: Docker & Docker Compose
- **Cloud Platform**: Azure-ready configuration
- **Development**: Nix flakes for consistent development environment
- **Testing**: Jest with Supertest
- **Linting**: ESLint with Airbnb configuration
- **Logging**: Winston
- **External API**: OpenWeatherMap API

## 📋 Prerequisites

- **Nix** (with flakes enabled) OR
- **Node.js** (v20+)
- **Docker** and **Docker Compose**
- **MongoDB** (if running locally)
- **OpenWeatherMap API Key** (free at [openweathermap.org](https://openweathermap.org/api))

## 🏃‍♂️ Quick Start with Nix Flakes

### 1. Clone and Setup
```bash
git clone <repository-url>
cd weather-api

# Enter the Nix development shell
nix develop

# Copy environment variables
cp .env.example .env
# Edit .env and add your OpenWeatherMap API key
```

## 🎯 Development Commands (Updated!)

The `'nix run dev'` errors have been **FIXED**! You now have several convenient development options:

### Nix Commands (Recommended)

- **`nix run .#dev`** - **Full development environment**
  - ✅ Automatically starts MongoDB on a random port (27100-27199)
  - ✅ Starts Node.js development server with nodemon  
  - ✅ Includes full database functionality
  - ✅ Auto-cleanup when stopped (Ctrl+C)

- **`nix run .#dev-simple`** - **Simple mode (no database)**
  - ⚡ Fast startup - only Node.js server
  - ⚠️ Database features show warnings but don't crash
  - 🧪 Perfect for API testing without database

- **`nix run .#mongo`** - **Standalone MongoDB**
  - 🍃 MongoDB only for separate development workflows

- **`nix run .#start`** - Production server
- **`nix run .#test`** - Run test suite

### Traditional Commands

```bash
# Development with nodemon
npm run dev

# Build application  
npm run build

# Run tests
npm test
npm run test:watch

# Linting
npm run lint
npm run lint:fix

# Docker approach
docker-compose up -d mongo  # MongoDB only
docker-compose up           # Full stack
```

### Development Shell

```bash
nix develop  # Enter development environment with all tools
```

## 🚀 Quick Start Options

**Option 1 - Full Nix Setup (Easiest):**
```bash
nix run .#dev
# Everything starts automatically!
```

**Option 2 - Simple Development:**
```bash
nix run .#dev-simple
# API only, no database
```

**Option 3 - Traditional:**
```bash
docker-compose up -d mongo
npm run dev
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start with Docker Compose
```bash
# Start MongoDB and the application
docker-compose up -d

# Or start just MongoDB and run the app in development mode
docker-compose up -d mongo
npm run dev
```

### 4. Test the API
```bash
# Check health status
curl http://localhost:3000/health

# Get API documentation
curl http://localhost:3000/api

# Get current weather for coordinates
curl "http://localhost:3000/api/weather/current/40.7128/-74.0060"

# Get current weather for a city
curl "http://localhost:3000/api/weather/current/city/London"
```

## 📚 API Endpoints

### Weather Endpoints
- `GET /api/weather/current/:lat/:lon` - Current weather by coordinates
- `GET /api/weather/current/city/:city` - Current weather by city name
- `GET /api/weather/forecast/:lat/:lon` - 5-day weather forecast
- `GET /api/weather/history/:lat/:lon?days=7` - Historical weather data

### Location Endpoints
- `GET /api/locations/search/:query` - Search for locations
- `POST /api/locations/favorites` - Add location to favorites
- `GET /api/locations/favorites` - Get favorite locations
- `DELETE /api/locations/favorites/:id` - Remove favorite location

### System Endpoints
- `GET /health` - Health check endpoint
- `GET /api` - API documentation

## 🔧 Configuration

### Environment Variables

```bash
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/weatherapi

# Weather API Configuration
WEATHER_API_KEY=your_openweathermap_api_key_here
WEATHER_API_BASE_URL=https://api.openweathermap.org/data/2.5

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
```

## 🏗️ Development

### Available Scripts

```bash
# Development
npm run dev          # Start with nodemon
npm start           # Start production server

# Testing
npm test            # Run tests
npm run test:watch  # Run tests in watch mode

# Code Quality
npm run lint        # Run ESLint
npm run lint:fix    # Fix ESLint issues

# Docker
npm run docker:build    # Build Docker image
npm run docker:run      # Run Docker container
npm run docker:compose  # Start with Docker Compose
```

### Project Structure

```
weather-api/
├── src/
│   ├── controllers/     # Request handlers
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── middleware/     # Custom middleware
│   ├── utils/          # Utility functions
│   └── app.js          # Main application file
├── tests/              # Test files
├── logs/               # Application logs
├── flake.nix          # Nix flake configuration
├── docker-compose.yml # Docker Compose configuration
├── Dockerfile         # Docker image configuration
└── package.json       # Node.js dependencies
```

## 🐳 Docker Deployment

### Build and Run Locally
```bash
# Build the image
docker build -t weather-api .

# Run with environment variables
docker run -p 3000:3000 \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/weatherapi \
  -e WEATHER_API_KEY=your_api_key \
  weather-api
```

### Using Docker Compose
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

## ☁️ Azure Deployment

The application is configured for Azure deployment with:

- **Azure Container Instances** or **Azure App Service**
- **Azure Cosmos DB** (MongoDB API) or **Azure Database for MongoDB**
- **Azure Application Insights** for monitoring
- **Azure Storage** for log persistence

### Azure Configuration
Update your `.env` file with Azure-specific values:
```bash
AZURE_STORAGE_CONNECTION_STRING=your_azure_storage_connection_string
AZURE_APP_INSIGHTS_KEY=your_app_insights_key
MONGODB_URI=your_azure_cosmosdb_connection_string
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- tests/app.test.js
```

## 📊 Monitoring and Logging

- **Health Check**: `/health` endpoint for monitoring
- **Structured Logging**: JSON-formatted logs with Winston
- **Error Tracking**: Centralized error handling and logging
- **Performance Metrics**: Built-in request timing and monitoring

## 🔒 Security Features

- **Helmet.js**: Security headers
- **CORS**: Cross-origin resource sharing configuration
- **Rate Limiting**: API rate limiting
- **Input Validation**: Request validation with express-validator
- **Error Handling**: Secure error responses (no stack traces in production)

## 🚀 Performance Features

- **Caching**: MongoDB-based weather data caching (10-minute TTL)
- **Compression**: Gzip compression for responses
- **Connection Pooling**: MongoDB connection pooling
- **Efficient Queries**: Optimized database queries with proper indexing

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [OpenWeatherMap](https://openweathermap.org/) for providing weather data API
- [Express.js](https://expressjs.com/) for the web framework
- [MongoDB](https://www.mongodb.com/) for the database
- [Docker](https://www.docker.com/) for containerization