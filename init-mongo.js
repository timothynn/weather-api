// Initialize MongoDB with some sample location data
db = db.getSiblingDB('weatherapi');

// Create collections
db.createCollection('locations');
db.createCollection('weatherdatas');

// Insert sample locations
db.locations.insertMany([
  {
    name: "New York",
    country: "US",
    state: "NY",
    latitude: 40.7128,
    longitude: -74.0060,
    population: 8175133,
    timezone: "America/New_York",
    is_favorite: false,
    search_count: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "London",
    country: "GB",
    state: "England",
    latitude: 51.5074,
    longitude: -0.1278,
    population: 8982000,
    timezone: "Europe/London",
    is_favorite: false,
    search_count: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "Tokyo",
    country: "JP",
    state: "Tokyo",
    latitude: 35.6762,
    longitude: 139.6503,
    population: 13960000,
    timezone: "Asia/Tokyo",
    is_favorite: false,
    search_count: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "Sydney",
    country: "AU",
    state: "NSW",
    latitude: -33.8688,
    longitude: 151.2093,
    population: 5312163,
    timezone: "Australia/Sydney",
    is_favorite: false,
    search_count: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

// Create indexes
db.locations.createIndex({ name: "text", country: "text", state: "text" });
db.locations.createIndex({ latitude: 1, longitude: 1 });
db.locations.createIndex({ is_favorite: 1 });

db.weatherdatas.createIndex({ 
  'location.latitude': 1, 
  'location.longitude': 1, 
  timestamp: -1 
});
db.weatherdatas.createIndex({ 
  'location.city': 1, 
  'location.country': 1, 
  timestamp: -1 
});
db.weatherdatas.createIndex({ cached_until: 1 }, { expireAfterSeconds: 0 });

print('Database initialized with sample data and indexes');