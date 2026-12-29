# Tallyhawk

**Spot every missing cent.** A refund system you can break, trace and repair.

> All data here is synthetic. The original test repository was not available, so the causes and the
> $41,212.87 gap were planted by `scripts/make_data.py`. This shows a method, not what happened to real money.

## The problem
At month end, the payment provider had paid out more than the ledger recorded. Tallyhawk simulates the
refund system, reproduces the faults, fixes them and traces the gap.

## How a refund flows
    Checkout API  ->  4 parallel workers  ->  Payment provider  ->  Ledger

## Run it
Needs Python 3.12 or newer and no pip packages. The web page needs internet to load React and fonts.

    git clone https://github.com/Datlarohan/tallyhawk.git
    cd tallyhawk/refund-system
    python scripts/make_data.py
    python scripts/reconcile.py
    python app.py

Open http://127.0.0.1:8000 and create an account (stored locally).

## Pages
| Page | What you can do |
|---|---|
| Home | Animated overview of the gap |
| My refunds | See your refunds, totals, search and view details |
| Watchlist | Keep starred refunds together |
| Recent | Reopen refunds you viewed |
| Express refund | Send a refund and watch it move through the four parts (the step animation is illustrative) |
| Fault lab | Switch on timeouts, crashes and slow replies, with protection on or off |
| Investigate | Trace each part of the gap to its transactions |
| Customers | Review double payments. Nothing is charged |
| Analytics | Gap by month |
| CFO note | Plain-language summary, printable |
| Profile | Name, role and lab history, saved in the browser |

## Results on the synthetic data
| Cause | USD | Transactions |
|---|---|---|
| Paid, not in ledger | 35,139.07 | 232 |
| Paid twice, recorded once | 5,768.60 | 37 |
| Exchange-rate difference | 305.20 | 1,993 |
| Unexplained | 0.00 | 0 |
| **Total** | **41,212.87** | |

## Fixes
- The request ID is the provider's idempotency key, so a retry cannot pay again.
- A job lease expires after a worker crash, and the job is retried with the same key.
- The ledger books the provider's USD amount instead of converting it separately.

## Tests
    python -m unittest discover -s tests -t .
    python -m loadgen.run            # protected
    python -m loadgen.run --unsafe   # reproduces the faults

## Project layout
| Path | Contents |
|---|---|
| `checkout/`, `worker/`, `provider_sim/`, `ledger/` | The four parts |
| `accounts/`, `app.py` | Sign-in, history and web server |
| `web/` | React front end |
| `loadgen/` | Failure load test |
| `scripts/` | Data generator, reconciliation, dry-run clawback list |
| `problem/` | The unfixed worker |
| `data/`, `logs/` | Synthetic data |

## Limits
No real provider or money, no HTTPS or login rate limit, and the fix assumes the provider honours
idempotency keys. Details are in [REPORT.md](REPORT.md).

Documents: [PROBLEM](PROBLEM.md), [UNDERSTANDING](UNDERSTANDING.md), [DECISIONS](DECISIONS.md), [RUNBOOK](RUNBOOK.md).
