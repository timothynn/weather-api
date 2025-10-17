const request = require('supertest');
const app = require('../src/app');

describe('Weather API', () => {
  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await request(app).get('/health');
      
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('status', 'OK');
      expect(res.body).toHaveProperty('timestamp');
      expect(res.body).toHaveProperty('uptime');
      expect(res.body).toHaveProperty('environment');
    });
  });

  describe('GET /api', () => {
    it('should return API documentation', async () => {
      const res = await request(app).get('/api');
      
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('name', 'Weather Data API');
      expect(res.body).toHaveProperty('version', '1.0.0');
      expect(res.body).toHaveProperty('endpoints');
    });
  });

  describe('GET /nonexistent', () => {
    it('should return 404 for nonexistent endpoints', async () => {
      const res = await request(app).get('/nonexistent');
      
      expect(res.statusCode).toBe(404);
      expect(res.body).toHaveProperty('error', 'Endpoint not found');
    });
  });
});