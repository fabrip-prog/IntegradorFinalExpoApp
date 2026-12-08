import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  getReactNativePersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Si falta el .env (o las variables en EAS) la app muestra un aviso claro en lugar de cerrarse
export const configuracionCompleta = Object.values(firebaseConfig).every(Boolean);

const app = configuracionCompleta ? initializeApp(firebaseConfig) : null;

// En el celular la sesión se guarda con AsyncStorage para que no se pierda
// al recargar la app. En web Firebase ya la guarda solo en el navegador.
function crearAuth() {
  if (!app) return null;
  if (Platform.OS === 'web') return getAuth(app);
  return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
}

export const auth = crearAuth();
export const db = app ? getFirestore(app) : null;
