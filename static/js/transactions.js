// ── CONSTANTS ─────────────────────────────────────────────────────────────────
const COLORS_QUAL = [
  "#7c3aed", "#06b6d4", "#10b981", "#f59e0b",
  "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6",
];

// ── INDIA STATE CODES (RTO / number plate style) ──────────────────────────────
const STATE_CODES = {
  "Andhra Pradesh":                     "AP",
  "Arunachal Pradesh":                  "AR",
  "Assam":                              "AS",
  "Bihar":                              "BR",
  "Chhattisgarh":                       "CG",
  "Goa":                                "GA",
  "Gujarat":                            "GJ",
  "Haryana":                            "HR",
  "Himachal Pradesh":                   "HP",
  "Jharkhand":                          "JH",
  "Karnataka":                          "KA",
  "Kerala":                             "KL",
  "Madhya Pradesh":                     "MP",
  "Maharashtra":                        "MH",
  "Manipur":                            "MN",
  "Meghalaya":                          "ML",
  "Mizoram":                            "MZ",
  "Nagaland":                           "NL",
  "Odisha":                             "OD",
  "Punjab":                             "PB",
  "Rajasthan":                          "RJ",
  "Sikkim":                             "SK",
  "Tamil Nadu":                         "TN",
  "Telangana":                          "TG",
  "Tripura":                            "TR",
  "Uttar Pradesh":                      "UP",
  "Uttarakhand":                        "UK",
  "West Bengal":                        "WB",
  "Delhi":                              "DL",
  "Jammu & Kashmir":                    "JK",
  "Ladakh":                             "LA",
  "Chandigarh":                         "CH",
  "Puducherry":                         "PY",
  "Andaman & Nicobar Islands":          "AN",
  "Dadra & Nagar Haveli & Daman & Diu": "DN",
  "Lakshadweep":                        "LD",
};

// ── STATE ─────────────────────────────────────────────────────────────────────
const filters = { state: "", year: "", quarter: "", txn_type: "" };

// ── INIT ──────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  await loadFilters();
  await refreshAll();

  ["f-state", "f-year", "f-quarter", "f-txn-type"].forEach(id => {
    document.getElementById(id).addEventListener("change", e => {
      const key = id.replace("f-", "").replace("-", "_");
      filters[key === "txn_type" ? "txn_type" : key] = e.target.value;
      refreshAll();
    });
  });

  document.getElementById("reset-filters").addEventListener("click", () => {
    ["f-state", "f-year", "f-quarter", "f-txn-type"].forEach(id => {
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

  const typeSel = document.getElementById("f-txn-type");
  d.txn_types.forEach(t => typeSel.insertAdjacentHTML("beforeend", `<option value="${t}">${t}</option>`));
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
    loadTypeCharts(),
    loadStateBar(),
    loadDistrictChart(),
    loadDistrictAvgChart(),
  ]);
}

// ── KPI STRIP ─────────────────────────────────────────────────────────────────
async function loadKPIs() {
  const rows = await fetchJSON("/api/transactions/by-type" + qs());

  const totalAmount = rows.reduce((a, r) => a + (r.total_amount || 0), 0);
  const totalCount  = rows.reduce((a, r) => a + (r.total_count  || 0), 0);
  const avgValue    = totalCount ? totalAmount / totalCount : 0;
  const topType     = rows[0]?.transaction_type || "—";

  const kpis = [
    { icon: "💰", label: "Total Amount",       value: formatIndianNumber(totalAmount), accent: "var(--purple)" },
    { icon: "🔄", label: "Total Transactions", value: formatCount(totalCount),         accent: "var(--cyan)"   },
    { icon: "📊", label: "Avg. Value",         value: formatIndianNumber(avgValue),    accent: "var(--green)"  },
    { icon: "🏆", label: "Top Category",       value: topType, accent: "var(--amber)", small: true },
  ];

  document.getElementById("txn-kpi-grid").innerHTML = kpis.map(k => `
    <div class="kpi-card">
      <span class="kpi-icon">${k.icon}</span>
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-value" style="color: ${k.accent}; ${k.small ? 'font-size: 1.15rem;' : ''}">${k.value}</div>
    </div>
  `).join("");
}

// ── ROW 1: TYPE BREAKDOWN (2 donuts) ──────────────────────────────────────────
async function loadTypeCharts() {
  const rows = await fetchJSON("/api/transactions/by-type" + qs());

  if (!rows.length) {
    Plotly.purge("chart-type-amount");
    Plotly.purge("chart-type-count");
    document.getElementById("chart-type-amount").innerHTML = emptyState();
    document.getElementById("chart-type-count").innerHTML  = emptyState();
    return;
  }

  const labels = rows.map(r => r.transaction_type);

  Plotly.react("chart-type-amount", [{
    type: "pie",
    hole: 0.62,
    labels,
    values: rows.map(r => r.total_amount),
    marker: { colors: COLORS_QUAL, line: { color: "var(--bg-card)", width: 2 } },
    textinfo: "percent",
    textfont: { size: 12, color: "#fff" },
    hovertemplate: "<b>%{label}</b><br>Amount: ₹%{value:,.0f}<br>%{percent}<extra></extra>",
  }], {
    ...getPlotlyLayout({ height: 340 }),
    showlegend: true,
    legend: { orientation: "v", x: 1, y: 0.5, font: { size: 11 } },
    margin: { l: 10, r: 10, t: 10, b: 10 },
  }, { responsive: true, displayModeBar: false });

  Plotly.react("chart-type-count", [{
    type: "pie",
    hole: 0.62,
    labels,
    values: rows.map(r => r.total_count),
    marker: { colors: COLORS_QUAL, line: { color: "var(--bg-card)", width: 2 } },
    textinfo: "percent",
    textfont: { size: 12, color: "#fff" },
    hovertemplate: "<b>%{label}</b><br>Count: %{value:,.0f}<br>%{percent}<extra></extra>",
  }], {
    ...getPlotlyLayout({ height: 340 }),
    showlegend: true,
    legend: { orientation: "v", x: 1, y: 0.5, font: { size: 11 } },
    margin: { l: 10, r: 10, t: 10, b: 10 },
  }, { responsive: true, displayModeBar: false });
}

// ── ROW 2: STATE BAR ──────────────────────────────────────────────────────────
async function loadStateBar() {
  const rows = await fetchJSON("/api/transactions/by-state" + qs());
  const top15 = rows.slice(0, 15);

  if (!top15.length) {
    Plotly.purge("chart-state-bar");
    document.getElementById("chart-state-bar").innerHTML = emptyState();
    return;
  }

  Plotly.react("chart-state-bar", [{
    type: "bar",
    x: top15.map(r => r.state),
    y: top15.map(r => r.total_amount),
    marker: {
      color: top15.map((_, i) => `rgba(124, 58, 237, ${1 - (i / top15.length) * 0.5})`),
      line: { color: "#7c3aed", width: 0.5 },
    },
    hovertemplate: "<b>%{x}</b><br>Amount: ₹%{y:,.0f}<extra></extra>",
  }], {
    ...getPlotlyLayout({ height: 380, margin: { l: 60, r: 20, t: 10, b: 110 } }),
    xaxis: { tickangle: -40, tickfont: { size: 10 } },
    yaxis: { tickfont: { size: 10 } },
  }, { responsive: true, displayModeBar: false });
}

// ── ROW 3a: DISTRICT VOLUME (respects state filter) ───────────────────────────
async function loadDistrictChart() {
  const rows = await fetchJSON("/api/transactions/by-district" + qs({ limit: 15 }));

  const title = filters.state
    ? `Top 15 Districts in ${filters.state} by Amount`
    : "Top 15 Districts by Amount (All India)";
  document.getElementById("district-title").textContent = title;

  if (!rows.length) {
    Plotly.purge("chart-district");
    document.getElementById("chart-district").innerHTML = emptyState();
    return;
  }

  const labels = rows.map(r => `${r.district} (${STATE_CODES[r.state] || "??"})`);

  Plotly.react("chart-district", [{
    type: "bar",
    orientation: "h",
    x: rows.map(r => r.total_amount).reverse(),
    y: labels.reverse(),
    marker: {
      color: rows.map((_, i) => `rgba(6, 182, 212, ${0.4 + (i / rows.length) * 0.6})`).reverse(),
      line: { color: "#06b6d4", width: 0.5 },
    },
    hovertemplate: "<b>%{y}</b><br>Amount: ₹%{x:,.0f}<extra></extra>",
  }], {
    ...getPlotlyLayout({ height: 400, margin: { l: 180, r: 20, t: 10, b: 40 } }),
    yaxis: { tickfont: { size: 10 } },
    xaxis: { tickfont: { size: 9 } },
  }, { responsive: true, displayModeBar: false });
}

// ── ROW 3b: DISTRICT AVG VALUE (Value king vs Volume king) ────────────────────
async function loadDistrictAvgChart() {
  const rows = await fetchJSON("/api/transactions/by-district-avg" + qs({ limit: 15 }));

  const title = filters.state
    ? `Top 15 Districts in ${filters.state} by Avg. Value`
    : "Top 15 Districts by Avg. Transaction Value (All India)";
  document.getElementById("avg-title").textContent = title;

  if (!rows.length) {
    Plotly.purge("chart-district-avg");
    document.getElementById("chart-district-avg").innerHTML = emptyState();
    return;
  }

  const labels = rows.map(r => `${r.district} (${STATE_CODES[r.state] || "??"})`);

  Plotly.react("chart-district-avg", [{
    type: "bar",
    orientation: "h",
    x: rows.map(r => r.avg_value).reverse(),
    y: labels.reverse(),
    marker: {
      color: rows.map((_, i) => `rgba(245, 158, 11, ${0.4 + (i / rows.length) * 0.6})`).reverse(),
      line: { color: "#f59e0b", width: 0.5 },
    },
    hovertemplate: "<b>%{y}</b><br>Avg. Value: ₹%{x:,.0f}<extra></extra>",
  }], {
    ...getPlotlyLayout({ height: 400, margin: { l: 180, r: 20, t: 10, b: 40 } }),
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