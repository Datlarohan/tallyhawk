# Problem statement: The books don't balance
A summary, in our words, of the printed system test.

## Situation
A checkout API accepts refunds, four parallel workers pay them through a provider, and a ledger is
closed monthly. At the October close the provider had paid $41,212.87 more than the ledger shows.
Engineering suspects a double-refund bug that hit 37 customers. Finance wants to re-charge them;
Support prefers to write off small amounts and contact only large ones.

## Tasks
1. Assign every dollar of the gap to a cause, with evidence. Show anything unexplained separately.
2. Fix the causes and prove it under load with failures on.
3. Recommend what to do about customers paid twice.
4. Write a short CFO note.
5. Record every update in DECISIONS.md.

## Deliverables
UNDERSTANDING.md (before code changes), DECISIONS.md, code and tests, REPORT.md (six sections),
and the agent conversation in agent-conversation/.

## Rules
Commit as you go without rewriting history, add no dependencies, do not weaken tests, and make
every number reproducible.

## Our version of the problem
The original repository was not available to us, so data and code here are synthetic.
- Unfixed worker: `python -m problem.run` (problem/worker_buggy.py)
- Fixed worker: `python -m loadgen.run` (worker/worker.py)
