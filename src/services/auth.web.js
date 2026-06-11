// Web stub — native auth SDKs are not available on web

const notSupported = (name) => () => {
  throw new Error(`${name} is not supported on web`);
};

export const firebaseAuth = null;
export const onAuthStateChanged = (callback) => {
  callback(null);
  return () => {};
};
export const getCurrentUser = () => null;
export const logout = notSupported('logout');
export const signInWithGoogle = notSupported('signInWithGoogle');
export const signInWithApple = notSupported('signInWithApple');
export const sendPhoneOTP = notSupported('sendPhoneOTP');
export const confirmPhoneOTP = notSupported('confirmPhoneOTP');
export const isAppleAvailable = false;
