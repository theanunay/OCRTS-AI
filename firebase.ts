

// FIX: Switched to a namespace import for `firebase/app` to resolve module export errors.
import * as firebaseApp from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

export const firebaseConfig = {
  apiKey: "AIzaSyByY_6HfWbFkDJm62sdqJajRZxHILf2IKE",
  authDomain: "ocrts-ai.firebaseapp.com",
  projectId: "ocrts-ai",
  storageBucket: "ocrts-ai.firebasestorage.app",
  messagingSenderId: "90780582260",
  appId: "1:90780582260:web:8d11642209620c4f856c21"
};

const app = firebaseApp.initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);