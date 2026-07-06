import os
import json
import sqlite3

BASE_DIR  = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_ROOT = os.path.join(BASE_DIR, "data", "phonepe_pulse_git", "data")
DB_PATH   = os.path.join(BASE_DIR, "database", "phonepe.db")

SCHEMA = """
CREATE TABLE IF NOT EXISTS aggregated_transaction (
    state               TEXT,
    year                INTEGER,
    quarter             INTEGER,
    transaction_type    TEXT,
    transaction_count   INTEGER,
    transaction_amount  REAL
);
CREATE TABLE IF NOT EXISTS aggregated_user (
    state           TEXT,
    year            INTEGER,
    quarter         INTEGER,
    brand           TEXT,
    user_count      INTEGER,
    user_percentage REAL
);
CREATE TABLE IF NOT EXISTS aggregated_insurance (
    state            TEXT,
    year             INTEGER,
    quarter          INTEGER,
    insurance_type   TEXT,
    insurance_count  INTEGER,
    insurance_amount REAL
);
CREATE TABLE IF NOT EXISTS map_transaction (
    state              TEXT,
    year               INTEGER,
    quarter            INTEGER,
    district           TEXT,
    transaction_count  INTEGER,
    transaction_amount REAL
);
CREATE TABLE IF NOT EXISTS map_user (
    state           TEXT,
    year            INTEGER,
    quarter         INTEGER,
    district        TEXT,
    registered_user INTEGER,
    app_opens       INTEGER
);
CREATE TABLE IF NOT EXISTS map_insurance (
    state            TEXT,
    year             INTEGER,
    quarter          INTEGER,
    district         TEXT,
    insurance_count  INTEGER,
    insurance_amount REAL
);
CREATE TABLE IF NOT EXISTS top_transaction (
    state              TEXT,
    year               INTEGER,
    quarter            INTEGER,
    entity_type        TEXT,
    entity_name        TEXT,
    transaction_count  INTEGER,
    transaction_amount REAL
);
CREATE TABLE IF NOT EXISTS top_user (
    state           TEXT,
    year            INTEGER,
    quarter         INTEGER,
    entity_type     TEXT,
    entity_name     TEXT,
    registered_user INTEGER
);
CREATE TABLE IF NOT EXISTS top_insurance (
    state            TEXT,
    year             INTEGER,
    quarter          INTEGER,
    entity_type      TEXT,
    entity_name      TEXT,
    insurance_count  INTEGER,
    insurance_amount REAL
);
"""


def format_state(raw):
    return raw.replace("-", " ").title()


def iter_state_files(category_path):
    state_root = os.path.join(category_path, "country", "india", "state")
    if not os.path.isdir(state_root):
        print(f"    [MISSING] {state_root}")
        return
    for raw_state in os.listdir(state_root):
        state_path = os.path.join(state_root, raw_state)
        if not os.path.isdir(state_path):
            continue
        state = format_state(raw_state)
        for year_str in os.listdir(state_path):
            year_path = os.path.join(state_path, year_str)
            if not os.path.isdir(year_path):
                continue
            try:
                year = int(year_str)
            except ValueError:
                continue
            for fname in os.listdir(year_path):
                if not fname.endswith(".json"):
                    continue
                quarter = int(os.path.splitext(fname)[0])
                fpath = os.path.join(year_path, fname)
                try:
                    with open(fpath, "r", encoding="utf-8") as f:
                        yield state, year, quarter, json.load(f)
                except Exception as e:
                    print(f"    [SKIP] {fpath} — {e}")


def extract_aggregated_transaction(cur):
    path = os.path.join(DATA_ROOT, "aggregated", "transaction")
    rows = []
    for state, year, quarter, d in iter_state_files(path):
        for txn in (d.get("data") or {}).get("transactionData") or []:
            pi = (txn.get("paymentInstruments") or [{}])[0]
            rows.append((
                state, year, quarter,
                txn.get("name"),
                pi.get("count", 0),
                pi.get("amount", 0.0)
            ))
    cur.executemany("INSERT INTO aggregated_transaction VALUES (?,?,?,?,?,?)", rows)
    print(f"  aggregated_transaction  ->  {len(rows):,} rows")


def extract_aggregated_user(cur):
    path = os.path.join(DATA_ROOT, "aggregated", "user")
    rows = []
    for state, year, quarter, d in iter_state_files(path):
        for dev in (d.get("data") or {}).get("usersByDevice") or []:
            rows.append((
                state, year, quarter,
                dev.get("brand"),
                dev.get("count", 0),
                round(float(dev.get("percentage", 0)) * 100, 4)
            ))
    cur.executemany("INSERT INTO aggregated_user VALUES (?,?,?,?,?,?)", rows)
    print(f"  aggregated_user         ->  {len(rows):,} rows")


def extract_aggregated_insurance(cur):
    path = os.path.join(DATA_ROOT, "aggregated", "insurance")
    rows = []
    for state, year, quarter, d in iter_state_files(path):
        for txn in (d.get("data") or {}).get("transactionData") or []:
            pi = (txn.get("paymentInstruments") or [{}])[0]
            rows.append((
                state, year, quarter,
                txn.get("name"),
                pi.get("count", 0),
                pi.get("amount", 0.0)
            ))
    cur.executemany("INSERT INTO aggregated_insurance VALUES (?,?,?,?,?,?)", rows)
    print(f"  aggregated_insurance    ->  {len(rows):,} rows")


def extract_map_transaction(cur):
    path = os.path.join(DATA_ROOT, "map", "transaction", "hover")
    rows = []
    for state, year, quarter, d in iter_state_files(path):
        for item in (d.get("data") or {}).get("hoverDataList") or []:
            m = (item.get("metric") or [{}])[0]
            rows.append((
                state, year, quarter,
                item.get("name", "").replace(" district", "").strip(),
                m.get("count", 0),
                m.get("amount", 0.0)
            ))
    cur.executemany("INSERT INTO map_transaction VALUES (?,?,?,?,?,?)", rows)
    print(f"  map_transaction         ->  {len(rows):,} rows")


def extract_map_user(cur):
    path = os.path.join(DATA_ROOT, "map", "user", "hover")
    rows = []
    for state, year, quarter, d in iter_state_files(path):
        for district, info in ((d.get("data") or {}).get("hoverData") or {}).items():
            rows.append((
                state, year, quarter,
                district.replace(" district", "").strip(),
                info.get("registeredUsers", 0),
                info.get("appOpens", 0)
            ))
    cur.executemany("INSERT INTO map_user VALUES (?,?,?,?,?,?)", rows)
    print(f"  map_user                ->  {len(rows):,} rows")


def extract_map_insurance(cur):
    path = os.path.join(DATA_ROOT, "map", "insurance", "hover")
    rows = []
    for state, year, quarter, d in iter_state_files(path):
        for item in (d.get("data") or {}).get("hoverDataList") or []:
            m = (item.get("metric") or [{}])[0]
            rows.append((
                state, year, quarter,
                item.get("name", "").replace(" district", "").strip(),
                m.get("count", 0),
                m.get("amount", 0.0)
            ))
    cur.executemany("INSERT INTO map_insurance VALUES (?,?,?,?,?,?)", rows)
    print(f"  map_insurance           ->  {len(rows):,} rows")


def extract_top_transaction(cur):
    path = os.path.join(DATA_ROOT, "top", "transaction")
    rows = []
    for state, year, quarter, d in iter_state_files(path):
        top_data = (d.get("data") or {})
        for entity_type in ("districts", "pincodes"):
            for item in (top_data.get(entity_type) or []):
                pi = (item.get("paymentInstruments") or [{}])[0]
                rows.append((
                    state, year, quarter,
                    entity_type,
                    item.get("entityName", ""),
                    pi.get("count", 0),
                    pi.get("amount", 0.0)
                ))
    cur.executemany("INSERT INTO top_transaction VALUES (?,?,?,?,?,?,?)", rows)
    print(f"  top_transaction         ->  {len(rows):,} rows")


def extract_top_user(cur):
    path = os.path.join(DATA_ROOT, "top", "user")
    rows = []
    for state, year, quarter, d in iter_state_files(path):
        top_data = (d.get("data") or {})
        for entity_type in ("districts", "pincodes"):
            for item in (top_data.get(entity_type) or []):
                rows.append((
                    state, year, quarter,
                    entity_type,
                    item.get("name", ""),
                    item.get("registeredUsers", 0)
                ))
    cur.executemany("INSERT INTO top_user VALUES (?,?,?,?,?,?)", rows)
    print(f"  top_user                ->  {len(rows):,} rows")


def extract_top_insurance(cur):
    path = os.path.join(DATA_ROOT, "top", "insurance")
    rows = []
    for state, year, quarter, d in iter_state_files(path):
        top_data = (d.get("data") or {})
        for entity_type in ("districts", "pincodes"):
            for item in (top_data.get(entity_type) or []):
                pi = (item.get("paymentInstruments") or [{}])[0]
                rows.append((
                    state, year, quarter,
                    entity_type,
                    item.get("entityName", ""),
                    pi.get("count", 0),
                    pi.get("amount", 0.0)
                ))
    cur.executemany("INSERT INTO top_insurance VALUES (?,?,?,?,?,?,?)", rows)
    print(f"  top_insurance           ->  {len(rows):,} rows")


def main():
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)
        print(f"Removed old DB: {DB_PATH}")

    con = sqlite3.connect(DB_PATH)
    cur = con.cursor()
    cur.executescript(SCHEMA)
    print(f"Schema created: {DB_PATH}\n")

    for fn in [
        extract_aggregated_transaction,
        extract_aggregated_user,
        extract_aggregated_insurance,
        extract_map_transaction,
        extract_map_user,
        extract_map_insurance,
        extract_top_transaction,
        extract_top_user,
        extract_top_insurance,
    ]:
        try:
            fn(cur)
        except Exception as e:
            import traceback
            print(f"\n[ERROR] {fn.__name__}:")
            traceback.print_exc()

    con.commit()
    con.close()
    size_mb = os.path.getsize(DB_PATH) / (1024 * 1024)
    print(f"\nDone! phonepe.db -> {size_mb:.2f} MB")


if __name__ == "__main__":
    main()