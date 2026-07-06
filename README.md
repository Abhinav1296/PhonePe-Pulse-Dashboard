<div align="center">

# 💸 PHONEPE PULSE DASHBOARD 💸

### `> INDIA'S DIGITAL PAYMENTS REVOLUTION, VISUALIZED`

**A full-stack, production-grade data visualization platform**  
**exploring 235 billion transactions, 3.4 billion users, and**  
**₹345 lakh crore in payment flows across every state of India.**

<br/>

[![Live App](https://img.shields.io/badge/🚀_LIVE_APP-Try_Now-7c3aed?style=for-the-badge&labelColor=0a0a0f)](https://huggingface.co/spaces/Abhinav23124/PhonePe-Pulse-Dashboard)
[![HF Space](https://img.shields.io/badge/🤗_HuggingFace-Deployed-FFD21F?style=for-the-badge)](https://huggingface.co/spaces/Abhinav23124/PhonePe-Pulse-Dashboard)
[![GitHub](https://img.shields.io/badge/📦_Source-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/Abhinav1296/PhonePe-Pulse-Dashboard)
[![License](https://img.shields.io/badge/License-MIT-purple?style=for-the-badge)](LICENSE)

<br/>

![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.0-000000?style=flat-square&logo=flask&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Embedded-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Plotly](https://img.shields.io/badge/Plotly.js-Charts-3F4F75?style=flat-square&logo=plotly&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)
![Gunicorn](https://img.shields.io/badge/Gunicorn-WSGI-499848?style=flat-square&logo=gunicorn&logoColor=white)
![HF Spaces](https://img.shields.io/badge/Deploy-HF_Spaces-FFD21F?style=flat-square)

<br/>

```
╔══════════════════════════════════════════════════════════════════════╗
║  [ INGEST ] → [ NORMALIZE ] → [ SERVE ] → [ VISUALIZE ] → [ DEPLOY ] ║
║   JSON→SQL     9 clean tables   Flask API   Plotly + JS    Docker/HF ║
╚══════════════════════════════════════════════════════════════════════╝
```

</div>

---

## 🎯 THE MISSION

> India runs on UPI. PhonePe alone processes billions of transactions every quarter across 36 states and 843 districts. The raw data lives in nested JSON files scattered across a public GitHub repo — technically open, practically unreadable.
>
> **This project turns that chaos into a dashboard.** Full-stack, no shortcuts, no Streamlit training wheels.
> Ask any question — *"Which district has the highest average transaction value?"*, *"How did Maharashtra grow vs Karnataka?"*, *"Where is Xiaomi losing ground?"* — the dashboard answers in a click. Zero page reloads.

---

## ⚡ WHAT MAKES THIS DIFFERENT

<table>
<tr>
<td width="50%">

### 🗺️ **Interactive India Choropleth**
Full-map Plotly rendering with 33 states/UTs colored by transaction volume. Hover for KPIs, click to drill down. State-name-to-GeoJSON mismatches (Odisha vs Orissa, J&K, Uttarakhand) handled at the API layer.

</td>
<td width="50%">

### 🔄 **Full AJAX Filtering**
Every filter change hits a Flask API endpoint and re-renders only the affected charts. Zero page reloads. Zero state loss. Feels instant even on the free HF CPU tier.

</td>
</tr>
<tr>
<td width="50%">

### 🌗 **Dark / Light Theme Toggle**
CSS variables under both themes. Charts re-color on toggle via `Plotly.relayout()`. Choice persists in `localStorage` across sessions.

</td>
<td width="50%">

### 📊 **9 Normalized Tables, 116K Rows**
Original app used 4 tables. Mine uses 9 — added insurance data (aggregated + map + top), top-district pincodes, and top-pincode transactions. All ETL'd from raw JSON.

</td>
</tr>
<tr>
<td width="50%">

### 🎨 **Custom UI, No Component Library**
No React, no MUI, no Bootstrap. Pure Tailwind utilities + vanilla JS + CSS custom properties. ~200 lines of CSS drives the entire visual system.

</td>
<td width="50%">

### 🚀 **Portable Deployment**
SQLite means zero external DB. Docker means one-command deploy anywhere. HF Spaces means always-live public URL for free. Total repo size after LFS: ~14MB.

</td>
</tr>
</table>

---
## 🏗️ ARCHITECTURE

```mermaid
graph TD
    A[📦 PhonePe Pulse JSON<br/>~4000 nested files] --> B[🐍 build_db.py<br/>ETL Pipeline]
    B --> C[(🗄️ phonepe.db<br/>9 tables · 116K rows)]

    C --> D[🌐 Flask REST API<br/>15+ endpoints]

    D --> E{📄 5 Page Routes}
    E --> P1[🏠 Home<br/>KPIs + India Map]
    E --> P2[💸 Transactions<br/>Type · State · District]
    E --> P3[👥 Users<br/>Brands · Engagement]
    E --> P4[📈 Explorer<br/>Trends · State Compare]
    E --> P5[ℹ️ About<br/>Project + Stack]

    P1 --> F[⚡ Vanilla JS<br/>fetch → Plotly.react]
    P2 --> F
    P3 --> F
    P4 --> F
    P5 --> F

    F --> G[🎨 Plotly.js<br/>Charts + Choropleth]
    G --> H[🖥️ Live Dashboard<br/>Dark/Light · Responsive]

    style A fill:#0a0a0f,stroke:#a78bfa,color:#fff
    style B fill:#1a0533,stroke:#7c3aed,color:#fff
    style C fill:#2d0a5e,stroke:#a78bfa,color:#fff
    style D fill:#16161f,stroke:#06b6d4,color:#fff
    style E fill:#111118,stroke:#f59e0b,color:#fff
    style F fill:#1e1e2a,stroke:#10b981,color:#fff
    style G fill:#3F4F75,stroke:#a78bfa,color:#fff
    style H fill:#4c1d95,stroke:#ddd6fe,color:#fff
```

---

## 📊 THE NUMBERS

<div align="center">

| Metric | Value |
|:---:|:---:|
| **Total Transaction Amount** | ₹345 Lakh Crore |
| **Total Transactions** | 235 Billion |
| **Registered Users** | 3.46 Billion |
| **Insurance Policies** | 14.5 Million |
| **States / UTs Covered** | 36 |
| **Districts Covered** | 843 |
| **Time Range** | 2018 Q1 → 2024 Q4 |
| **Database Rows** | 116,403 |
| **API Endpoints** | 15+ |
| **Charts Rendered** | 20+ |

</div>

---

## 🗂️ THE FIVE PAGES

| Page | What It Shows |
|:---:|:---|
| **🏠 Home** | Hero + 4 top-level KPIs + interactive India choropleth (filterable by year/quarter/metric) + national trend + top 10 states |
| **💸 Transactions** | Filter by state/year/quarter/type → KPIs + type donut charts + state bar + district volume + district avg-value ("volume king vs value king") |
| **👥 Users** | Device brand donut + custom leaderboard w/ progress bars + top states + district registrations + district app-opens |
| **📈 Explorer** | Auto-generated insights + quarterly trend (Amount/Count toggle) + hybrid growth chart (yearly added + cumulative) + state-vs-state comparison + insurance trend |
| **ℹ️ About** | Project story + tech stack + build timeline + social links + hire-me CTA |

---

## 🔌 KEY API ENDPOINTS

### `GET /api/home/kpis`
Returns top-level national KPIs.

```json
{
  "total_transactions": 235284216874,
  "total_amount": 345522294835386.5,
  "total_users": 3460325192,
  "total_insurance": 14515687
}
```

### `GET /api/home/map?year=2023&quarter=2`
Returns state-level transaction data pre-mapped to GeoJSON state names.

### `GET /api/transactions/by-district-avg?state=Maharashtra&limit=15`
Top districts by average transaction value with a `HAVING count > 100` guard against noise.

### `GET /api/explorer/trend?state=Karnataka&txn_type=Merchant%20payments`
Quarterly time series, filterable by state and transaction type.

### `GET /api/explorer/yoy?state=Tamil%20Nadu`
Year-over-year aggregation for the growth chart.

**Contract rules:**
- All filters are optional query params — omit for national aggregates
- Every district and state name is title-cased server-side before response
- SQL uses parameterized queries — no injection surface

---

## 🚀 QUICK START

### Option 1: Just Use The Live App

**→ [https://huggingface.co/spaces/Abhinav23124/PhonePe-Pulse-Dashboard](https://huggingface.co/spaces/Abhinav23124/PhonePe-Pulse-Dashboard)**

### Option 2: Run Locally (Python)

Clone:

    git clone https://github.com/Abhinav1296/PhonePe-Pulse-Dashboard.git
    cd PhonePe-Pulse-Dashboard

Install deps:

    pip install -r requirements.txt

Run:

    python app.py

Open http://localhost:5000

### Option 3: Docker

    docker build -t phonepe-pulse .
    docker run -p 7860:7860 phonepe-pulse

Open http://localhost:7860

### Option 4: Rebuild the Database From Scratch

If you cloned the PhonePe Pulse repo yourself:

    # place it under: data/phonepe_pulse_git/
    python database/build_db.py
    # → generates database/phonepe.db from raw JSON

---
## 🗂️ PROJECT STRUCTURE

```
phonepe-dashboard/
├── app.py                       # Flask app + all API routes
├── database/
│   ├── build_db.py              # JSON → SQLite ETL script
│   └── phonepe.db               # Generated SQLite database (LFS)
├── static/
│   ├── css/style.css            # Full design system: CSS vars, dark/light themes
│   ├── js/
│   │   ├── main.js              # Theme toggle, Plotly helpers, fetch helpers
│   │   ├── home.js              # Home page: KPIs, India map, trend, top states
│   │   ├── transactions.js      # Transaction page: full AJAX filter pipeline
│   │   ├── users.js             # Users page: brand donut + leaderboard
│   │   └── explorer.js          # Explorer page: hybrid growth chart, comparison
│   ├── img/phonepe-logo.png     # Brand logo
│   └── india_states.geojson     # India state boundaries (LFS, compressed)
├── templates/
│   ├── base.html                # Layout: navbar, theme toggle, footer
│   ├── home.html
│   ├── transactions.html
│   ├── users.html
│   ├── explorer.html
│   ├── about.html
│   └── 404.html                 # Custom themed error page
├── Dockerfile                   # Python 3.11-slim + gunicorn
├── requirements.txt             # Flask + gunicorn (that's it)
├── .gitignore
├── .gitattributes               # Git LFS tracking rules
└── README.md
```

---

## 🛠️ TECH STACK & CHOICES

<div align="center">

| Layer | Choice | Why |
|:---:|:---:|:---|
| **Backend** | Flask 3.0 | Lightweight, zero magic, direct route control |
| **Database** | SQLite (embedded) | Portable, zero external server, 5MB ships with the app |
| **WSGI Server** | Gunicorn | Production-grade, 2 workers on HF free tier |
| **Frontend** | Vanilla JS | No framework overhead — the site loads in <2s |
| **CSS** | Tailwind (CDN) + custom vars | Utilities for layout, CSS vars for theming |
| **Charts** | Plotly.js | Best-in-class choropleth, interactive out of the box |
| **Map** | Plotly `choroplethmapbox` + Carto tiles | No Mapbox token needed, dark/light styles built-in |
| **Deployment** | Docker → Hugging Face Spaces | Free CPU tier, git-based push-to-deploy |
| **Binary Storage** | Git LFS | For `.db` (5MB) and `.geojson` (9MB) — under HF's 10MB per-file limit |

</div>

**Why SQLite over MySQL?** The original Streamlit prototype used MySQL — required a running server, breaks on any machine without it, impossible to deploy to a Space. SQLite is a single 5MB file. It ships with the app. Zero setup for anyone who clones this.

**Why Vanilla JS over React?** For a data dashboard with no complex client-side state, React is dead weight. `fetch()` + `Plotly.react()` gives me all the reactivity I need in 15 lines per chart. Total JS bundle is ~2KB gzipped (mine, not counting Plotly).

**Why the state-name map?** The GeoJSON I use (older public India boundaries) calls Odisha *"Orissa"*, Uttarakhand *"Uttaranchal"*, and doesn't have Telangana or Ladakh separately. The `STATE_NAME_MAP` in `app.py` bridges DB names to GeoJSON names at the API layer — DB stays clean, map still colors correctly.

**Why hybrid growth chart?** A percentage-based YoY chart shows a *declining* line even when the business is exploding — because % naturally shrinks as the base grows. That confuses viewers. My chart shows **₹ added per year (bars) + cumulative total (line)** — both trends go up, story reads instantly.

---

## 🛑 WHAT DIDN'T WORK (Real Problems, Real Fixes)

- **`build_db.py` was 300+ lines and got truncated on paste into VS Code.** The `main()` function silently vanished. Script "ran" and did nothing — no error, no output. Diagnosed by checking file size vs commit and re-pasting cleanly.
- **`__pycache__` shadowed the module.** Renamed `migrate.py` → `build_db.py` because Python's import system was loading a stale cached namespace called `migrate`.
- **GeoJSON was 22MB — HF Spaces rejected it (10MB per-file limit).** Wrote a compressor that rounds coordinates to 4 decimals (visually indistinguishable, but 60% smaller). Then moved it to Git LFS anyway for safety.
- **State names didn't match the GeoJSON.** DB had "Odisha", "Jammu & Kashmir", "Andaman & Nicobar Islands". GeoJSON had "Orissa", "Jammu and Kashmir", "Andaman and Nicobar". Two states (Telangana, Ladakh) don't exist in this GeoJSON at all — documented as a known limitation.
- **`phonepe.db` is binary and got rejected without LFS.** Ran `git lfs track "*.db"` and `git lfs track "*.geojson"`, wiped git history, re-pushed. Worked first try.
- **HF `short_description` had a hard 60-char limit.** Mine was 62. Trimmed 5 characters.
- **`html` was referenced but undefined in `home.js`.** Silent bug — worked because the value was falsy so the ternary went the "safe" default. Renamed to `htmlEl` and exported globally from `main.js`.

---

## 🧭 ROADMAP

- [x] JSON → SQLite ETL pipeline
- [x] Flask REST API with 15+ endpoints
- [x] Custom dark/light theme system
- [x] India choropleth map
- [x] Full AJAX filtering (no reloads)
- [x] Hybrid growth chart (bars + cumulative line)
- [x] Custom 404 page
- [x] Docker + HF Spaces deployment
- [x] Git LFS for binary assets
- [ ] Time-lapse mode — animate the map quarter-by-quarter
- [ ] District drill-down on state click
- [ ] CSV / PNG chart export buttons
- [ ] Compare 3+ states at once (currently max 2)
- [ ] Insurance page (currently only in Explorer)
- [ ] PWA / installable app manifest

---

## 👨‍💻 AUTHOR

<div align="center">

### **Abhinav Viswanathula**

`> Rebuilt from scratch, no Streamlit training wheels.`

[![Portfolio](https://img.shields.io/badge/Portfolio-abhinav2312.vercel.app-7c3aed?style=for-the-badge&logo=vercel)](https://abhinav2312.vercel.app/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/abhinav1296/)
[![GitHub](https://img.shields.io/badge/GitHub-Abhinav1296-181717?style=for-the-badge&logo=github)](https://github.com/Abhinav1296)
[![Email](https://img.shields.io/badge/Email-Contact-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:abhi.pandu1296@gmail.com)
[![HuggingFace](https://img.shields.io/badge/🤗_HuggingFace-Abhinav23124-FFD21F?style=for-the-badge)](https://huggingface.co/Abhinav23124)

</div>

---

## 📜 LICENSE

Released under the [MIT License](LICENSE). Fork it, remix it, ship it. Just don't claim the PhonePe Pulse dataset itself — that's PhonePe's IP under their own [dataset license](https://github.com/PhonePe/pulse#license).

---

## 🙏 ACKNOWLEDGMENTS

- **[PhonePe Pulse](https://github.com/PhonePe/pulse)** for open-sourcing this genuinely useful dataset
- **Plotly** for making a choropleth of India a 20-line problem instead of a 2000-line one
- **Hugging Face Spaces** for free Docker hosting that just works
- **Tailwind Labs** for CDN Tailwind — perfect for solo projects

---

<div align="center">

### `> STATUS: LIVE · INTERACTIVE · OPEN SOURCE`

**⭐ If this project helped or inspired you, drop a star — it's the tip jar of open source.**

<br/>

</div>
