// Jest setup file
// Runs before each test suite

// Set test environment variables
process.env.NODE_ENV = 'test';

// Increase timeout for slower tests
jest.setTimeout(10000);

// Suppress console logs during tests for cleaner output
// Uncomment to see console.logs during tests
global.console = {
  ...console,
  log: jest.fn(), // Suppress console.log
  debug: jest.fn(),
  info: jest.fn(),
  // Keep warn and error for debugging
  // warn: jest.fn(),
  // error: jest.fn(),
};
