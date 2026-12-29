import unittest
from checkout import api
from ledger import db as ledger
from loadgen.run import run

class RefundTests(unittest.TestCase):
    def test_bugs_reproduce(self):
        s = run(safe=False)
        self.assertGreater(s["gap"], 0)
        self.assertGreater(s["extra"], 0)

    def test_fixed_under_timeouts_crashes_and_slow_replies(self):
        s = run(safe=True, slow=0.03)
        self.assertEqual((s["gap"], s["extra"], s["requests"]), (0, 0, 200))

    def test_exchange_rate_fix_without_other_faults(self):
        self.assertGreater(run(False, timeout=0, crash=0, slow=0)["gap"], 0)
        self.assertEqual(run(True, timeout=0, crash=0, slow=0)["gap"], 0)

    def test_checkout_rejects_bad_requests(self):
        db = ledger.connect(":memory:")
        api.accept(db, "a", "o", 100)
        api.accept(db, "a", "o", 100)
        self.assertEqual(ledger.summary(db)["requests"], 1)
        for args in [("a", "o", 200), ("b", "o", -1), ("c", "o", 1, "GBP")]:
            with self.assertRaises(ValueError):
                api.accept(db, *args)
