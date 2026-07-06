import sqlite3
import os
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "database", "phonepe.db")


# ── db helper ──────────────────────────────────────────────────────────────────
def query_db(sql, params=()):
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    cur = con.cursor()
    cur.execute(sql, params)
    rows = cur.fetchall()
    con.close()
    return [dict(r) for r in rows]


# ── state name map for GeoJSON matching ───────────────────────────────────────
STATE_NAME_MAP = {
    "Andaman & Nicobar Islands":          "Andaman and Nicobar",
    "Dadra & Nagar Haveli & Daman & Diu": "Dadra and Nagar Haveli",
    "Jammu & Kashmir":                    "Jammu and Kashmir",
    "Odisha":                             "Orissa",
    "Uttarakhand":                        "Uttaranchal",
}

def normalize_state(name):
    return STATE_NAME_MAP.get(name, name)


def title_case(name):
    if not name:
        return name
    return " ".join(w.capitalize() for w in name.split())


# ══════════════════════════════════════════════════════════════════════════════
# PAGE ROUTES
# ══════════════════════════════════════════════════════════════════════════════

@app.route("/")
def home():
    return render_template("home.html")

@app.route("/transactions")
def transactions():
    return render_template("transactions.html")

@app.route("/users")
def users():
    return render_template("users.html")

@app.route("/explorer")
def explorer():
    return render_template("explorer.html")

@app.route("/about")
def about():
    return render_template("about.html")


# ── 404 handler ───────────────────────────────────────────────────────────────
@app.errorhandler(404)
def page_not_found(e):
    return render_template("404.html"), 404


# ══════════════════════════════════════════════════════════════════════════════
# FILTER META
# ══════════════════════════════════════════════════════════════════════════════

@app.route("/api/filters")
def api_filters():
    states    = [r["state"]            for r in query_db("SELECT DISTINCT state           FROM aggregated_transaction ORDER BY state")]
    years     = [r["year"]             for r in query_db("SELECT DISTINCT year            FROM aggregated_transaction ORDER BY year")]
    quarters  = [r["quarter"]          for r in query_db("SELECT DISTINCT quarter         FROM aggregated_transaction ORDER BY quarter")]
    txn_types = [r["transaction_type"] for r in query_db("SELECT DISTINCT transaction_type FROM aggregated_transaction ORDER BY transaction_type")]
    brands    = [r["brand"]            for r in query_db("SELECT DISTINCT brand           FROM aggregated_user ORDER BY brand")]
    return jsonify({
        "states": states, "years": years, "quarters": quarters,
        "txn_types": txn_types, "brands": brands,
    })


# ══════════════════════════════════════════════════════════════════════════════
# HOME API
# ══════════════════════════════════════════════════════════════════════════════

@app.route("/api/home/kpis")
def api_home_kpis():
    txn = query_db("SELECT SUM(transaction_count) as total_count, SUM(transaction_amount) as total_amount FROM aggregated_transaction")[0]
    usr = query_db("SELECT SUM(user_count) as total_users FROM aggregated_user")[0]
    ins = query_db("SELECT SUM(insurance_count) as total_count, SUM(insurance_amount) as total_amount FROM aggregated_insurance")[0]
    return jsonify({
        "total_transactions": txn["total_count"],
        "total_amount":       txn["total_amount"],
        "total_users":        usr["total_users"],
        "total_insurance":    ins["total_count"],
    })


@app.route("/api/home/map")
def api_home_map():
    year    = request.args.get("year",    type=int)
    quarter = request.args.get("quarter", type=int)

    conditions, params = [], []
    if year:    conditions.append("year = ?");    params.append(year)
    if quarter: conditions.append("quarter = ?"); params.append(quarter)

    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
    rows  = query_db(f"""
        SELECT state, SUM(transaction_count) as total_count, SUM(transaction_amount) as total_amount
        FROM aggregated_transaction {where} GROUP BY state
    """, params)

    for r in rows:
        r["state_geo"] = normalize_state(r["state"])
    return jsonify(rows)


# ══════════════════════════════════════════════════════════════════════════════
# TRANSACTION API
# ══════════════════════════════════════════════════════════════════════════════

@app.route("/api/transactions/by-type")
def api_txn_by_type():
    state    = request.args.get("state")
    year     = request.args.get("year",    type=int)
    quarter  = request.args.get("quarter", type=int)
    txn_type = request.args.get("txn_type")

    conditions, params = [], []
    if state:    conditions.append("state = ?");             params.append(state)
    if year:     conditions.append("year = ?");              params.append(year)
    if quarter:  conditions.append("quarter = ?");           params.append(quarter)
    if txn_type: conditions.append("transaction_type = ?");  params.append(txn_type)

    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
    rows  = query_db(f"""
        SELECT transaction_type, SUM(transaction_count) as total_count, SUM(transaction_amount) as total_amount
        FROM aggregated_transaction {where}
        GROUP BY transaction_type ORDER BY total_amount DESC
    """, params)
    return jsonify(rows)


@app.route("/api/transactions/by-state")
def api_txn_by_state():
    year     = request.args.get("year",    type=int)
    quarter  = request.args.get("quarter", type=int)
    txn_type = request.args.get("txn_type")

    conditions, params = [], []
    if year:     conditions.append("year = ?");             params.append(year)
    if quarter:  conditions.append("quarter = ?");          params.append(quarter)
    if txn_type: conditions.append("transaction_type = ?"); params.append(txn_type)

    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
    rows  = query_db(f"""
        SELECT state, SUM(transaction_count) as total_count, SUM(transaction_amount) as total_amount
        FROM aggregated_transaction {where}
        GROUP BY state ORDER BY total_amount DESC
    """, params)
    return jsonify(rows)


@app.route("/api/transactions/by-district")
def api_txn_by_district():
    state   = request.args.get("state")
    year    = request.args.get("year",    type=int)
    quarter = request.args.get("quarter", type=int)
    limit   = request.args.get("limit",   type=int, default=15)

    conditions, params = [], []
    if state:   conditions.append("state = ?");   params.append(state)
    if year:    conditions.append("year = ?");    params.append(year)
    if quarter: conditions.append("quarter = ?"); params.append(quarter)

    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
    rows  = query_db(f"""
        SELECT state, district, SUM(transaction_count) as total_count, SUM(transaction_amount) as total_amount
        FROM map_transaction {where}
        GROUP BY state, district ORDER BY total_amount DESC LIMIT ?
    """, params + [limit])

    for r in rows:
        r["district"] = title_case(r["district"])
    return jsonify(rows)


@app.route("/api/transactions/by-district-avg")
def api_txn_by_district_avg():
    state   = request.args.get("state")
    year    = request.args.get("year",    type=int)
    quarter = request.args.get("quarter", type=int)
    limit   = request.args.get("limit",   type=int, default=15)

    conditions, params = [], []
    if state:   conditions.append("state = ?");   params.append(state)
    if year:    conditions.append("year = ?");    params.append(year)
    if quarter: conditions.append("quarter = ?"); params.append(quarter)

    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
    rows  = query_db(f"""
        SELECT state, district,
               SUM(transaction_count)  as total_count,
               SUM(transaction_amount) as total_amount,
               CASE WHEN SUM(transaction_count) > 0
                    THEN SUM(transaction_amount) * 1.0 / SUM(transaction_count)
                    ELSE 0 END as avg_value
        FROM map_transaction {where}
        GROUP BY state, district
        HAVING SUM(transaction_count) > 100
        ORDER BY avg_value DESC LIMIT ?
    """, params + [limit])

    for r in rows:
        r["district"] = title_case(r["district"])
    return jsonify(rows)


@app.route("/api/transactions/top-districts")
def api_txn_top_districts():
    year    = request.args.get("year",    type=int)
    quarter = request.args.get("quarter", type=int)
    limit   = request.args.get("limit",   type=int, default=15)

    conditions, params = [], []
    if year:    conditions.append("year = ?");    params.append(year)
    if quarter: conditions.append("quarter = ?"); params.append(quarter)

    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
    rows  = query_db(f"""
        SELECT state, district, SUM(transaction_count) as total_count, SUM(transaction_amount) as total_amount
        FROM map_transaction {where}
        GROUP BY state, district ORDER BY total_amount DESC LIMIT ?
    """, params + [limit])

    for r in rows:
        r["district"] = title_case(r["district"])
    return jsonify(rows)


# ══════════════════════════════════════════════════════════════════════════════
# USER API
# ══════════════════════════════════════════════════════════════════════════════

@app.route("/api/users/by-brand")
def api_users_by_brand():
    state   = request.args.get("state")
    year    = request.args.get("year",    type=int)
    quarter = request.args.get("quarter", type=int)

    conditions, params = [], []
    if state:   conditions.append("state = ?");   params.append(state)
    if year:    conditions.append("year = ?");    params.append(year)
    if quarter: conditions.append("quarter = ?"); params.append(quarter)

    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
    rows  = query_db(f"""
        SELECT brand, SUM(user_count) as total_users, AVG(user_percentage) as avg_percentage
        FROM aggregated_user {where}
        GROUP BY brand ORDER BY total_users DESC
    """, params)
    return jsonify(rows)


@app.route("/api/users/by-state")
def api_users_by_state():
    year    = request.args.get("year",    type=int)
    quarter = request.args.get("quarter", type=int)

    conditions, params = [], []
    if year:    conditions.append("year = ?");    params.append(year)
    if quarter: conditions.append("quarter = ?"); params.append(quarter)

    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
    rows  = query_db(f"""
        SELECT state, SUM(user_count) as total_users
        FROM aggregated_user {where}
        GROUP BY state ORDER BY total_users DESC
    """, params)
    return jsonify(rows)


@app.route("/api/users/by-district")
def api_users_by_district():
    state   = request.args.get("state")
    year    = request.args.get("year",    type=int)
    quarter = request.args.get("quarter", type=int)
    limit   = request.args.get("limit",   type=int, default=15)

    conditions, params = [], []
    if state:   conditions.append("state = ?");   params.append(state)
    if year:    conditions.append("year = ?");    params.append(year)
    if quarter: conditions.append("quarter = ?"); params.append(quarter)

    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
    rows  = query_db(f"""
        SELECT district, SUM(registered_user) as total_registered, SUM(app_opens) as total_app_opens
        FROM map_user {where}
        GROUP BY district ORDER BY total_registered DESC LIMIT ?
    """, params + [limit])

    for r in rows:
        r["district"] = title_case(r["district"])
    return jsonify(rows)


# ══════════════════════════════════════════════════════════════════════════════
# EXPLORER API
# ══════════════════════════════════════════════════════════════════════════════

@app.route("/api/explorer/trend")
def api_explorer_trend():
    state    = request.args.get("state")
    txn_type = request.args.get("txn_type")

    conditions, params = [], []
    if state:    conditions.append("state = ?");            params.append(state)
    if txn_type: conditions.append("transaction_type = ?"); params.append(txn_type)

    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
    rows  = query_db(f"""
        SELECT year, quarter, SUM(transaction_count) as total_count, SUM(transaction_amount) as total_amount
        FROM aggregated_transaction {where}
        GROUP BY year, quarter ORDER BY year, quarter
    """, params)

    for r in rows:
        r["period"] = f"{r['year']} Q{r['quarter']}"
    return jsonify(rows)


@app.route("/api/explorer/insurance-trend")
def api_explorer_insurance_trend():
    state = request.args.get("state")

    conditions, params = [], []
    if state: conditions.append("state = ?"); params.append(state)

    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
    rows  = query_db(f"""
        SELECT year, quarter, SUM(insurance_count) as total_count, SUM(insurance_amount) as total_amount
        FROM aggregated_insurance {where}
        GROUP BY year, quarter ORDER BY year, quarter
    """, params)

    for r in rows:
        r["period"] = f"{r['year']} Q{r['quarter']}"
    return jsonify(rows)


@app.route("/api/explorer/yoy")
def api_explorer_yoy():
    state = request.args.get("state")

    conditions, params = [], []
    if state: conditions.append("state = ?"); params.append(state)

    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
    rows  = query_db(f"""
        SELECT year, SUM(transaction_count) as total_count, SUM(transaction_amount) as total_amount
        FROM aggregated_transaction {where}
        GROUP BY year ORDER BY year
    """, params)
    return jsonify(rows)


# ══════════════════════════════════════════════════════════════════════════════
# INSURANCE API
# ══════════════════════════════════════════════════════════════════════════════

@app.route("/api/insurance/by-state")
def api_insurance_by_state():
    year    = request.args.get("year",    type=int)
    quarter = request.args.get("quarter", type=int)

    conditions, params = [], []
    if year:    conditions.append("year = ?");    params.append(year)
    if quarter: conditions.append("quarter = ?"); params.append(quarter)

    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
    rows  = query_db(f"""
        SELECT state, SUM(insurance_count) as total_count, SUM(insurance_amount) as total_amount
        FROM aggregated_insurance {where}
        GROUP BY state ORDER BY total_amount DESC
    """, params)
    return jsonify(rows)


# ══════════════════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)