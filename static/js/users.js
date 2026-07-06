// ── STATE CODES (shared style) ────────────────────────────────────────────────
const STATE_CODES = {
  "Andhra Pradesh":"AP","Arunachal Pradesh":"AR","Assam":"AS","Bihar":"BR",
  "Chhattisgarh":"CG","Goa":"GA","Gujarat":"GJ","Haryana":"HR",
  "Himachal Pradesh":"HP","Jharkhand":"JH","Karnataka":"KA","Kerala":"KL",
  "Madhya Pradesh":"MP","Maharashtra":"MH","Manipur":"MN","Meghalaya":"ML",
  "Mizoram":"MZ","Nagaland":"NL","Odisha":"OD","Punjab":"PB","Rajasthan":"RJ",
  "Sikkim":"SK","Tamil Nadu":"TN","Telangana":"TG","Tripura":"TR",
  "Uttar Pradesh":"UP","Uttarakhand":"UK","West Bengal":"WB","Delhi":"DL",
  "Jammu & Kashmir":"JK","Ladakh":"LA","Chandigarh":"CH","Puducherry":"PY",
  "Andaman & Nicobar Islands":"AN","Dadra & Nagar Haveli & Daman & Diu":"DN",
  "Lakshadweep":"LD",
};

const BRAND_COLORS = [
  "#7c3aed", "#06b6d4", "#10b981", "#f59e0b",
  "#ef4444", "#ec4899", "#14b8a6", "#8b5cf6",
  "#3b82f6", "#eab308", "#f97316", "#22d3ee",
];

// ── FILTER STATE ──────────────────────────────────────────────────────────────
const filters = { state: "", year: "", quarter: "" };

// ── INIT ──────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  await loadFilters();
  await refreshAll();

  ["f-state", "f-year", "f-quarter"].forEach(id => {
    document.getElementById(id).addEventListener("change", e => {
      const key = id.replace("f-", "");
      filters[key] = e.target.value;
      refreshAll();
    });
  });

  document.getElementById("reset-filters").addEventListener("click", () => {
    ["f-state", "f-year", "f-quarter"].forEach(id => {
      document.getElementById(id).value = "";
    });
    Object.keys(filters).forEach(k => filters[k] = "");
    refreshAll();
  });
});

// ── LOAD FILTER OPTIONS ───────────────────────────────────────────────────────
async function loadFilters() {
  const d = await fetchJSON("/api/filters");

  const stateSel = document.getElementById("f-state");
  d.states.forEach(s => stateSel.insertAdjacentHTML("beforeend", `<option value="${s}">${s}</option>`));

  const yearSel = document.getElementById("f-year");
  d.years.forEach(y => yearSel.insertAdjacentHTML("beforeend", `<option value="${y}">${y}</option>`));
}

// ── QUERY STRING BUILDER ──────────────────────────────────────────────────────
function qs(extra = {}) {
  const merged = { ...filters, ...extra };
  const params = Object.entries(merged)
    .filter(([_, v]) => v !== "" && v !== null && v !== undefined)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`);
  return params.length ? "?" + params.join("&") : "";
}

// ── REFRESH ALL ───────────────────────────────────────────────────────────────
async function refreshAll() {
  await Promise.all([
    loadKPIs(),
    loadBrandChart(),
    loadStateUsersChart(),
    loadDistrictRegChart(),
    loadDistrictOpensChart(),
  ]);
}

// ── KPI STRIP ─────────────────────────────────────────────────────────────────
async function loadKPIs() {
  const brands = await fetchJSON("/api/users/by-brand" + qs());
  const dists  = await fetchJSON("/api/users/by-district" + qs({ limit: 1000 }));

  const totalUsers = brands.reduce((a, r) => a + (r.total_users || 0), 0);
  const topBrand   = brands[0]?.brand || "—";
  const uniqBrands = brands.length;
  const totalOpens = dists.reduce((a, r) => a + (r.total_app_opens || 0), 0);

  const kpis = [
    { icon: "👥", label: "Total Registered Users", value: formatCount(totalUsers), accent: "var(--green)"  },
    { icon: "🏆", label: "Top Device Brand",       value: topBrand,                accent: "var(--purple)", small: true },
    { icon: "📱", label: "Unique Brands",          value: uniqBrands,              accent: "var(--cyan)"   },
    { icon: "🔥", label: "Total App Opens",        value: formatCount(totalOpens), accent: "var(--amber)"  },
  ];

  document.getElementById("user-kpi-grid").innerHTML = kpis.map(k => `
    <div class="kpi-card">
      <span class="kpi-icon">${k.icon}</span>
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-value" style="color: ${k.accent}; ${k.small ? 'font-size: 1.15rem;' : ''}">${k.value}</div>
    </div>
  `).join("");
}

// ── ROW 1: BRAND DONUT + LEADERBOARD ──────────────────────────────────────────
async function loadBrandChart() {
  const rows = await fetchJSON("/api/users/by-brand" + qs());

  if (!rows.length) {
    Plotly.purge("chart-brand-donut");
    document.getElementById("chart-brand-donut").innerHTML = emptyState();
    document.getElementById("brand-leaderboard").innerHTML = "";
    return;
  }

  // Donut
  Plotly.react("chart-brand-donut", [{
    type: "pie",
    hole: 0.65,
    labels: rows.map(r => r.brand),
    values: rows.map(r => r.total_users),
    marker: { colors: BRAND_COLORS, line: { color: "var(--bg-card)", width: 2 } },
    textinfo: "percent",
    textfont: { size: 11, color: "#fff" },
    hovertemplate: "<b>%{label}</b><br>Users: %{value:,.0f}<br>%{percent}<extra></extra>",
  }], {
    ...getPlotlyLayout({ height: 400 }),
    showlegend: true,
    legend: { orientation: "v", x: 1, y: 0.5, font: { size: 11 } },
    margin: { l: 10, r: 10, t: 10, b: 10 },
  }, { responsive: true, displayModeBar: false });

  // Leaderboard (right side)
  const total = rows.reduce((a, r) => a + r.total_users, 0);
  const top   = rows.slice(0, 10);

  document.getElementById("brand-leaderboard").innerHTML = top.map((r, i) => {
    const pct = ((r.total_users / total) * 100).toFixed(1);
    const color = BRAND_COLORS[i % BRAND_COLORS.length];
    return `
      <div class="flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors">
        <div class="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
             style="background: ${color};">
          ${i + 1}
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-sm font-semibold text-[var(--text-primary)] truncate">${r.brand}</div>
          <div class="w-full h-1.5 mt-1 bg-[var(--bg-secondary)] rounded-full overflow-hidden">
            <div class="h-full rounded-full" style="width: ${pct}%; background: ${color};"></div>
          </div>
        </div>
        <div class="text-xs font-mono text-[var(--text-muted)] flex-shrink-0">${pct}%</div>
      </div>
    `;
  }).join("");
}

// ── ROW 2: USERS BY STATE ─────────────────────────────────────────────────────
async function loadStateUsersChart() {
  // state filter here doesn't make sense (result would be 1 bar) — ignore it
  const localFilters = { year: filters.year, quarter: filters.quarter };
  const params = Object.entries(localFilters)
    .filter(([_, v]) => v !== "")
    .map(([k, v]) => `${k}=${v}`).join("&");
  const url = "/api/users/by-state" + (params ? "?" + params : "");

  const rows = await fetchJSON(url);
  const top15 = rows.slice(0, 15);

  if (!top15.length) {
    Plotly.purge("chart-state-users");
    document.getElementById("chart-state-users").innerHTML = emptyState();
    return;
  }

  Plotly.react("chart-state-users", [{
    type: "bar",
    x: top15.map(r => r.state),
    y: top15.map(r => r.total_users),
    marker: {
      color: top15.map((_, i) => `rgba(16, 185, 129, ${1 - (i / top15.length) * 0.5})`),
      line: { color: "#10b981", width: 0.5 },
    },
    hovertemplate: "<b>%{x}</b><br>Users: %{y:,.0f}<extra></extra>",
  }], {
    ...getPlotlyLayout({ height: 380, margin: { l: 60, r: 20, t: 10, b: 110 } }),
    xaxis: { tickangle: -40, tickfont: { size: 10 } },
    yaxis: { tickfont: { size: 10 } },
  }, { responsive: true, displayModeBar: false });
}

// ── ROW 3a: DISTRICT REGISTERED USERS ─────────────────────────────────────────
async function loadDistrictRegChart() {
  const rows = await fetchJSON("/api/users/by-district" + qs({ limit: 15 }));

  const title = filters.state
    ? `Top 15 Districts in ${filters.state} by Registered Users`
    : "Top 15 Districts by Registered Users (All India)";
  document.getElementById("dist-reg-title").textContent = title;

  if (!rows.length) {
    Plotly.purge("chart-district-reg");
    document.getElementById("chart-district-reg").innerHTML = emptyState();
    return;
  }

  Plotly.react("chart-district-reg", [{
    type: "bar",
    orientation: "h",
    x: rows.map(r => r.total_registered).reverse(),
    y: rows.map(r => r.district).reverse(),
    marker: {
      color: rows.map((_, i) => `rgba(6, 182, 212, ${0.4 + (i / rows.length) * 0.6})`).reverse(),
      line: { color: "#06b6d4", width: 0.5 },
    },
    hovertemplate: "<b>%{y}</b><br>Registered: %{x:,.0f}<extra></extra>",
  }], {
    ...getPlotlyLayout({ height: 400, margin: { l: 140, r: 20, t: 10, b: 40 } }),
    yaxis: { tickfont: { size: 10 } },
    xaxis: { tickfont: { size: 9 } },
  }, { responsive: true, displayModeBar: false });
}

// ── ROW 3b: DISTRICT APP OPENS (engagement) ───────────────────────────────────
async function loadDistrictOpensChart() {
  // Fetch a bigger set then sort locally by app_opens
  const rows = await fetchJSON("/api/users/by-district" + qs({ limit: 200 }));
  const sorted = rows
    .filter(r => r.total_app_opens > 0)
    .sort((a, b) => b.total_app_opens - a.total_app_opens)
    .slice(0, 15);

  const title = filters.state
    ? `Top 15 Districts in ${filters.state} by App Opens`
    : "Top 15 Districts by App Opens (All India)";
  document.getElementById("dist-open-title").textContent = title;

  if (!sorted.length) {
    Plotly.purge("chart-district-opens");
    document.getElementById("chart-district-opens").innerHTML = emptyState();
    return;
  }

  Plotly.react("chart-district-opens", [{
    type: "bar",
    orientation: "h",
    x: sorted.map(r => r.total_app_opens).reverse(),
    y: sorted.map(r => r.district).reverse(),
    marker: {
      color: sorted.map((_, i) => `rgba(245, 158, 11, ${0.4 + (i / sorted.length) * 0.6})`).reverse(),
      line: { color: "#f59e0b", width: 0.5 },
    },
    hovertemplate: "<b>%{y}</b><br>App Opens: %{x:,.0f}<extra></extra>",
  }], {
    ...getPlotlyLayout({ height: 400, margin: { l: 140, r: 20, t: 10, b: 40 } }),
    yaxis: { tickfont: { size: 10 } },
    xaxis: { tickfont: { size: 9 } },
  }, { responsive: true, displayModeBar: false });
}

// ── EMPTY STATE ───────────────────────────────────────────────────────────────
function emptyState() {
  return `
    <div class="h-full flex items-center justify-center text-[var(--text-muted)] text-sm">
      <div class="text-center">
        <div class="text-3xl mb-2">📭</div>
        <div>No data for the selected filters</div>
      </div>
    </div>
  `;
}