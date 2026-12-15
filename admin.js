
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyD3XjIq66L5nASzGiLFQ6I1XUnRJdiAn64",
  authDomain: "eng-doctor-store.firebaseapp.com",
  projectId: "eng-doctor-store",
  storageBucket: "eng-doctor-store.firebasestorage.app",
  messagingSenderId: "543986013613",
  appId: "1:543986013613:web:504206f9e8990812b6bd24",
  measurementId: "G-LXZ12M6WF0"
};

// Admin Account
const ADMIN_EMAIL = "abdulrahman.ali982009@gmail.com";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// HTML Elements
const $ = id => document.getElementById(id);

const loginButton = $("adminLogin");
const logoutButton = $("adminLogout");
const adminContent = $("adminContent");
const loginMessage = $("loginMessage");
const appForm = $("appForm");
const appMessage = $("appMessage");
const adminAppsList = $("adminAppsList");
const refreshButton = $("refreshApps");

let currentUser = null;

// Initial UI
if (adminContent) adminContent.hidden = true;
if (logoutButton) logoutButton.hidden = true;

// Messages
function showMessage(element, message) {
  if (element) element.textContent = message;
}

// Login
async function login() {
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    console.error(error);
    alert("تعذر تسجيل الدخول: " + error.message);
  }
}

// Logout
async function logout() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error(error);
    alert("تعذر تسجيل الخروج: " + error.message);
  }
}

// Load Apps
async function loadApps() {
  if (!adminAppsList) return;

  adminAppsList.textContent = "جاري تحميل التطبيقات...";

  try {
    const snapshot = await getDocs(collection(db, "apps"));

    adminAppsList.replaceChildren();

    if (snapshot.empty) {
      adminAppsList.textContent = "لا توجد تطبيقات حتى الآن.";
      return;
    }

    snapshot.forEach(item => {
      const data = item.data();

      const card = document.createElement("div");
      card.className = "admin-box";

      const name = document.createElement("h3");
      name.textContent = data.name || "بدون اسم";

      const version = document.createElement("p");
      version.textContent = "الإصدار: " + (data.version || "-");

      const status = document.createElement("p");
      status.textContent = "الحالة: " + (data.status || "-");

      const deleteButton = document.createElement("button");
      deleteButton.className = "admin-submit";
      deleteButton.textContent = "حذف التطبيق";

      deleteButton.addEventListener("click", async () => {
        if (!currentUser) return;

        if (!confirm("هل تريد حذف هذا التطبيق؟")) return;

        try {
          await deleteDoc(doc(db, "apps", item.id));
          await loadApps();
        } catch (error) {
          alert("تعذر الحذف: " + error.message);
        }
      });

      card.append(name, version, status, deleteButton);
      adminAppsList.appendChild(card);
    });

  } catch (error) {
    console.error(error);
    adminAppsList.textContent =
      "تعذر تحميل التطبيقات: " + error.message;
  }
}

// Add New App
appForm?.addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser) {
    showMessage(appMessage, "سجل الدخول أولاً.");
    return;
  }

  const name = $("appName")?.value.trim();
  const description = $("appDescription")?.value.trim();
  const category = $("appCategory")?.value;
  const version = $("appVersion")?.value.trim();
  const iconUrl = $("appIconUrl")?.value.trim();
  const downloadUrl = $("appDownloadUrl")?.value.trim();
  const keywords = $("appKeywords")?.value.trim();
  const status = $("appStatus")?.value;

  if (!name || !description || !version || !iconUrl || !downloadUrl) {
    showMessage(appMessage, "من فضلك أكمل البيانات المطلوبة.");
    return;
  }

  const button = appForm.querySelector('button[type="submit"]');

  try {
    if (button) button.disabled = true;

    showMessage(appMessage, "جاري حفظ التطبيق...");

    await addDoc(collection(db, "apps"), {
      name,
      description,
      category,
      version,
      iconUrl,
      downloadUrl,
      keywords,
      status,
      createdAt: serverTimestamp()
    });

    appForm.reset();

    showMessage(appMessage, "تم حفظ التطبيق بنجاح.");

    await loadApps();

  } catch (error) {
    console.error(error);
    showMessage(appMessage, "فشل الحفظ: " + error.message);

  } finally {
    if (button) button.disabled = false;
  }
});

// Buttons
loginButton?.addEventListener("click", login);
logoutButton?.addEventListener("click", logout);
refreshButton?.addEventListener("click", loadApps);

// Authentication
async function initializeAuth() {
  try {
    await setPersistence(auth, browserLocalPersistence);

    onAuthStateChanged(auth, async user => {
      currentUser = null;

      if (!user) {
        if (adminContent) adminContent.hidden = true;
        if (loginButton) loginButton.hidden = false;
        if (logoutButton) logoutButton.hidden = true;

        showMessage(
          loginMessage,
          "سجل الدخول بحساب المدير للمتابعة."
        );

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

      currentUser = user;

      if (loginButton) loginButton.hidden = true;
      if (logoutButton) logoutButton.hidden = false;

      try {
        await loadApps();

        if (adminContent) adminContent.hidden = false;

        showMessage(
          loginMessage,
          "تم تسجيل الدخول بنجاح."
        );

      } catch (error) {
        console.error(error);

        showMessage(
          loginMessage,
          "حدث خطأ في الاتصال بقاعدة البيانات."
        );
      }
    });

  } catch (error) {
    console.error(error);

    showMessage(
      loginMessage,
      "تعذر تشغيل نظام تسجيل الدخول: " + error.message
    );
  }
}

initializeAuth();
