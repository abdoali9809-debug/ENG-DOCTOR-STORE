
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
  updateDoc,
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

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const provider = new GoogleAuthProvider();
provider.setCustomParameters({
  prompt: "select_account"
});

// HTML Elements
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
let editingAppId = null;
let appsCache = [];

// Messages
function message(element, text) {
  if (element) {
    element.textContent = text;
  }
}

function showError(error) {
  console.error("ENG DOCTOR ERROR:", error);

  return error?.message || "حدث خطأ غير معروف.";
}

function setFormBusy(form, busy) {
  const button = form?.querySelector('button[type="submit"]');

  if (button) {
    button.disabled = busy;
  }
}

// URL Validation
function validUrl(value) {
  if (!value) return true;

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    );
  } catch {
    return false;
  }
}

// Login
async function login() {
  if (loginButton) loginButton.disabled = true;

  message(loginMessage, "جاري تسجيل الدخول...");

  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    message(
      loginMessage,
      "فشل تسجيل الدخول: " + showError(error)
    );

    if (loginButton) loginButton.disabled = false;
  }
}

// Logout
async function logout() {
  try {
    await signOut(auth);
  } catch (error) {
    message(
      loginMessage,
      "فشل تسجيل الخروج: " + showError(error)
    );
  }
}

// App Form Mode
function setAddMode() {
  editingAppId = null;

  appForm?.reset();

  const title = $("appFormTitle");
  const submit = appForm?.querySelector('button[type="submit"]');

  if (title) title.textContent = "إضافة تطبيق جديد";
  if (submit) submit.textContent = "إضافة التطبيق";

  const cancel = $("cancelEditApp");

  if (cancel) cancel.remove();
}

function setEditMode(item) {
  editingAppId = item.id;

  $("appName").value = item.name || "";
  $("appDescription").value = item.description || "";
  $("appCategory").value = item.category || "other";
  $("appVersion").value = item.version || "";
  $("appIconUrl").value = item.iconUrl || "";
  $("appDownloadUrl").value = item.downloadUrl || "";
  $("appKeywords").value = item.keywords || "";
  $("appStatus").value = item.status || "draft";

  const title = $("appFormTitle");
  const submit = appForm?.querySelector('button[type="submit"]');

  if (title) title.textContent = "تعديل التطبيق";
  if (submit) submit.textContent = "حفظ التعديلات";

  if (!$("cancelEditApp")) {
    const cancel = document.createElement("button");

    cancel.id = "cancelEditApp";
    cancel.type = "button";
    cancel.className = "admin-submit";
    cancel.textContent = "إلغاء التعديل";

    cancel.addEventListener("click", setAddMode);

    appForm?.appendChild(cancel);
  }

  appForm?.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  message(appMessage, "أنت الآن تعدل التطبيق المحدد.");
}

// Load Apps
async function loadApps() {
  if (!currentUser || !appsList) return;

  appsList.textContent = "جاري تحميل التطبيقات...";

  if (refreshButton) refreshButton.disabled = true;

  try {
    const snapshot = await getDocs(
      collection(db, "apps")
    );

    appsCache = snapshot.docs.map(item => ({
      id: item.id,
      ...item.data()
    }));

    displayApps();

  } catch (error) {
    appsList.textContent =
      "تعذر تحميل التطبيقات: " + showError(error);

  } finally {
    if (refreshButton) refreshButton.disabled = false;
  }
}

// Display Apps
function displayApps() {
  if (!appsList) return;

  appsList.replaceChildren();

  if (appsCache.length === 0) {
    appsList.textContent = "لا توجد تطبيقات حتى الآن.";
    return;
  }

  appsCache.forEach(item => {
    const card = document.createElement("div");
    card.className = "admin-box";

    const name = document.createElement("h3");
    name.textContent = item.name || "بدون اسم";

    const category = document.createElement("p");
    category.textContent =
      "التصنيف: " + (item.category || "-");

    const version = document.createElement("p");
    version.textContent =
      "الإصدار: " + (item.version || "-");

    const status = document.createElement("p");
    status.textContent =
      "الحالة: " +
      (item.status === "published" ? "منشور" : "مسودة");

    const actions = document.createElement("div");
    actions.className = "admin-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "admin-submit";
    editButton.textContent = "تعديل";

    editButton.addEventListener("click", () => {
      setEditMode(item);
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "admin-submit";
    deleteButton.textContent = "حذف التطبيق";

    deleteButton.addEventListener("click", async () => {
      if (!currentUser) return;

      if (!confirm("هل تريد حذف هذا التطبيق نهائيًا؟")) {
        return;
      }

      deleteButton.disabled = true;

      try {
        await deleteDoc(doc(db, "apps", item.id));

        if (editingAppId === item.id) {
          setAddMode();
        }

        message(appMessage, "تم حذف التطبيق بنجاح.");

        await loadApps();

      } catch (error) {
        message(
          appMessage,
          "تعذر حذف التطبيق: " + showError(error)
        );

        deleteButton.disabled = false;
      }
    });

    actions.append(editButton, deleteButton);

    card.append(
      name,
      category,
      version,
      status,
      actions
    );

    appsList.appendChild(card);
  });
}

// Save App: Add or Edit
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
    updatedAt: serverTimestamp()
  };

  if (
    !data.name ||
    !data.description ||
    !data.version ||
    !data.iconUrl ||
    !data.downloadUrl
  ) {
    message(appMessage, "أكمل البيانات المطلوبة.");
    return;
  }

  if (
    !validUrl(data.iconUrl) ||
    !validUrl(data.downloadUrl)
  ) {
    message(
      appMessage,
      "تأكد من صحة روابط الصورة والتحميل."
    );
    return;
  }

  setFormBusy(appForm, true);

  try {
    if (editingAppId) {
      await updateDoc(
        doc(db, "apps", editingAppId),
        data
      );

      message(appMessage, "تم تعديل التطبيق بنجاح.");

    } else {
      await addDoc(
        collection(db, "apps"),
        {
          ...data,
          createdAt: serverTimestamp()
        }
      );

      message(appMessage, "تمت إضافة التطبيق بنجاح.");
    }

    setAddMode();

    await loadApps();

  } catch (error) {
    message(
      appMessage,
      "فشل حفظ التطبيق: " + showError(error)
    );

  } finally {
    setFormBusy(appForm, false);
  }
});

// Contact Fields
const contactFields = {
  whatsapp: "contactWhatsapp",
  facebook: "contactFacebook",
  instagram: "contactInstagram",
  telegram: "contactTelegram",
  youtube: "contactYoutube",
  tiktok: "contactTikTok",
  email: "contactEmail"
};

// Load Contact
async function loadContact() {
  if (!currentUser || !contactForm) return;

  try {
    const snapshot = await getDoc(
      doc(db, "settings", "contact")
    );

    if (!snapshot.exists()) {
      message(contactMessage, "لا توجد بيانات تواصل محفوظة.");
      return;
    }

    const data = snapshot.data();

    Object.entries(contactFields).forEach(([key, id]) => {
      const field = $(id);

      if (field) {
        field.value = data[key] || "";
      }
    });

    message(contactMessage, "تم تحميل بيانات التواصل.");

  } catch (error) {
    message(
      contactMessage,
      "تعذر تحميل بيانات التواصل: " + showError(error)
    );
  }
}

// Save Contact
contactForm?.addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser) {
    message(contactMessage, "يجب تسجيل الدخول أولاً.");
    return;
  }

  const data = {
    updatedAt: serverTimestamp()
  };

  for (const [key, id] of Object.entries(contactFields)) {
    const field = $(id);

    if (field) {
      data[key] = field.value.trim();
    }
  }

  for (const key of [
    "facebook",
    "instagram",
    "telegram",
    "youtube",
    "tiktok"
  ]) {
    if (data[key] && !validUrl(data[key])) {
      message(
        contactMessage,
        "رابط " + key + " غير صحيح."
      );
      return;
    }
  }

  if (
    data.email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
  ) {
    message(contactMessage, "البريد الإلكتروني غير صحيح.");
    return;
  }

  setFormBusy(contactForm, true);

  message(contactMessage, "جاري حفظ بيانات التواصل...");

  try {
    await setDoc(
      doc(db, "settings", "contact"),
      data,
      { merge: true }
    );

    message(
      contactMessage,
      "تم حفظ بيانات التواصل بنجاح."
    );

  } catch (error) {
    message(
      contactMessage,
      "فشل الحفظ: " + showError(error)
    );

  } finally {
    setFormBusy(contactForm, false);
  }
});

// Buttons
loginButton?.addEventListener("click", login);
logoutButton?.addEventListener("click", logout);
refreshButton?.addEventListener("click", loadApps);

// Authentication
async function initializeAuth() {
  try {
    await setPersistence(
      auth,
      browserLocalPersistence
    );

    onAuthStateChanged(auth, async user => {
      currentUser = null;

      if (!user) {
        if (adminContent) adminContent.hidden = true;

        if (loginButton) {
          loginButton.hidden = false;
          loginButton.disabled = false;
        }

        if (logoutButton) logoutButton.hidden = true;

        message(
          loginMessage,
          "سجل الدخول بحساب المدير للمتابعة."
        );

        return;
      }

      const correctEmail =
        user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

      if (!correctEmail || !user.emailVerified) {
        message(
          loginMessage,
          "هذا الحساب غير مصرح له بالدخول."
        );

        await signOut(auth);
        return;
      }

      currentUser = user;

      if (loginButton) loginButton.hidden = true;
      if (logoutButton) logoutButton.hidden = false;
      if (adminContent) adminContent.hidden = false;

      message(
        loginMessage,
        "تم تسجيل الدخول بنجاح."
      );

      await Promise.all([
        loadApps(),
        loadContact()
      ]);
    });

  } catch (error) {
    message(
      loginMessage,
      "خطأ في تشغيل Firebase: " + showError(error)
    );
  }
}

// Start
message(loginMessage, "جاري تشغيل لوحة الإدارة...");

initializeAuth();

console.log("ENG._.DOCTOR ADMIN READY");
