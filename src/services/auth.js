import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
});

export const firebaseAuth = auth;

export const onAuthStateChanged = (callback) => auth().onAuthStateChanged(callback);
export const getCurrentUser = () => auth().currentUser;
export const logout = () => auth().signOut();

export async function signInWithGoogle() {
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const signInResult = await GoogleSignin.signIn();
  const idToken = signInResult.data?.idToken ?? signInResult.idToken;
  const credential = auth.GoogleAuthProvider.credential(idToken);
  return auth().signInWithCredential(credential);
}

export async function signInWithApple() {
  const rawNonce = Math.random().toString(36).substring(2, 18);
  const hashedNonce = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    rawNonce
  );

  const appleCredential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
    nonce: hashedNonce,
  });

  const credential = auth.AppleAuthProvider.credential(
    appleCredential.identityToken,
    rawNonce
  );
  return auth().signInWithCredential(credential);
}

export async function sendPhoneOTP(phoneNumber) {
  return auth().signInWithPhoneNumber(phoneNumber);
}

export async function confirmPhoneOTP(confirmation, code) {
  return confirmation.confirm(code);
}

export const isAppleAvailable =
  Platform.OS === 'ios' && AppleAuthentication.isAvailableAsync;
