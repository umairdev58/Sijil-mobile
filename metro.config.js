const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add this to resolve the node:sea issue
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

module.exports = config;
