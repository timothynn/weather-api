// Test setup file
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://localhost:27017/weatherapi_test';

// Mock external API calls during testing
jest.mock('axios');

beforeAll(async () => {
  // Setup test database or mocks
});

afterAll(async () => {
  // Cleanup
});