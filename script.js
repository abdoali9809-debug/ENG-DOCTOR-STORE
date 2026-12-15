
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
  getFirestore,
  collection,
  getDocs,
  doc,
  getDoc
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

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// HTML Elements
const appsGrid = document.getElementById("appsGrid");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const appCount = document.getElementById("appCount");
const themeToggle = document.getElementById("themeToggle");
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const currentYear = document.getElementById("currentYear");

let allApps = [];
let selectedCategory = "all";

// Current Year
if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

// Theme
const savedTheme = localStorage.getItem("engDoctorTheme");

if (savedTheme === "light") {
  document.body.classList.remove("dark-mode");
} else {
  document.body.classList.add("dark-mode");
}

function updateThemeIcon() {
  if (!themeToggle) return;

  const isDark = document.body.classList.contains("dark-mode");
  themeToggle.textContent = isDark ? "☀" : "☾";
}

updateThemeIcon();

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    localStorage.setItem(
      "engDoctorTheme",
      isDark ? "dark" : "light"
    );

    updateThemeIcon();
  });
}

// Mobile Menu
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    mainNav.classList.toggle("show");
  });

  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("show");
    });
  });
}

// Safe Text
function createTextElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  element.textContent = text || "";

  return element;
}

// Load Apps
async function loadApps() {
  if (!appsGrid) return;

  appsGrid.textContent = "جاري تحميل التطبيقات...";

  try {
    const snapshot = await getDocs(collection(db, "apps"));

    allApps = snapshot.docs
      .map(item => ({
        id: item.id,
        ...item.data()
      }))
      .filter(item => item.status === "published");

    displayApps();

  } catch (error) {
    console.error("Apps loading error:", error);

    appsGrid.textContent =
      "حدث خطأ أثناء تحميل التطبيقات. حاول مرة أخرى.";
  }
}

// Create App Card
function createAppCard(item) {
  const card = document.createElement("article");
  card.className = "app-card";

  if (item.iconUrl) {
    const image = document.createElement("img");

    image.src = item.iconUrl;
    image.alt = item.name || "App icon";
    image.loading = "lazy";

    image.onerror = () => {
      image.remove();
    };

    card.appendChild(image);
  }

  card.appendChild(
    createTextElement("h3", "", item.name || "تطبيق بدون اسم")
  );

  card.appendChild(
    createTextElement(
      "p",
      "",
      item.description || "لا يوجد وصف لهذا التطبيق."
    )
  );

  if (item.category) {
    card.appendChild(
      createTextElement("p", "", "التصنيف: " + item.category)
    );
  }

  if (item.version) {
    card.appendChild(
      createTextElement("p", "", "الإصدار: " + item.version)
    );
  }

  const downloadUrl = getSafeUrl(item.downloadUrl);

  if (downloadUrl) {
    const button = document.createElement("a");

    button.href = downloadUrl;
    button.target = "_blank";
    button.rel = "noopener noreferrer";
    button.className = "download-btn";
    button.textContent = "تحميل التطبيق";

    card.appendChild(button);
  }

  return card;
}

// Display Apps
function displayApps() {
  if (!appsGrid) return;

  const searchTerm = searchInput
    ? searchInput.value.trim().toLowerCase()
    : "";

  const filteredApps = allApps.filter(item => {
    const matchesCategory =
      selectedCategory === "all" ||
      item.category === selectedCategory;

    const searchableText = [
      item.name,
      item.description,
      item.category,
      item.keywords
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  appsGrid.replaceChildren();

  if (filteredApps.length === 0) {
    appsGrid.textContent = "لا توجد تطبيقات مطابقة.";
  } else {
    filteredApps.forEach(item => {
      appsGrid.appendChild(createAppCard(item));
    });
  }

  if (appCount) {
    appCount.textContent =
      "عدد التطبيقات: " + filteredApps.length;
  }
}

// Search
if (searchInput) {
  searchInput.addEventListener("input", displayApps);
}

if (clearSearch) {
  clearSearch.addEventListener("click", () => {
    if (searchInput) {
      searchInput.value = "";
    }

    displayApps();
  });
}

// Categories
document.querySelectorAll(".categories button").forEach(button => {
  button.addEventListener("click", () => {
    document
      .querySelectorAll(".categories button")
      .forEach(item => item.classList.remove("active"));

    button.classList.add("active");

    selectedCategory =
      button.dataset.category || button.dataset.filter || "all";

    displayApps();
  });
});

// Validate URLs
function getSafeUrl(value) {
  if (!value || typeof value !== "string") return null;

  try {
    const url = new URL(value.trim());

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

// Contact Links
function setContactLink(id, value, type) {
  const element = document.getElementById(id);

  if (!element) return;

  element.hidden = true;
  element.removeAttribute("href");

  if (!value) return;

  let finalUrl = null;

  if (type === "email") {
    const email = String(value).trim();

    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      finalUrl = "mailto:" + email;
    }

  } else if (type === "whatsapp") {
    const raw = String(value).trim();

    if (/^https?:\/\//i.test(raw)) {
      const safeUrl = getSafeUrl(raw);

      if (safeUrl && new URL(safeUrl).hostname === "wa.me") {
        finalUrl = safeUrl;
      }
    } else {
      const phone = raw.replace(/\D/g, "");

      if (phone.length >= 10 && phone.length <= 15) {
        finalUrl = "https://wa.me/" + phone;
      }
    }

  } else {
    finalUrl = getSafeUrl(String(value).trim());
  }

  if (!finalUrl) return;

  element.href = finalUrl;

  if (type !== "email") {
    element.target = "_blank";
    element.rel = "noopener noreferrer";
  }

  element.hidden = false;
}

// Load Contact Settings
async function loadContactSettings() {
  const status = document.getElementById("contactStatus");

  try {
    const snapshot = await getDoc(doc(db, "settings", "contact"));

    if (!snapshot.exists()) {
      if (status) {
        status.textContent = "لا توجد روابط تواصل متاحة حاليًا.";
      }
      return;
    }

    const data = snapshot.data();

    setContactLink("contactWhatsapp", data.whatsapp, "whatsapp");
    setContactLink("contactFacebook", data.facebook, "url");
    setContactLink("contactTelegram", data.telegram, "url");
    setContactLink("contactTikTok", data.tiktok, "url");
    setContactLink("contactInstagram", data.instagram, "url");
    setContactLink("contactYoutube", data.youtube, "url");
    setContactLink("contactEmail", data.email, "email");

    const hasLinks = [
      "contactWhatsapp",
      "contactFacebook",
      "contactTelegram",
      "contactTikTok",
      "contactInstagram",
      "contactYoutube",
      "contactEmail"
    ].some(id => {
      const element = document.getElementById(id);
      return element && !element.hidden;
    });

    if (status) {
      status.textContent = hasLinks
        ? ""
        : "لا توجد روابط تواصل متاحة حاليًا.";
    }

  } catch (error) {
    console.error("Contact loading error:", error);

    if (status) {
      status.textContent = "تعذر تحميل روابط التواصل.";
    }
  }
}

// Start
loadApps();
loadContactSettings();
