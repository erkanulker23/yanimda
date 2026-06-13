const base = require('./app.json');

const NATIVE_ONLY_PLUGINS = [
  '@react-native-firebase/app',
  '@react-native-firebase/auth',
];

const isWeb = process.env.EXPO_PLATFORM === 'web' || process.env.VERCEL;

const plugins = (base.expo.plugins || []).filter((plugin) => {
  const name = Array.isArray(plugin) ? plugin[0] : plugin;
  const opts = Array.isArray(plugin) ? plugin[1] : {};

  if (isWeb && NATIVE_ONLY_PLUGINS.includes(name)) return false;

  // Google Sign-In plugin'i ancak gerçek bir iosUrlScheme varsa dahil et
  if (name === '@react-native-google-signin/google-signin') {
    const scheme = opts?.iosUrlScheme || '';
    return scheme.startsWith('com.googleusercontent.apps.');
  }

  return true;
});

module.exports = {
  expo: {
    ...base.expo,
    plugins,
  },
};
