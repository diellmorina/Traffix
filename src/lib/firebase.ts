import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export function getFirebase() {
  const apiKey = import.meta.env['VITE_FIREBASE_API_KEY'] as string | undefined;
  const authDomain = import.meta.env['VITE_FIREBASE_AUTH_DOMAIN'] as string | undefined;
  const projectId = import.meta.env['VITE_FIREBASE_PROJECT_ID'] as string | undefined;
  const appId = import.meta.env['VITE_FIREBASE_APP_ID'] as string | undefined;
  if (!apiKey || !authDomain || !projectId || !appId) return null;
  const app = getApps().length ? getApp() : initializeApp({ apiKey, authDomain, projectId, appId,
    storageBucket: import.meta.env['VITE_FIREBASE_STORAGE_BUCKET'] as string,
    messagingSenderId: import.meta.env['VITE_FIREBASE_MESSAGING_SENDER_ID'] as string,
  });
  return { auth: getAuth(app), db: getFirestore(app) };
}
export function requireFirebase() {
  const services = getFirebase();
  if (!services) throw new Error('Firebase isn’t connected yet. Account features will be available once the project is connected.');
  return services;
}