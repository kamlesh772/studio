
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  "projectId": "gyan-setu-lite",
  "appId": "1:1048570983136:web:cd6bb18bc586e7d2809685",
  "storageBucket": "gyan-setu-lite.firebasestorage.app",
  "apiKey": "AIzaSyD-am8KHwu5ZGcBL9PTYTs1kNh7MuvBDtg",
  "authDomain": "gyan-setu-lite.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "1048570983136"
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

export { app, auth };
