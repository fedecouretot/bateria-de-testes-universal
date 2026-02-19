const baseConfig = require('./jest.base');

module.exports = {
  ...baseConfig,
  displayName: 'REACT',
  testEnvironment: 'jsdom',
  rootDir: '..',
  testMatch: [
    '<rootDir>/tests/react/**/*.test.tsx',
    '<rootDir>/src/**/*.test.tsx'
  ],
  setupFilesAfterEnv: [
    '<rootDir>/setup/global/setup.ts',
    '<rootDir>/setup/react/setup.tsx'
  ],
  moduleNameMapper: {
    ...baseConfig.moduleNameMapper,
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(jpg|jpeg|png|gif|svg|webp)$': '<rootDir>/setup/mocks/fileMock.js'
  },
  coverageThreshold: {
    global: {
      branches: 75,
      functions: 75,
      lines: 75,
      statements: 75
    }
  },
  testTimeout: 10000
};
