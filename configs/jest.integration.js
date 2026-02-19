const baseConfig = require('./jest.base');

module.exports = {
  ...baseConfig,
  displayName: 'INTEGRATION',
  testEnvironment: 'node',
  rootDir: '..',
  testMatch: ['<rootDir>/tests/integration/**/*.test.ts'],
  globalSetup: '<rootDir>/setup/integration/globalSetup.ts',
  globalTeardown: '<rootDir>/setup/integration/globalTeardown.ts',
  setupFilesAfterEnv: [
    '<rootDir>/setup/global/setup.ts',
    '<rootDir>/setup/integration/setup.ts'
  ],
  testTimeout: 30000,
  maxWorkers: 1,
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70
    }
  }
};
