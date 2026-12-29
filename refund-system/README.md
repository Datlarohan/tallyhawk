# Tallyhawk
Refund simulation with a fault demo, reconciliation and a multi-page React app (overview, fault lab, investigation, customers, refunds, local profile), with sign-in, order history, watchlist and analytics. All data is synthetic.
Needs Python 3.12; the page needs internet to load React.

    python scripts/make_data.py
    python scripts/reconcile.py
    python -m unittest discover -s tests -t .
    python app.py            # http://127.0.0.1:8000

| Path | Contents |
|---|---|
| checkout/, worker/, provider_sim/, ledger/ | The four parts |
| loadgen/ | Failure load test |
| scripts/ | Data generator, reconciliation, dry-run clawback list |
| data/, logs/ | Synthetic data, regenerate with scripts/make_data.py |

See PROBLEM.md, UNDERSTANDING.md, DECISIONS.md, REPORT.md and RUNBOOK.md.

## Problem and solution
| Problem | Solution |
|---|---|
| PROBLEM.md | REPORT.md |
| problem/worker_buggy.py | worker/worker.py |
| data/ (synthetic, planted faults) | scripts/reconcile.py, data/evidence.csv |
