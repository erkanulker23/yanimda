const base = require('./app.json');

const NATIVE_ONLY_PLUGINS = [
  '@react-native-firebase/app',
  '@react-native-firebase/auth',
  '@react-native-google-signin/google-signin',
];

const isWeb = process.env.EXPO_PLATFORM === 'web' || process.env.VERCEL;

const plugins = (base.expo.plugins || []).filter((plugin) => {
  const name = Array.isArray(plugin) ? plugin[0] : plugin;
  return !(isWeb && NATIVE_ONLY_PLUGINS.includes(name));
});

module.exports = {
  expo: {
    ...base.expo,
    plugins,
  },
};
