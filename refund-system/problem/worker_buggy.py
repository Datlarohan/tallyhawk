"""THE PROBLEM: the worker before the fixes. Compare with worker/worker.py."""
import random, threading, time
from ledger import db as ledger
from provider_sim import provider

LEASE = 0.5

def work(path, faults, rng):
    db = ledger.connect(path)
    while True:
        now = time.time()
        row = db.execute("""UPDATE jobs SET status='processing', lease=? WHERE request_id=(
          SELECT request_id FROM jobs WHERE status='pending' OR (status='processing' AND lease<?) LIMIT 1)
          RETURNING request_id,cents,currency""", (now + LEASE, now)).fetchall()
        if not row:
            if not db.execute("SELECT 1 FROM jobs WHERE status!='done' LIMIT 1").fetchone():
                break
            time.sleep(0.02)
            continue
        rid, cents, currency = row[0]
        # BUG 1: no idempotency key, so every retry pays again
        pid, usd = provider.pay(db, None, rid, cents, currency)
        r = rng.random()
        if r < faults.get("crash", 0):
            continue                      # died after paying; lease expiry retries it
        r -= faults.get("crash", 0)
        if r < faults.get("timeout", 0):  # paid, but the reply was lost
            db.execute("UPDATE jobs SET status='pending' WHERE request_id=?", (rid,))
            continue
        if rng.random() < faults.get("slow", 0):
            time.sleep(LEASE * 1.2)       # outlives the lease, so another worker may take it
        # BUG 2: converts with yesterday's rate instead of booking the provider's figure
        if currency == "EUR":
            usd = round(cents * provider.YESTERDAY)
        ledger.record(db, rid, pid, usd)
    db.close()

def drain(path, faults=None, seed=1):
    ts = [threading.Thread(target=work, args=(path, faults or {}, random.Random(seed + i))) for i in range(4)]
    for t in ts: t.start()
    for t in ts: t.join()
