
import { initializeApp } from "firebase/app";
import * as firebaseAuth from "firebase/auth";
import { getFirestore } from "firebase/firestore";

export const firebaseConfig = {
  apiKey: "AIzaSyByY_6HfWbFkDJm62sdqJajRZxHILf2IKE",
  authDomain: "ocrts-ai.firebaseapp.com",
  projectId: "ocrts-ai",
  storageBucket: "ocrts-ai.firebasestorage.app",
  messagingSenderId: "90780582260",
  appId: "1:90780582260:web:8d11642209620c4f856c21"
};

const app = initializeApp(firebaseConfig);
export const auth = firebaseAuth.getAuth(app);
export const db = getFirestore(app);
