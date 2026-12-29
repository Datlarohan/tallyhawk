"""DRY RUN ONLY: lists customers paid twice. It has no code that charges anyone."""
import csv
LARGE = 15000  # cents; a proposed review threshold for Support and Finance to agree
with open("data/evidence.csv", newline="") as f:
    hits = [r for r in csv.DictReader(f) if r["cause"].startswith("Paid twice")]
big = [int(r["gap_cents"]) for r in hits if int(r["gap_cents"]) >= LARGE]
small = [int(r["gap_cents"]) for r in hits if int(r["gap_cents"]) < LARGE]
print(f"payments={len(hits)} customers={len({r['customer_id'] for r in hits})} total={sum(big + small) / 100:.2f}")
print(f"contact: {len(big)} payments, {sum(big) / 100:.2f}")
print(f"review for write-off: {len(small)} payments, {sum(small) / 100:.2f}")
