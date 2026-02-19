const baseConfig = require('./jest.base');

module.exports = {
  ...baseConfig,
  displayName: 'E2E',
  testEnvironment: 'node',
  rootDir: '..',
  testMatch: ['<rootDir>/tests/e2e/**/*.test.ts'],
  globalSetup: '<rootDir>/setup/e2e/globalSetup.ts',
  globalTeardown: '<rootDir>/setup/e2e/globalTeardown.ts',
  setupFilesAfterEnv: ['<rootDir>/setup/global/setup.ts'],
  testTimeout: 60000,
  maxWorkers: 1,
  bail: 1,
  coverageThreshold: {}
};
