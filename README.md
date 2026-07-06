---
title: PhonePe Pulse Dashboard
emoji: 💸
colorFrom: purple
colorTo: indigo
sdk: docker
app_port: 7860
pinned: true
license: mit
short_description: India's digital payments visualized — Flask + Plotly + SQLite
---

# PhonePe Pulse Dashboard

A full-stack interactive dashboard exploring India's digital payments revolution — built with real data from the [PhonePe Pulse](https://github.com/PhonePe/pulse) open dataset.

**Live App:** https://huggingface.co/spaces/Abhinav23124/PhonePe-Pulse-Dashboard  
**Source:** https://github.com/Abhinav1296/PhonePe-Pulse-Dashboard

---

## 📊 What's Inside

- **116,403 rows** of real transaction, user, and insurance data
- **36 states/UTs**, **843 districts**, quarterly data from **2018–2024**
- Interactive India choropleth map with hover insights
- Live AJAX filters — no page reloads
- Dark / Light theme toggle
- State-vs-state head-to-head comparisons
- Auto-generated trend insights

---

## 🛠️ Tech Stack

| Layer     | Tools                                         |
|-----------|-----------------------------------------------|
| Backend   | Flask · SQLite · Gunicorn                     |
| Frontend  | Vanilla JS · Plotly.js · Tailwind CSS         |
| Data      | PhonePe Pulse JSON → normalized SQLite        |
| Deploy    | Docker on Hugging Face Spaces                 |

---

## 🚀 Run Locally

Clone the repo:

    git clone https://github.com/Abhinav1296/PhonePe-Pulse-Dashboard.git
    cd PhonePe-Pulse-Dashboard

Install dependencies:

    pip install -r requirements.txt

Run the app:

    python app.py

Open http://localhost:5000

---

## 🐳 Run with Docker

    docker build -t phonepe-pulse .
    docker run -p 7860:7860 phonepe-pulse

Then open http://localhost:7860

---

## 👤 Author

**Abhinav Viswanathula**

- 🌐 Portfolio: https://abhinav2312.vercel.app/
- 💼 LinkedIn: https://www.linkedin.com/in/abhinav1296/
- 💻 GitHub: https://github.com/Abhinav1296
- 🤗 HuggingFace: https://huggingface.co/Abhinav23124
- 📧 Email: abhi.pandu1296@gmail.com