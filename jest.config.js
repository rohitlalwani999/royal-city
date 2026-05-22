module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'server/controllers/**/*.js',
    'server/routes/**/*.js',
    '!server/**/*.test.js'
  ],
  coverageReporters: ['text', 'lcov', 'html'],
  verbose: true,
  testTimeout: 10000,
  setupFilesAfterEnv: ['<rootDir>/server/__tests__/setup.js'],
  forceExit: true,
  detectOpenHandles: false
};
