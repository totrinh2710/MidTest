import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyC8z4izKBQF8HVQzm-zKu1v7amHivyJAV8",
  authDomain: "midtest-274d4.firebaseapp.com",
  projectId: "midtest-274d4",
  storageBucket: "midtest-274d4.firebasestorage.app",
  messagingSenderId: "1067586150817",
  appId: "1:1067586150817:web:492772c956080adc342be0",
  measurementId: "G-30C7K8E8N2"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;