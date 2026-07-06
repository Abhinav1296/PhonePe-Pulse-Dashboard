// ── THEME TOGGLE ──────────────────────────────────────────────────────────────
const htmlEl      = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");
const themeIcon   = document.getElementById("theme-icon");

const THEMES = { dark: "light", light: "dark" };
const ICONS  = { dark: "🌙", light: "☀️" };

function applyTheme(theme) {
  htmlEl.setAttribute("data-theme", theme);
  themeIcon.textContent = ICONS[theme];
  localStorage.setItem("theme", theme);
}

// Load saved theme
const savedTheme = localStorage.getItem("theme") || "dark";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const current = htmlEl.getAttribute("data-theme") || "dark";
  const next    = THEMES[current];
  applyTheme(next);
  redrawAllCharts();
});

// ── MOBILE MENU ───────────────────────────────────────────────────────────────
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mobileMenu    = document.getElementById("mobile-menu");

mobileMenuBtn?.addEventListener("click", () => {
  mobileMenu.classList.toggle("hidden");
});

// ── PLOTLY THEME HELPER ───────────────────────────────────────────────────────
function getPlotlyLayout(overrides = {}) {
  const isDark = htmlEl.getAttribute("data-theme") === "dark";
  return Object.assign({
    paper_bgcolor: isDark ? "#16161f" : "#ffffff",
    plot_bgcolor:  isDark ? "#16161f" : "#ffffff",
    font:  { color: isDark ? "#a0a0b8" : "#4a4a6a", family: "Inter, sans-serif", size: 12 },
    xaxis: { gridcolor: isDark ? "#2a2a3a" : "#e2e2ee", zerolinecolor: isDark ? "#2a2a3a" : "#e2e2ee" },
    yaxis: { gridcolor: isDark ? "#2a2a3a" : "#e2e2ee", zerolinecolor: isDark ? "#2a2a3a" : "#e2e2ee" },
    margin: { l: 50, r: 20, t: 40, b: 50 },
    legend: { bgcolor: "rgba(0,0,0,0)", font: { size: 11 } },
    hoverlabel: {
      bgcolor: isDark ? "#1e1e2a" : "#ffffff",
      bordercolor: "#7c3aed",
      font: { color: isDark ? "#f1f1f3" : "#0f0f1a", size: 12 }
    },
  }, overrides);
}

// ── RE-RENDER CHARTS ON THEME SWITCH ──────────────────────────────────────────
function redrawAllCharts() {
  const isDark = htmlEl.getAttribute("data-theme") === "dark";
  document.querySelectorAll(".plotly-graph-div").forEach(el => {
    if (!el.layout) return;

    const themedLayout = {
      "paper_bgcolor":       isDark ? "#16161f" : "#ffffff",
      "plot_bgcolor":        isDark ? "#16161f" : "#ffffff",
      "font.color":          isDark ? "#a0a0b8" : "#4a4a6a",
      "xaxis.gridcolor":     isDark ? "#2a2a3a" : "#e2e2ee",
      "xaxis.zerolinecolor": isDark ? "#2a2a3a" : "#e2e2ee",
      "yaxis.gridcolor":     isDark ? "#2a2a3a" : "#e2e2ee",
      "yaxis.zerolinecolor": isDark ? "#2a2a3a" : "#e2e2ee",
      "hoverlabel.bgcolor":  isDark ? "#1e1e2a" : "#ffffff",
      "hoverlabel.font.color": isDark ? "#f1f1f3" : "#0f0f1a",
    };

    // For maps (mapbox), update style too
    if (el.layout.mapbox) {
      themedLayout["mapbox.style"] = isDark ? "carto-darkmatter" : "carto-positron";
    }

    Plotly.relayout(el, themedLayout);
  });
}

// ── FORMAT HELPERS ────────────────────────────────────────────────────────────
function formatIndianNumber(num) {
  if (!num && num !== 0) return "—";
  if (num >= 1e12) return "₹" + (num / 1e12).toFixed(2) + "L Cr";
  if (num >= 1e9)  return "₹" + (num / 1e9).toFixed(2)  + "Bn";
  if (num >= 1e7)  return "₹" + (num / 1e7).toFixed(2)  + "Cr";
  if (num >= 1e5)  return "₹" + (num / 1e5).toFixed(2)  + "L";
  return "₹" + num.toLocaleString("en-IN");
}

function formatCount(num) {
  if (!num && num !== 0) return "—";
  if (num >= 1e9)  return (num / 1e9).toFixed(2)  + "B";
  if (num >= 1e7)  return (num / 1e7).toFixed(2)  + "Cr";
  if (num >= 1e5)  return (num / 1e5).toFixed(2)  + "L";
  if (num >= 1e3)  return (num / 1e3).toFixed(1)  + "K";
  return num.toLocaleString("en-IN");
}

// ── FETCH HELPER ──────────────────────────────────────────────────────────────
async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

// expose globally
window.htmlEl             = htmlEl;
window.getPlotlyLayout    = getPlotlyLayout;
window.redrawAllCharts    = redrawAllCharts;
window.formatIndianNumber = formatIndianNumber;
window.formatCount        = formatCount;
window.fetchJSON          = fetchJSON;