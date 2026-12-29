import argparse, os, tempfile
from checkout import api
from ledger import db as ledger
from worker import worker

def run(safe=True, n=200, timeout=0.2, crash=0.1, slow=0.01):
    with tempfile.TemporaryDirectory() as d:
        path = os.path.join(d, "load.db")
        db = ledger.connect(path)
        for i in range(n):
            api.accept(db, f"r{i}", f"o{i}", 1000 + i, "EUR" if i % 5 == 0 else "USD")
        worker.drain(path, safe, {"timeout": timeout, "crash": crash, "slow": slow})
        result = ledger.summary(db)
        db.close()
        return result

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--unsafe", action="store_true", help="reproduce the bugs")
    a = p.parse_args()
    print(run(safe=not a.unsafe))
