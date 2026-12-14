
// ENG._.DOCTOR - Firebase & Main Functions

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
  getFirestore,
  collection,
  getDocs,
  query,
  where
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

// Main Elements
const themeToggle = document.getElementById("themeToggle");
const menuToggle = document.getElementById("menuToggle");
const nav = document.querySelector(".nav");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const appsGrid = document.getElementById("appsGrid");
const appCount = document.getElementById("appCount");

// Theme
const savedTheme = localStorage.getItem("eng-theme") || "dark";
document.documentElement.setAttribute("data-theme", savedTheme);

function updateThemeButton() {
  if (!themeToggle) return;

  themeToggle.textContent =
    document.documentElement.getAttribute("data-theme") === "dark"
      ? "☀️"
      : "🌙";
}

updateThemeButton();

themeToggle?.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";

  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("eng-theme", next);
  updateThemeButton();
});

// Mobile Menu
menuToggle?.addEventListener("click", () => {
  nav?.classList.toggle("show");
});

document.querySelectorAll(".nav a").forEach(link => {
  link.addEventListener("click", () => {
    nav?.classList.remove("show");
  });
});

// App Filters
let selectedCategory = "all";

function filterApps() {
  const queryText = searchInput?.value.trim().toLowerCase() || "";
  const cards = document.querySelectorAll(".app-card");

  cards.forEach(card => {
    const content = card.textContent.toLowerCase();
    const keywords = (card.dataset.keywords || "").toLowerCase();

    const matchesSearch =
      content.includes(queryText) || keywords.includes(queryText);

    const matchesCategory =
      selectedCategory === "all" ||
      card.dataset.category === selectedCategory;

    card.style.display =
      matchesSearch && matchesCategory ? "" : "none";
  });
}

searchInput?.addEventListener("input", filterApps);

clearSearch?.addEventListener("click", () => {
  if (!searchInput) return;

  searchInput.value = "";
  filterApps();
  searchInput.focus();
});

// Categories
document.querySelectorAll(".category").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");
    selectedCategory = button.dataset.category || "all";

    filterApps();
  });
});

// Create App Card
function createAppCard(data) {
  const card = document.createElement("article");
  card.className = "app-card";

  card.dataset.category = data.category || "other";
  card.dataset.keywords = data.keywords || "";

  const icon = document.createElement("img");
  icon.className = "app-icon";
  icon.alt = data.name || "App icon";
  icon.loading = "lazy";

  if (data.iconUrl) {
    icon.src = data.iconUrl;
  }

  const name = document.createElement("h3");
  name.textContent = data.name || "Untitled App";

  const description = document.createElement("p");
  description.textContent = data.description || "";

  const version = document.createElement("small");
  version.textContent = "Version: " + (data.version || "1.0");

  const download = document.createElement("a");
  download.className = "download-btn";
  download.textContent = "Download";

  if (data.downloadUrl) {
    download.href = data.downloadUrl;
    download.target = "_blank";
    download.rel = "noopener noreferrer";
  } else {
    download.textContent = "Not available";
    download.setAttribute("aria-disabled", "true");
  }

  card.append(icon, name, description, version, download);

  return card;
}

// Load Published Apps from Firestore
async function loadApps() {
  if (!appsGrid) return;

  appsGrid.innerHTML = "<p>Loading apps...</p>";

  try {
    const appsQuery = query(
      collection(db, "apps"),
      where("status", "==", "published")
    );

    const snapshot = await getDocs(appsQuery);

    appsGrid.innerHTML = "";

    snapshot.forEach(documentSnapshot => {
      const appData = documentSnapshot.data();
      appsGrid.appendChild(createAppCard(appData));
    });

    if (appCount) {
      appCount.textContent = snapshot.size;
    }

    if (snapshot.empty) {
      appsGrid.innerHTML =
        '<p class="empty-state">No apps available yet.</p>';
    }

    filterApps();

  } catch (error) {
    console.error("Firebase error:", error);

    appsGrid.innerHTML =
      '<p class="empty-state">Could not load apps. Please try again later.</p>';
  }
}

// Start
loadApps();

console.log("ENG._.DOCTOR is ready!");
