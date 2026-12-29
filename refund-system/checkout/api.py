def accept(db, request_id, order_id, cents, currency="USD"):
    """Accept a refund once. Repeating the same request is harmless."""
    if not request_id or not order_id or type(cents) is not int or not 0 < cents <= 10**8 or currency not in ("USD", "EUR"):
        raise ValueError("Enter an order, a positive amount and USD or EUR")
    db.execute("INSERT OR IGNORE INTO jobs(request_id,order_id,cents,currency) VALUES(?,?,?,?)",
               (request_id, order_id, cents, currency))
    row = db.execute("SELECT order_id,cents,currency FROM jobs WHERE request_id=?", (request_id,)).fetchone()
    if row != (order_id, cents, currency):
        raise ValueError("That request ID belongs to a different refund")
