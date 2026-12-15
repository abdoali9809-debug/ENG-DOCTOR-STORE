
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
  getDoc,
  setDoc,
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

const ADMIN_EMAIL = "abdulrahman.ali982009@gmail.com";

// Initialize
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

// Elements
const $ = id => document.getElementById(id);

const loginButton = $("adminLogin");
const logoutButton = $("adminLogout");
const adminContent = $("adminContent");
const loginMessage = $("loginMessage");

const appForm = $("appForm");
const appMessage = $("appMessage");
const appsList = $("adminAppsList");
const refreshButton = $("refreshApps");

const contactForm = $("contactForm");
const contactMessage = $("contactMessage");

let currentUser = null;

function message(element, text) {
  if (element) element.textContent = text;
}

function showError(error) {
  console.error("ENG DOCTOR ERROR:", error);
  return error.message || "حدث خطأ غير معروف.";
}

// Login
async function login() {
  if (loginButton) loginButton.disabled = true;

  message(loginMessage, "جاري تسجيل الدخول...");

  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    message(loginMessage, "فشل تسجيل الدخول: " + showError(error));
  } finally {
    if (loginButton && !currentUser) {
      loginButton.disabled = false;
    }
  }
}

// Logout
async function logout() {
  try {
    await signOut(auth);
    message(loginMessage, "تم تسجيل الخروج.");
  } catch (error) {
    message(loginMessage, "فشل تسجيل الخروج: " + showError(error));
  }
}

// Load Apps
async function loadApps() {
  if (!currentUser || !appsList) return;

  appsList.textContent = "جاري تحميل التطبيقات...";

  try {
    const snapshot = await getDocs(collection(db, "apps"));

    appsList.replaceChildren();

    if (snapshot.empty) {
      appsList.textContent = "لا توجد تطبيقات حتى الآن.";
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

      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "admin-submit";
      removeButton.textContent = "حذف التطبيق";

      removeButton.addEventListener("click", async () => {
        if (!currentUser) return;
        if (!confirm("هل تريد حذف هذا التطبيق؟")) return;

        removeButton.disabled = true;

        try {
          await deleteDoc(doc(db, "apps", item.id));
          message(appMessage, "تم حذف التطبيق.");
          await loadApps();
        } catch (error) {
          alert("تعذر الحذف: " + showError(error));
          removeButton.disabled = false;
        }
      });

      card.append(name, version, status, removeButton);
      appsList.appendChild(card);
    });

  } catch (error) {
    appsList.textContent = "تعذر تحميل التطبيقات: " + showError(error);
  }
}

// Add App
appForm?.addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser) {
    message(appMessage, "يجب تسجيل الدخول أولاً.");
    return;
  }

  const data = {
    name: $("appName").value.trim(),
    description: $("appDescription").value.trim(),
    category: $("appCategory").value,
    version: $("appVersion").value.trim(),
    iconUrl: $("appIconUrl").value.trim(),
    downloadUrl: $("appDownloadUrl").value.trim(),
    keywords: $("appKeywords").value.trim(),
    status: $("appStatus").value,
    createdAt: serverTimestamp()
  };

  if (
    !data.name ||
    !data.description ||
    !data.version ||
    !data.iconUrl ||
    !data.downloadUrl
  ) {
    message(appMessage, "أكمل جميع البيانات المطلوبة.");
    return;
  }

  const button = appForm.querySelector('button[type="submit"]');
  button.disabled = true;

  message(appMessage, "جاري إضافة التطبيق...");

  try {
    await addDoc(collection(db, "apps"), data);

    appForm.reset();
    message(appMessage, "تمت إضافة التطبيق بنجاح.");

    await loadApps();

  } catch (error) {
    message(appMessage, "فشل إضافة التطبيق: " + showError(error));
  } finally {
    button.disabled = false;
  }
});

// Load Contact Information
async function loadContact() {
  if (!currentUser || !contactForm) return;

  try {
    const snapshot = await getDoc(doc(db, "settings", "contact"));

    if (!snapshot.exists()) return;

    const data = snapshot.data();

    $("contactWhatsapp").value = data.whatsapp || "";
    $("contactFacebook").value = data.facebook || "";
    $("contactInstagram").value = data.instagram || "";
    $("contactTelegram").value = data.telegram || "";
    $("contactYoutube").value = data.youtube || "";
    $("contactEmail").value = data.email || "";

    message(contactMessage, "تم تحميل بيانات التواصل.");

  } catch (error) {
    message(contactMessage, "تعذر تحميل بيانات التواصل: " + showError(error));
  }
}

// Save Contact Information
contactForm?.addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser) {
    message(contactMessage, "يجب تسجيل الدخول أولاً.");
    return;
  }

  const button = contactForm.querySelector('button[type="submit"]');
  button.disabled = true;

  const data = {
    whatsapp: $("contactWhatsapp").value.trim(),
    facebook: $("contactFacebook").value.trim(),
    instagram: $("contactInstagram").value.trim(),
    telegram: $("contactTelegram").value.trim(),
    youtube: $("contactYoutube").value.trim(),
    email: $("contactEmail").value.trim(),
    updatedAt: serverTimestamp()
  };

  message(contactMessage, "جاري حفظ بيانات التواصل...");

  try {
    await setDoc(doc(db, "settings", "contact"), data, { merge: true });

    message(contactMessage, "تم حفظ بيانات التواصل بنجاح.");

  } catch (error) {
    message(contactMessage, "فشل الحفظ: " + showError(error));
  } finally {
    button.disabled = false;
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
        adminContent.hidden = true;
        loginButton.hidden = false;
        loginButton.disabled = false;
        logoutButton.hidden = true;

        message(loginMessage, "سجل الدخول بحساب المدير للمتابعة.");
        return;
      }

      if (
        user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase() ||
        !user.emailVerified
      ) {
        message(loginMessage, "هذا الحساب غير مصرح له.");
        await signOut(auth);
        return;
      }

      currentUser = user;

      loginButton.hidden = true;
      logoutButton.hidden = false;
      adminContent.hidden = false;

      message(loginMessage, "تم تسجيل الدخول بنجاح.");

      await Promise.all([
        loadApps(),
        loadContact()
      ]);
    });

  } catch (error) {
    message(loginMessage, "خطأ في تشغيل Firebase: " + showError(error));
  }
}

message(loginMessage, "جاري تشغيل لوحة الإدارة...");
initializeAuth();

console.log("ENG._.DOCTOR ADMIN READY");
