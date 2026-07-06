// ── STATE ─────────────────────────────────────────────────────────────────────
const filters = { state: "", txn_type: "" };
let trendMetric = "total_amount";   // Amount | Count toggle

// ── INIT ──────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  await loadFilters();
  await refreshAll();

  ["f-state", "f-txn-type"].forEach(id => {
    document.getElementById(id).addEventListener("change", e => {
      const key = id.replace("f-", "").replace("-", "_");
      filters[key === "txn_type" ? "txn_type" : key] = e.target.value;
      refreshAll();
    });
  });

  document.getElementById("reset-filters").addEventListener("click", () => {
    ["f-state", "f-txn-type"].forEach(id => document.getElementById(id).value = "");
    Object.keys(filters).forEach(k => filters[k] = "");
    refreshAll();
  });

  // metric toggle (trend chart)
  document.querySelectorAll(".metric-toggle").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".metric-toggle").forEach(b => b.classList.remove("active-metric"));
      btn.classList.add("active-metric");
      trendMetric = btn.dataset.metric;
      loadTrend();
    });
  });

  // compare selectors
  ["compare-a", "compare-b"].forEach(id => {
    document.getElementById(id).addEventListener("change", loadCompareChart);
  });
});

// ── LOAD FILTER OPTIONS ───────────────────────────────────────────────────────
async function loadFilters() {
  const d = await fetchJSON("/api/filters");

  const stateSel = document.getElementById("f-state");
  d.states.forEach(s => stateSel.insertAdjacentHTML("beforeend", `<option value="${s}">${s}</option>`));

  const typeSel = document.getElementById("f-txn-type");
  d.txn_types.forEach(t => typeSel.insertAdjacentHTML("beforeend", `<option value="${t}">${t}</option>`));

  const cmpA = document.getElementById("compare-a");
  const cmpB = document.getElementById("compare-b");
  d.states.forEach(s => {
    cmpA.insertAdjacentHTML("beforeend", `<option value="${s}">${s}</option>`);
    cmpB.insertAdjacentHTML("beforeend", `<option value="${s}">${s}</option>`);
  });
  cmpA.value = d.states.includes("Maharashtra") ? "Maharashtra" : d.states[0];
  cmpB.value = d.states.includes("Karnataka")  ? "Karnataka"  : d.states[1];
}

// ── QUERY STRING ──────────────────────────────────────────────────────────────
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
    loadInsights(),
    loadTrend(),
    loadGrowthChart(),
    loadCompareChart(),
    loadInsuranceChart(),
  ]);
}

// ══════════════════════════════════════════════════════════════════════════════
// INSIGHTS (auto-generated cards)
// ══════════════════════════════════════════════════════════════════════════════
async function loadInsights() {
  const trend = await fetchJSON("/api/explorer/trend" + qs());
  const yoy   = await fetchJSON("/api/explorer/yoy"   + qs());

  if (!trend.length) {
    document.getElementById("insights-grid").innerHTML = `
      <div class="kpi-card md:col-span-3 text-center text-[var(--text-muted)]">No data available for this selection</div>
    `;
    return;
  }

  // Peak quarter
  const peak = trend.reduce((max, r) => r.total_amount > max.total_amount ? r : max, trend[0]);

  // Biggest absolute jump (₹ added year over year)
  let bestJump = { added: 0, year: null, from: null };
  for (let i = 1; i < yoy.length; i++) {
    const added = yoy[i].total_amount - yoy[i - 1].total_amount;
    if (added > bestJump.added) {
      bestJump = { added, year: yoy[i].year, from: yoy[i - 1].year };
    }
  }

  // Cumulative total across all years
  const cumulative = yoy.reduce((sum, r) => sum + r.total_amount, 0);

  const cards = [
    {
      icon: "📈",
      label: "Peak Quarter",
      value: peak.period,
      sub:   `${formatIndianNumber(peak.total_amount)} in transactions`,
      accent:"var(--purple)",
    },
    {
      icon: "🚀",
      label: "Biggest Yearly Jump",
      value: bestJump.year ? `${bestJump.from} → ${bestJump.year}` : "—",
      sub:   bestJump.year ? `+${formatIndianNumber(bestJump.added)} added` : "Not enough data",
      accent:"var(--green)",
    },
    {
      icon: "💰",
      label: "Cumulative Lifetime Volume",
      value: formatIndianNumber(cumulative),
      sub:   `Across ${yoy.length} years`,
      accent:"var(--cyan)",
    },
  ];

  document.getElementById("insights-grid").innerHTML = cards.map(c => `
    <div class="kpi-card">
      <span class="kpi-icon">${c.icon}</span>
      <div class="kpi-label">${c.label}</div>
      <div class="kpi-value" style="color: ${c.accent}; font-size: 1.4rem;">${c.value}</div>
      <div class="kpi-sub">${c.sub}</div>
    </div>
  `).join("");
}

// ══════════════════════════════════════════════════════════════════════════════
// QUARTERLY TREND
// ══════════════════════════════════════════════════════════════════════════════
async function loadTrend() {
  const rows = await fetchJSON("/api/explorer/trend" + qs());

  if (!rows.length) {
    Plotly.purge("chart-trend");
    document.getElementById("chart-trend").innerHTML = emptyState();
    return;
  }

  Plotly.react("chart-trend", [{
    x: rows.map(r => r.period),
    y: rows.map(r => r[trendMetric]),
    type: "scatter",
    mode: "lines+markers",
    line: { color: "#7c3aed", width: 3, shape: "spline" },
    marker: { color: "#a78bfa", size: 7, line: { color: "#7c3aed", width: 1.5 } },
    fill: "tozeroy",
    fillcolor: "rgba(124,58,237,0.1)",
    hovertemplate: "<b>%{x}</b><br>" +
      (trendMetric === "total_amount" ? "Amount: ₹%{y:,.0f}" : "Count: %{y:,.0f}") +
      "<extra></extra>",
  }], {
    ...getPlotlyLayout({ height: 380, margin: { l: 70, r: 20, t: 10, b: 80 } }),
    xaxis: { tickangle: -40, tickfont: { size: 10 } },
    yaxis: { tickfont: { size: 10 } },
  }, { responsive: true, displayModeBar: false });
}

// ══════════════════════════════════════════════════════════════════════════════
// GROWTH CHART — Yearly Added (bars) + Cumulative Total (line) — HYBRID
// ══════════════════════════════════════════════════════════════════════════════
async function loadGrowthChart() {
  const rows = await fetchJSON("/api/explorer/yoy" + qs());

  if (!rows.length) {
    Plotly.purge("chart-yoy");
    document.getElementById("chart-yoy").innerHTML = emptyState();
    return;
  }

  // Yearly added = this year - previous year (first year shows itself as added)
  const added = rows.map((r, i) => {
    if (i === 0) return r.total_amount;
    return r.total_amount - rows[i - 1].total_amount;
  });

  // Running cumulative total
  let running = 0;
  const cumulative = rows.map(r => (running += r.total_amount));

  Plotly.react("chart-yoy", [
    {
      name: "₹ Added This Year",
      x: rows.map(r => r.year),
      y: added,
      type: "bar",
      marker: { color: "#7c3aed", line: { color: "#a78bfa", width: 0.5 } },
      yaxis: "y",
      text: added.map(v => formatIndianNumber(v)),
      textposition: "outside",
      textfont: { color: "#a78bfa", size: 10 },
      hovertemplate: "<b>%{x}</b><br>Added: ₹%{y:,.0f}<extra></extra>",
    },
    {
      name: "Cumulative Total",
      x: rows.map(r => r.year),
      y: cumulative,
      type: "scatter",
      mode: "lines+markers",
      line: { color: "#06b6d4", width: 3, shape: "spline" },
      marker: { color: "#06b6d4", size: 8, line: { color: "#0891b2", width: 1 } },
      yaxis: "y2",
      hovertemplate: "<b>%{x}</b><br>Cumulative: ₹%{y:,.0f}<extra></extra>",
    },
  ], {
    ...getPlotlyLayout({ height: 380, margin: { l: 70, r: 70, t: 40, b: 50 } }),
    yaxis:  { title: "₹ Added Per Year", tickfont: { size: 10 } },
    yaxis2: { title: "Cumulative Total (₹)", overlaying: "y", side: "right", tickfont: { size: 10, color: "#06b6d4" }, showgrid: false },
    xaxis:  { tickfont: { size: 11 } },
    legend: { orientation: "h", y: 1.15, x: 0.5, xanchor: "center", font: { size: 12 } },
    barmode: "group",
  }, { responsive: true, displayModeBar: false });
}

// ══════════════════════════════════════════════════════════════════════════════
// STATE COMPARISON
// ══════════════════════════════════════════════════════════════════════════════
async function loadCompareChart() {
  const stateA = document.getElementById("compare-a").value;
  const stateB = document.getElementById("compare-b").value;

  if (!stateA || !stateB) return;

  const [dataA, dataB] = await Promise.all([
    fetchJSON(`/api/explorer/trend?state=${encodeURIComponent(stateA)}`),
    fetchJSON(`/api/explorer/trend?state=${encodeURIComponent(stateB)}`),
  ]);

  if (!dataA.length && !dataB.length) {
    Plotly.purge("chart-compare");
    document.getElementById("chart-compare").innerHTML = emptyState();
    return;
  }

  Plotly.react("chart-compare", [
    {
      name: stateA,
      x: dataA.map(r => r.period),
      y: dataA.map(r => r.total_amount),
      type: "scatter",
      mode: "lines+markers",
      line: { color: "#7c3aed", width: 2.5, shape: "spline" },
      marker: { color: "#7c3aed", size: 6 },
      hovertemplate: `<b>${stateA}</b><br>%{x}<br>₹%{y:,.0f}<extra></extra>`,
    },
    {
      name: stateB,
      x: dataB.map(r => r.period),
      y: dataB.map(r => r.total_amount),
      type: "scatter",
      mode: "lines+markers",
      line: { color: "#06b6d4", width: 2.5, shape: "spline" },
      marker: { color: "#06b6d4", size: 6 },
      hovertemplate: `<b>${stateB}</b><br>%{x}<br>₹%{y:,.0f}<extra></extra>`,
    },
  ], {
    ...getPlotlyLayout({ height: 380, margin: { l: 70, r: 20, t: 20, b: 80 } }),
    xaxis: { tickangle: -40, tickfont: { size: 10 } },
    yaxis: { tickfont: { size: 10 } },
    legend: { orientation: "h", y: 1.12, x: 0.5, xanchor: "center", font: { size: 12 } },
  }, { responsive: true, displayModeBar: false });
}

// ══════════════════════════════════════════════════════════════════════════════
// INSURANCE TREND
// ══════════════════════════════════════════════════════════════════════════════
async function loadInsuranceChart() {
  const rows = await fetchJSON("/api/explorer/insurance-trend" + qs());

  if (!rows.length) {
    Plotly.purge("chart-insurance");
    document.getElementById("chart-insurance").innerHTML = emptyState();
    return;
  }

  Plotly.react("chart-insurance", [
    {
      name: "Amount",
      x: rows.map(r => r.period),
      y: rows.map(r => r.total_amount),
      type: "bar",
      marker: { color: "#f59e0b", opacity: 0.85 },
      yaxis: "y",
      hovertemplate: "<b>%{x}</b><br>Amount: ₹%{y:,.0f}<extra></extra>",
    },
    {
      name: "Policies Sold",
      x: rows.map(r => r.period),
      y: rows.map(r => r.total_count),
      type: "scatter",
      mode: "lines+markers",
      line: { color: "#ec4899", width: 2.5 },
      marker: { color: "#ec4899", size: 6 },
      yaxis: "y2",
      hovertemplate: "<b>%{x}</b><br>Policies: %{y:,.0f}<extra></extra>",
    },
  ], {
    ...getPlotlyLayout({ height: 340, margin: { l: 60, r: 60, t: 20, b: 80 } }),
    xaxis:  { tickangle: -40, tickfont: { size: 10 } },
    yaxis:  { title: "Amount (₹)", tickfont: { size: 10 } },
    yaxis2: { title: "Policies", overlaying: "y", side: "right", tickfont: { size: 10, color: "#ec4899" }, showgrid: false },
    legend: { orientation: "h", y: 1.12, x: 0.5, xanchor: "center" },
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