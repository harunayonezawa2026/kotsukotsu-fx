import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

// All values are public (Firebase web config). Access is enforced by
// Firestore/Storage Security Rules, not by hiding these.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Lazy singletons. Firebase only initializes when first accessed at runtime
// (in the browser, inside effects/handlers) — never at module import during
// server-side prerender, so the build never depends on env being present.
let app: FirebaseApp | undefined;
let authInstance: Auth | undefined;
let dbInstance: Firestore | undefined;

function getFbApp(): FirebaseApp {
  if (!app) app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return app;
}

export function fbAuth(): Auth {
  if (!authInstance) authInstance = getAuth(getFbApp());
  return authInstance;
}

export function fbDb(): Firestore {
  if (!dbInstance) dbInstance = getFirestore(getFbApp());
  return dbInstance;
}
