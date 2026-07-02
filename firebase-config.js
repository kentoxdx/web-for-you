// ===== ตั้งค่า Firebase =====
// ค่านี้มาจากโปรเจกต์ "my-web-b5672" ใน Firebase Console แล้ว
// ค่า apiKey/projectId แบบนี้ไม่ใช่ความลับ ฝั่ง client เห็นได้ปกติ
// ความปลอดภัยจริงๆ อยู่ที่ Firestore Security Rules แทน

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDWb-ZaNoP_mEXBr4PTYg36ZWjS2aTeeGM",
  authDomain: "my-web-b5672.firebaseapp.com",
  projectId: "my-web-b5672",
  storageBucket: "my-web-b5672.firebasestorage.app",
  messagingSenderId: "842603398086",
  appId: "1:842603398086:web:da692ce274d1d87fd068c7",
  measurementId: "G-5N2QWNMD14"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);