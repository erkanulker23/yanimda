import { Platform } from 'react-native';

// Stub auth — works without Firebase config.
// Replace with real Firebase implementation once .env is configured.

let _callback = null;

export const firebaseAuth = null;

export const onAuthStateChanged = (callback) => {
  _callback = callback;
  // Provide a guest user so App.js boots past the auth gate
  setTimeout(() => callback({ uid: 'guest', isAnonymous: true }), 0);
  return () => { _callback = null; };
};

export const getCurrentUser = () => ({ uid: 'guest', isAnonymous: true });
export const logout = async () => { _callback?.(null); };

export async function signInWithGoogle() {
  throw new Error('Google Sign-In requires Firebase config in .env');
}
export async function signInWithApple() {
  throw new Error('Apple Sign-In requires Firebase config in .env');
}
export async function sendPhoneOTP() {
  throw new Error('Phone auth requires Firebase config in .env');
}
export async function confirmPhoneOTP() {
  throw new Error('Phone auth requires Firebase config in .env');
}

export const isAppleAvailable = Platform.OS === 'ios';
