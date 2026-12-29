# Tallyhawk

**Spot every missing cent.** A refund system simulation that reproduces payment faults, fixes them and traces the money gap.

> **Note:** All data is synthetic. The original test repository was not available to me, so the faults
> and the $41,212.87 gap were planted by a script. The results show a method, not a real financial finding.
> The code and documents were built with AI assistance.

## Problem
At month end, the payment provider had paid out more than the ledger recorded.

## How a refund flows
`Checkout API → 4 parallel workers → Payment provider → Ledger`

## Results on synthetic data
| Cause | USD | Transactions |
|---|---|---|
| Paid, not in ledger | 35,139.07 | 232 |
| Paid twice, recorded once | 5,768.60 | 37 |
| Exchange-rate difference | 305.20 | 1,993 |
| Unexplained | 0.00 | 0 |
| **Total** | **41,212.87** | |

## Fixes
- One idempotency key per refund, so a retry cannot pay twice.
- A job left by a crashed worker is retried with the same key.
- The ledger records the provider's USD amount.

## Features
Sign-in, refund history, watchlist, recent views, express refund, fault lab, gap investigation,
customer review, analytics and a CFO note.

## Run it
Needs Python 3.12 or newer and no pip packages. The web page needs internet to load React and fonts.

```bash
cd refund-system
python scripts/make_data.py
python scripts/reconcile.py
python -m unittest discover -s tests -t .
python app.py
```

Open http://127.0.0.1:8000 and create an account.

## Limitations
- No real payment provider or money is involved.
- No HTTPS or login rate limit.
- The retry fix relies on the provider honouring idempotency keys.
- Past missing ledger entries are not backfilled.
- `UNDERSTANDING.md` was
