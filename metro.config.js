const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Ensure metro doesn’t look in /usr/local/lib
config.watchFolders = [path.resolve(__dirname, 'node_modules')];

config.resolver.blockList = [
  /usr\/local\/lib\/node_modules\/.*/,
];

config.resolver.platforms = ['ios', 'android', 'native', 'web'];

module.exports = config;
