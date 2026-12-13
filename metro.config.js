const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// O Expo Router gera estas declarações para o TypeScript durante o start.
config.resolver.blockList.push(/(?:^|[\\/])\.expo[\\/]types(?:[\\/]|$)/);

module.exports = config;
