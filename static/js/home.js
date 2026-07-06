// ── CONSTANTS ─────────────────────────────────────────────────────────────────
const PURPLE_SCALE = [
  [0,    "#1a0533"],
  [0.15, "#2d0a5e"],
  [0.35, "#4c1d95"],
  [0.55, "#6d28d9"],
  [0.75, "#7c3aed"],
  [0.9,  "#a78bfa"],
  [1,    "#ddd6fe"],
];

// ── INIT ──────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  await loadFilters();
  await Promise.all([
    loadKPIs(),
    loadMap(),
    loadTrend(),
    loadTopStates(),
  ]);

  ["map-year", "map-quarter", "map-metric"].forEach(id => {
    document.getElementById(id)?.addEventListener("change", loadMap);
  });
});

// ── FILTERS ───────────────────────────────────────────────────────────────────
async function loadFilters() {
  const data = await fetchJSON("/api/filters");
  const yearSel = document.getElementById("map-year");
  data.years.forEach(y => {
    const opt = document.createElement("option");
    opt.value = y; opt.textContent = y;
    yearSel.appendChild(opt);
  });
}

// ── KPI CARDS ─────────────────────────────────────────────────────────────────
async function loadKPIs() {
  const d = await fetchJSON("/api/home/kpis");

  const kpis = [
    { icon: "💸", label: "Total Transaction Amount", value: formatIndianNumber(d.total_amount),   sub: "Across all years & states", accent: "var(--purple)" },
    { icon: "🔄", label: "Total Transactions",       value: formatCount(d.total_transactions),    sub: "All transaction types",      accent: "var(--cyan)"   },
    { icon: "👥", label: "Registered Users",         value: formatCount(d.total_users),           sub: "Across all device brands",   accent: "var(--green)"  },
    { icon: "🛡️", label: "Insurance Policies",       value: formatCount(d.total_insurance),       sub: "PhonePe insurance data",     accent: "var(--amber)"  },
  ];

  document.getElementById("kpi-grid").innerHTML = kpis.map(k => `
    <div class="kpi-card">
      <span class="kpi-icon">${k.icon}</span>
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-value" style="color: ${k.accent}">${k.value}</div>
      <div class="kpi-sub">${k.sub}</div>
    </div>
  `).join("");
}

// ── INDIA MAP ─────────────────────────────────────────────────────────────────
async function loadMap() {
  const year    = document.getElementById("map-year")?.value    || "";
  const quarter = document.getElementById("map-quarter")?.value || "";
  const metric  = document.getElementById("map-metric")?.value  || "total_amount";

  let url = "/api/home/map";
  const params = [];
  if (year)    params.push(`year=${year}`);
  if (quarter) params.push(`quarter=${quarter}`);
  if (params.length) url += "?" + params.join("&");

  const data = await fetchJSON(url);
  const geo  = await fetchJSON("/static/india_states.geojson");

  const locations = data.map(d => d.state_geo);
  const values    = data.map(d => d[metric]);
  const hover     = data.map(d =>
    `<b>${d.state}</b><br>` +
    `Amount: ${formatIndianNumber(d.total_amount)}<br>` +
    `Count: ${formatCount(d.total_count)}`
  );

  const isDark = window.htmlEl.getAttribute("data-theme") === "dark";

  const trace = {
    type: "choroplethmapbox",
    geojson: geo,
    featureidkey: "properties.NAME_1",
    locations,
    z: values,
    text: hover,
    hovertemplate: "%{text}<extra></extra>",
    colorscale: PURPLE_SCALE,
    showscale: true,
    colorbar: {
      title: { text: metric === "total_amount" ? "Amount (₹)" : "Count", font: { size: 11 } },
      thickness: 14,
      len: 0.7,
      tickfont: { size: 10 },
      bgcolor: "rgba(0,0,0,0)",
      bordercolor: "rgba(0,0,0,0)",
    },
    marker: { line: { color: isDark ? "#2a2a3a" : "#e2e2ee", width: 1 } },
  };

  const layout = {
    ...getPlotlyLayout(),
    mapbox: {
      style: isDark ? "carto-darkmatter" : "carto-positron",
      center: { lat: 22.5, lon: 82.0 },
      zoom: 3.5,
    },
    margin: { l: 0, r: 0, t: 0, b: 0 },
    height: 580,
  };

  Plotly.react("india-map", [trace], layout, { responsive: true, displayModeBar: false });
}

// ── TREND CHART ───────────────────────────────────────────────────────────────
async function loadTrend() {
  const data = await fetchJSON("/api/explorer/trend");

  const trace = {
    x: data.map(d => d.period),
    y: data.map(d => d.total_amount),
    type: "scatter",
    mode: "lines+markers",
    line: { color: "#7c3aed", width: 2.5, shape: "spline" },
    marker: { color: "#a78bfa", size: 5 },
    fill: "tozeroy",
    fillcolor: "rgba(124,58,237,0.08)",
    hovertemplate: "<b>%{x}</b><br>%{y:,.0f}<extra></extra>",
    name: "Amount",
  };

  Plotly.react("trend-chart", [trace], {
    ...getPlotlyLayout({ height: 300, margin: { l: 50, r: 10, t: 10, b: 60 } }),
    xaxis: { tickangle: -45, tickfont: { size: 9 } },
  }, { responsive: true, displayModeBar: false });
}

// ── TOP STATES CHART ──────────────────────────────────────────────────────────
async function loadTopStates() {
  const data = await fetchJSON("/api/transactions/by-state");
  const top10 = data.slice(0, 10).reverse();

  const trace = {
    type: "bar",
    orientation: "h",
    x: top10.map(d => d.total_amount),
    y: top10.map(d => d.state),
    marker: {
      color: top10.map((_, i) => `rgba(124, 58, 237, ${0.4 + (i / top10.length) * 0.6})`),
      line: { color: "#7c3aed", width: 0.5 },
    },
    hovertemplate: "<b>%{y}</b><br>%{x:,.0f}<extra></extra>",
  };

  Plotly.react("top-states-chart", [trace], {
    ...getPlotlyLayout({ height: 300, margin: { l: 130, r: 10, t: 10, b: 50 } }),
    yaxis: { tickfont: { size: 10 } },
    xaxis: { tickfont: { size: 9 } },
  }, { responsive: true, displayModeBar: false });
}