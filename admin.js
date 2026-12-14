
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
  getDocs
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD3XjIq66L5nASzGiLFQ6I1XUnRJdiAn64",
  authDomain: "eng-doctor-store.firebaseapp.com",
  projectId: "eng-doctor-store",
  storageBucket: "eng-doctor-store.firebasestorage.app",
  messagingSenderId: "543986013613",
  appId: "1:543986013613:web:504206f9e8990812b6bd24",
  measurementId: "G-LXZ12M6WF0"
};

const ADMIN_EMAIL = "abdulrahman.ali982009@gmail.com";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

const loginButton = document.getElementById("adminLogin");
const logoutButton = document.getElementById("adminLogout");
const adminContent = document.getElementById("adminContent");
const loginMessage = document.getElementById("loginMessage");

if (adminContent) adminContent.hidden = true;

async function login() {
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    alert("تعذر تسجيل الدخول: " + error.message);
  }
}

async function logout() {
  await signOut(auth);
}

async function loadApps() {
  const snapshot = await getDocs(collection(db, "apps"));
  console.log("عدد التطبيقات:", snapshot.size);
}

loginButton?.addEventListener("click", login);
logoutButton?.addEventListener("click", logout);

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    if (adminContent) adminContent.hidden = true;
    if (loginMessage) loginMessage.textContent = "سجل الدخول بحساب المدير للمتابعة.";
    if (loginButton) loginButton.hidden = false;
    if (logoutButton) logoutButton.hidden = true;
    return;
  }

  if (
    user.email !== ADMIN_EMAIL ||
    !user.emailVerified
  ) {
    await logout();
    alert("هذا الحساب غير مصرح له بدخول لوحة التحكم.");
    return;
  }

  try {
    await loadApps();

    if (adminContent) adminContent.hidden = false;
    if (loginButton) loginButton.hidden = true;
    if (logoutButton) logoutButton.hidden = false;
    if (loginMessage) loginMessage.textContent = "تم تسجيل الدخول بنجاح.";
  } catch (error) {
    console.error(error);
    if (loginMessage) {
      loginMessage.textContent = "تعذر الاتصال بقاعدة البيانات.";
    }
  }
});
