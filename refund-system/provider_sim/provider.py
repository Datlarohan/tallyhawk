TODAY, YESTERDAY = 1.10, 1.09   # synthetic USD per EUR

def pay(db, key, rid, cents, currency):
    """A repeated idempotency key returns the original payment."""
    usd = cents if currency == "USD" else round(cents * TODAY)
    cur = db.execute("INSERT OR IGNORE INTO payments(idem_key,request_id,usd_cents) VALUES(?,?,?)", (key, rid, usd))
    if key is None:
        return cur.lastrowid, usd
    return db.execute("SELECT id,usd_cents FROM payments WHERE idem_key=?", (key,)).fetchone()
