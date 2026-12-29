"""Writes SYNTHETIC data with three planted causes totalling $41,212.87."""
import csv, datetime as dt, os, random, sqlite3
from collections import defaultdict
TARGET, N = 4121287, 300_000
rng = random.Random(42)
days = [dt.date(2026, 8, 1) + dt.timedelta(i) for i in range(92)]   # Aug to Oct
rate = {i: 10500 + 10 * i for i in range(-1, 92)}                   # USD per EUR x 10000
usd = lambda amount, cur, i: amount if cur == "USD" else round(amount * rate[i] / 10000)

rows = []
for n in range(N):
    i, cur = rng.randrange(92), "EUR" if rng.random() < 0.2 else "USD"
    rows.append((f"R{n:06}", f"C{rng.randrange(80000):05}", i, cur, rng.randrange(500, 30000)))

doubled = rng.sample([r for r in rows if r[3] == "USD"], 37)
used = {r[0] for r in doubled}
stale = rng.sample([r for r in rows if r[3] == "EUR" and r[0] not in used], 2000)
used |= {r[0] for r in stale}
stale_ids = {r[0] for r in stale}
gap = sum(r[4] for r in doubled) + sum(usd(r[4], "EUR", r[2]) - usd(r[4], "EUR", r[2] - 1) for r in stale)

# payments that never reached the ledger make up the rest
missing, left = [], TARGET - gap
assert left > 0
while left:
    cents = left if left <= 30000 else rng.randrange(500, min(30000, left - 499))
    missing.append((f"M{len(missing):05}", f"C{rng.randrange(80000):05}", rng.randrange(92), "USD", cents))
    left -= cents

os.makedirs("data/settlements", exist_ok=True)
def save(name, head, lines):
    with open(f"data/{name}", "w", newline="") as f:
        w = csv.writer(f); w.writerow(head); w.writerows(lines)
head = ["request_id", "customer_id", "date", "currency", "amount_cents", "usd_cents"]
# planted FX bug: these ledger rows use the previous day's rate
book = [(r, c, days[i], cur, a, usd(a, cur, i - 1 if r in stale_ids else i)) for r, c, i, cur, a in rows]
save("ledger.csv", head, book)
if os.path.exists("data/ledger.db"):
    os.remove("data/ledger.db")
db = sqlite3.connect("data/ledger.db")
db.execute("CREATE TABLE ledger(request_id TEXT PRIMARY KEY, customer_id TEXT, date TEXT, currency TEXT, amount_cents INT, usd_cents INT)")
db.executemany("INSERT INTO ledger VALUES(?,?,?,?,?,?)", ((*x[:2], str(x[2]), *x[3:]) for x in book))
db.commit(); db.close()
daily = defaultdict(list)
for k, (r, c, i, cur, a) in enumerate(rows + doubled + missing):
    daily[days[i]].append((f"P{k:07}", r, c, days[i], cur, a, usd(a, cur, i)))
for d, lines in daily.items():
    save(f"settlements/{d}.csv", ["payment_id"] + head, lines)
os.makedirs("logs/worker", exist_ok=True)
with open("logs/worker/incidents.log", "w") as f:    # synthetic, planted cases only
    for r in doubled:
        f.write(f"{days[r[2]]} {r[0]} paid\n{days[r[2]]} {r[0]} TIMEOUT reply lost\n{days[r[2]]} {r[0]} retry paid again\n")
    for r in missing:
        f.write(f"{days[r[2]]} {r[0]} paid\n{days[r[2]]} {r[0]} CRASH before ledger write\n")
save("fx_rates.csv", ["date", "eur_usd"], ((d, rate[i] / 10000) for i, d in enumerate(days)))
print("synthetic data written to data/")
