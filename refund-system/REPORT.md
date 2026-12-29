# Report
**Run all tests:** `python -m unittest discover -s tests -t .`

All data is synthetic. The causes and total were planted, so this demonstrates the method only.

Reproduce the numbers: `python scripts/make_data.py && python scripts/reconcile.py && python scripts/clawback.py`

## 1. Gap breakdown
| Cause | USD | Transactions | Evidence (all rows in data/evidence.csv) |
|---|---|---|---|
| Paid, not in ledger | 35,139.07 | 232 | e.g. `M00012` / `P0300049` in `data/settlements/2026-08-01.csv` |
| Paid twice, recorded once | 5,768.60 | 37 | e.g. `R274271` / `P0300019` in `data/settlements/2026-08-01.csv` |
| Exchange-rate difference | 305.20 | 1,993 | e.g. `R012643` / `P0012643` in `data/settlements/2026-08-01.csv` |
| Unexplained | 0.00 | 0 | |
| **Total** | **41,212.87** | | |

The missing-ledger amounts were generated to fill the rest of the total.

## 2. Fixes and proof
| Cause | Fix | Proof |
|---|---|---|
| Retry pays twice | Request ID is the provider's idempotency key (`worker/worker.py`) | 0 extra payments |
| Crash before ledger write | Job lease expires and is retried with the same key | 0 gap |
| Exchange rate | Book the provider's USD figure | EUR-only test, gap 0 |

`python -m loadgen.run` gave: 200 requests, paid 224290, booked 224290 (cents), gap 0, extra 0.
`python -m loadgen.run --unsafe` gave: gap 93851 cents, 84 extra payments. Unsafe figures vary between runs.
`--unsafe` exists to demonstrate the bugs and must not exist in a production system.
Last test run: 5 tests, OK.

## 3. Customers paid twice
37 customers, $5,768.60. Proposed $150 threshold:
- 20 payments, $4,692.30: verify, then contact and agree repayment.
- 17 payments, $1,076.30: review for write-off.

Do not re-charge cards automatically. Finance's plan risks charging the wrong person and is hard to undo.
`scripts/clawback.py` only lists cases.

## 4. Note to the CFO
In our test data, the provider paid $41,212.87 more than our books show. Most of it, $35,139.07, was paid but never recorded. $5,768.60 was paid twice to 37 customers. $305.20 came from using different exchange rates. The corrected simulation no longer creates these differences under tested failures. These figures are made up for testing, so they do not show what happened to real money. Before acting, we need the actual ledger and provider records. We recommend no automatic re-charging.

## 5. What the agent got wrong
- The first app handled only USD, so the exchange-rate cause had no fix. Caught when comparing the data with the code.
- After restructuring, the test command failed because `tests/__init__.py` was missing. Caught by running it.
- An early plan promised a pending ledger record. The code keeps the pending job instead.

## 6. Not done and not known
- Past missing ledger entries are not backfilled; Finance should approve corrections.
- A repeat submitted with a new request ID is not detected.
- The fix relies on the real provider honouring idempotency keys.
- Accounts are for local use: no HTTPS, password reset or login rate limit. No real provider or production deployment.
- Logs are a small synthetic sample, not 1.5 million lines.
- The website loads React from a CDN; confirm this is allowed under the no-new-dependencies rule.
- The real cause of any real gap is unknown.
