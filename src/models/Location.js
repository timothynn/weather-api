const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  country: { type: String, required: true },
  state: { type: String },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  population: { type: Number },
  timezone: { type: String },
  is_favorite: { type: Boolean, default: false },
  search_count: { type: Number, default: 0 },
  last_searched: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// Index for location search
locationSchema.index({ name: 'text', country: 'text', state: 'text' });
locationSchema.index({ latitude: 1, longitude: 1 });
locationSchema.index({ is_favorite: 1 });

module.exports = mongoose.model('Location', locationSchema);