// EA Connection Hub Firebase client initialization.
// Public web configuration is expected to be present in browser code.
// Protect data with Firestore Security Rules; never place private service keys here.

import { initializeApp, getApp, getApps } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAZq9x_ZtSVuFYy5xbhFXQ0QjBlQfDON6E",
  authDomain: "ea-connection-hub.firebaseapp.com",
  projectId: "ea-connection-hub",
  storageBucket: "ea-connection-hub.firebasestorage.app",
  messagingSenderId: "956325677795",
  appId: "1:956325677795:web:c1162b5c6018e240c7d3d6"
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const firebaseProjectId = firebaseConfig.projectId;
