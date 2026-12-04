import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

// Initialize Firebase Admin SDK
function initFirebaseAdmin() {
  const apps = getApps();

  if (!apps.length) {
    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // Replace newlines in the private key
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      }),
    });

    // REST avoids loading the gRPC stack, which makes cold starts much faster.
    // Settings can only be applied once, so only on first initialization.
    getFirestore().settings({ preferRest: true, ignoreUndefinedProperties: true });
  }

  return {
    auth: getAuth(),
    db: getFirestore(),
    storage: getStorage(),
  };
}

export const { auth, db, storage } = initFirebaseAdmin();
