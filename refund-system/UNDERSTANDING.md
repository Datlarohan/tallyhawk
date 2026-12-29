# Understanding
Note: this was not handed in before code was written. See DECISIONS.md.

## Flow
`checkout/api.py` accepts a request once. A worker in `worker/worker.py` claims the job,
asks `provider_sim/provider.py` to pay, then `ledger/db.py` books it and closes the job.

## Doubts about the brief
- Double refunds alone may not explain the gap.
- A double refund recorded twice in the ledger creates no gap.
- The customer count of 37 needs checking against settlements.

## Hypotheses, ranked
1. Paid but never booked (crash). Confirm: settlement with no ledger row.
2. Retry pays twice (timeout). Confirm: two payments for one request.
3. Exchange-rate mismatch. Confirm: matched EUR rows differ.
4. Two workers claim one job. Confirm: overlapping claims in logs.

## Approaches
- Prevent: one idempotency key per refund and book the provider's amount. Stops new faults; relies on the provider.
- Detect: reconcile afterwards. Finds unknown causes; acts after money has left.

Chosen: both, prevention in code and reconciliation as a check.

## Plan
Reproduce, reconcile, fix, load test, then advise on customers.
