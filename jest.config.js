module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  collectCoverageFrom: [
    'src/services/**/*.js',
    'src/utils/**/*.js',
    'src/middlewares/**/*.js',
    '!src/middlewares/upload.middleware.js'
  ],
  coverageDirectory: 'coverage',
  clearMocks: true
};
