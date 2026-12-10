
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Cấu hình Firebase dự án Mộc Cà Phê POS
const firebaseConfig = {
  apiKey: "AIzaSyCJYxdLSWnlzd6HagHSKKWlwbtYZ-XejME",
  authDomain: "moc-ca-phe-pos.firebaseapp.com",
  projectId: "moc-ca-phe-pos",
  storageBucket: "moc-ca-phe-pos.firebasestorage.app",
  messagingSenderId: "525931267718",
  appId: "1:525931267718:web:a510b55db1a9ef12da3307",
};

// Khởi tạo Firebase (tránh khởi tạo nhiều lần)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Khởi tạo Firestore và Authentication
const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };
