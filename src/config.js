export const CONFIG = {
  apiBaseUrl: (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/$/, ''),
  appEnv: process.env.EXPO_PUBLIC_APP_ENV || 'development',
};

export const isProduction = CONFIG.appEnv === 'production';
export const hasLiveBackend = Boolean(CONFIG.apiBaseUrl);

if (isProduction && !hasLiveBackend) {
  throw new Error('EXPO_PUBLIC_API_URL is required for production builds.');
}

if (isProduction && !CONFIG.apiBaseUrl.startsWith('https://')) {
  throw new Error('EXPO_PUBLIC_API_URL must use HTTPS in production builds.');
}
