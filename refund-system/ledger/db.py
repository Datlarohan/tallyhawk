import sqlite3
SCHEMA = """
CREATE TABLE IF NOT EXISTS jobs(request_id TEXT PRIMARY KEY, order_id TEXT NOT NULL,
 cents INTEGER NOT NULL CHECK(cents>0), currency TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', lease REAL DEFAULT 0);
CREATE TABLE IF NOT EXISTS payments(id INTEGER PRIMARY KEY, idem_key TEXT UNIQUE, request_id TEXT NOT NULL, usd_cents INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS entries(request_id TEXT PRIMARY KEY, payment_id INTEGER UNIQUE, usd_cents INTEGER NOT NULL);
"""
def connect(path):
    db = sqlite3.connect(path, timeout=30, isolation_level=None)
    db.executescript("PRAGMA journal_mode=WAL;" + SCHEMA)
    return db

def record(db, rid, payment_id, usd_cents):
    """Book the refund and finish the job in one transaction."""
    db.execute("BEGIN IMMEDIATE")
    db.execute("INSERT OR IGNORE INTO entries VALUES(?,?,?)", (rid, payment_id, usd_cents))
    db.execute("UPDATE jobs SET status='done' WHERE request_id=?", (rid,))
    db.execute("COMMIT")

def summary(db):
    one = lambda q: db.execute(q).fetchone()[0]
    paid = one("SELECT COALESCE(SUM(usd_cents),0) FROM payments")
    booked = one("SELECT COALESCE(SUM(usd_cents),0) FROM entries")
    return {"requests": one("SELECT COUNT(*) FROM jobs"), "paid": paid, "booked": booked, "gap": paid - booked,
            "extra": one("SELECT COUNT(*)-COUNT(DISTINCT request_id) FROM payments")}
