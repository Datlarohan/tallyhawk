import os, tempfile
from checkout import api
from ledger import db as ledger
from problem import worker_buggy

with tempfile.TemporaryDirectory() as d:
    path = os.path.join(d, "bug.db")
    db = ledger.connect(path)
    for i in range(200):
        api.accept(db, f"r{i}", f"o{i}", 1000 + i, "EUR" if i % 5 == 0 else "USD")
    worker_buggy.drain(path, {"timeout": 0.2, "crash": 0.1, "slow": 0.01})
    print(ledger.summary(db))
    db.close()
