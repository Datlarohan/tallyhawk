import random, threading, time
from ledger import db as ledger
from provider_sim import provider

LEASE = 0.5

def work(path, safe, faults, rng):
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
        # FIX 1: one key per refund, so a retry cannot pay again
        pid, usd = provider.pay(db, rid if safe else None, rid, cents, currency)
        r = rng.random()
        if r < faults.get("crash", 0):
            continue                      # died after paying; lease expiry retries it
        r -= faults.get("crash", 0)
        if r < faults.get("timeout", 0):  # paid, but the reply was lost
            db.execute("UPDATE jobs SET status='pending' WHERE request_id=?", (rid,))
            continue
        if rng.random() < faults.get("slow", 0):
            time.sleep(LEASE * 1.2)       # outlives the lease, so another worker may take it
        # FIX 2: book the provider's figure, not a locally converted one
        if not safe and currency == "EUR":
            usd = round(cents * provider.YESTERDAY)
        ledger.record(db, rid, pid, usd)
    db.close()

def drain(path, safe=True, faults=None, seed=1):
    ts = [threading.Thread(target=work, args=(path, safe, faults or {}, random.Random(seed + i))) for i in range(4)]
    for t in ts: t.start()
    for t in ts: t.join()
