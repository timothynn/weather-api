const mongoose = require('mongoose');

const weatherDataSchema = new mongoose.Schema({
  location: {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    city: { type: String, required: true },
    country: { type: String, required: true }
  },
  weather: {
    temperature: { type: Number, required: true }, // Celsius
    feels_like: { type: Number, required: true },
    humidity: { type: Number, required: true }, // Percentage
    pressure: { type: Number, required: true }, // hPa
    visibility: { type: Number }, // meters
    uv_index: { type: Number },
    wind: {
      speed: { type: Number, required: true }, // m/s
      direction: { type: Number, required: true }, // degrees
      gust: { type: Number }
    },
    clouds: { type: Number, required: true }, // Percentage
    weather_condition: {
      main: { type: String, required: true },
      description: { type: String, required: true },
      icon: { type: String, required: true }
    }
  },
  timestamp: { type: Date, default: Date.now },
  source: { type: String, default: 'OpenWeatherMap' },
  cached_until: { type: Date, required: true }
}, {
  timestamps: true
});

// Index for location-based queries
weatherDataSchema.index({ 
  'location.latitude': 1, 
  'location.longitude': 1, 
  timestamp: -1 
});

// Index for city-based queries
weatherDataSchema.index({ 
  'location.city': 1, 
  'location.country': 1, 
  timestamp: -1 
});

// TTL index to automatically remove old cached data
weatherDataSchema.index({ cached_until: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('WeatherData', weatherDataSchema);