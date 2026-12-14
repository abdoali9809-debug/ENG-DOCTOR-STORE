
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD3XjIq66L5nASzGiLF6Q1I1XUnRJdiAn64",
  authDomain: "eng-doctor-store.firebaseapp.com",
  projectId: "eng-doctor-store",
  storageBucket: "eng-doctor-store.firebasestorage.app",
  messagingSenderId: "543986013613",
  appId: "1:543986013613:web:504206f9e8990812b6bd24",
  measurementId: "G-LXZ12M6WF0"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

console.log("ENG._.DOCTOR Admin connected");

async function login() {
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    alert("فشل تسجيل الدخول: " + error.message);
  }
}

async function logout() {
  await signOut(auth);
}

async function loadApps() {
  const snapshot = await getDocs(collection(db, "apps"));
  console.log("Apps:", snapshot.size);
}

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    console.log("لم يتم تسجيل الدخول");
    return;
  }

  if (
    user.email !== "abdulrahman.ali982009@gmail.com" ||
    !user.emailVerified
  ) {
    await logout();
    alert("هذا الحساب غير مصرح له بدخول لوحة التحكم");
    return;
  }

  console.log("تم تسجيل دخول المدير:", user.email);
  await loadApps();
});

window.adminLogin = login;
window.adminLogout = logout;
