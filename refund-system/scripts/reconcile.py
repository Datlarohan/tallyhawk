"""Read-only on ledger and settlements. Writes data/evidence.csv and data/gap.json."""
import csv, glob, json, sqlite3
from collections import defaultdict

db = sqlite3.connect("file:data/ledger.db?mode=ro", uri=True)
book = dict(db.execute("SELECT request_id, usd_cents FROM ledger"))
paid = defaultdict(list)
for name in sorted(glob.glob("data/settlements/*.csv")):
    with open(name, newline="") as f:
        for r in csv.DictReader(f):
            paid[r["request_id"]].append((int(r["usd_cents"]), r["payment_id"], r["customer_id"], name))

TWICE, MISSING, FX, OTHER = "Paid twice, recorded once", "Paid, not in ledger", "Exchange-rate difference", "Unexplained"
evidence = []
for rid, p in paid.items():
    if rid not in book:
        evidence += [(MISSING, rid, pid, cust, c, name) for c, pid, cust, name in p]
        continue
    evidence += [(TWICE, rid, pid, cust, c, name) for c, pid, cust, name in p[1:]]
    c, pid, cust, name = p[0]
    if c != book[rid]:
        evidence.append((FX, rid, pid, cust, c - book[rid], name))

gap = sum(x[0] for p in paid.values() for x in p) - sum(book.values())
rows = [{"cause": k, "cents": sum(e[4] for e in evidence if e[0] == k), "count": sum(e[0] == k for e in evidence)}
        for k in (TWICE, MISSING, FX)]
rows.append({"cause": OTHER, "cents": gap - sum(r["cents"] for r in rows), "count": 0})
with open("data/evidence.csv", "w", newline="") as f:
    w = csv.writer(f); w.writerow(["cause", "request_id", "payment_id", "customer_id", "gap_cents", "file"]); w.writerows(evidence)
with open("data/gap.json", "w") as f:
    json.dump({"total": gap, "rows": rows}, f)
for r in rows:
    print(f"{r['cause']:28}{r['cents'] / 100:12,.2f}{r['count']:8}")
print(f"{'Total gap':28}{gap / 100:12,.2f}")
