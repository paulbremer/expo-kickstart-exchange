const base = require('expo-module-scripts/eslint.config.base');

module.exports = [...base, { ignores: ['build/**', 'plugin/build/**'] }];
