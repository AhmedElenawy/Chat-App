module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { decorators: { legacy: true } }]
    ],
    plugins: [
      'react-native-reanimated/plugin',
    ],
  };
};
// Invalidate cache 1
