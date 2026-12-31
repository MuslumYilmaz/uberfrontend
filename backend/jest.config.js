module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/tests/**/*.test.js'],
  setupFiles: ['<rootDir>/tests/setup-env.js'],
  // The MongoDB driver loads `os` with a dynamic import(), which Jest rejects, and
  // then no connection gets past the handshake. Remove once NODE-7832 is released.
  moduleNameMapper: {
    '^\\.{1,2}/runtime_adapters$': '<rootDir>/tests/helpers/mongodb-runtime-adapters.js',
  },
  clearMocks: true,
  testTimeout: 30000,
};
