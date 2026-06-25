import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBVE6Y4ae3OhqK6Y7v_vOJqx1aZuGPl9RU",
  authDomain: "gen-lang-client-0964306006.firebaseapp.com",
  projectId: "gen-lang-client-0964306006",
  storageBucket: "gen-lang-client-0964306006.firebasestorage.app",
  messagingSenderId: "1040342684389",
  appId: "1:1040342684389:web:03aaa8b900c7095ead3a0c"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
