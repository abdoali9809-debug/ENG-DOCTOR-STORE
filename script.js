
// ENG._.DOCTOR - Main Functions

const themeToggle = document.getElementById("themeToggle");
const menuToggle = document.getElementById("menuToggle");
const nav = document.querySelector(".nav");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");

// Theme
const savedTheme = localStorage.getItem("eng-theme") || "dark";
document.documentElement.setAttribute("data-theme", savedTheme);

function updateThemeButton() {
  themeToggle.textContent =
    document.documentElement.getAttribute("data-theme") === "dark"
      ? "☀️"
      : "🌙";
}

updateThemeButton();

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";

  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("eng-theme", next);
  updateThemeButton();
});

// Mobile Menu
menuToggle.addEventListener("click", () => {
  nav.classList.toggle("show");
});

document.querySelectorAll(".nav a").forEach(link => {
  link.addEventListener("click", () => {
    nav.classList.remove("show");
  });
});

// Search
function searchApps() {
  const query = searchInput.value.trim().toLowerCase();

  document.querySelectorAll(".app-card").forEach(card => {
    const content = card.textContent.toLowerCase();
    const keywords = (card.dataset.keywords || "").toLowerCase();

    card.style.display =
      content.includes(query) || keywords.includes(query)
        ? ""
        : "none";
  });
}

searchInput.addEventListener("input", searchApps);

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  searchApps();
  searchInput.focus();
});

// Categories
document.querySelectorAll(".category").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    const category = button.dataset.category;

    document.querySelectorAll(".app-card").forEach(card => {
      card.style.display =
        category === "all" || card.dataset.category === category
          ? ""
          : "none";
    });

    searchApps();
  });
});

console.log("ENG._.DOCTOR is ready!");
