import csv
import json
import os
import threading
import time
import uuid
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from accounts import store
from checkout import api
from ledger import db as ledger
from loadgen.run import run
from worker import worker

os.chdir(os.path.dirname(os.path.abspath(__file__)))  # work from any folder
DB = "app.db"
LOCK = threading.Lock()

STATIC = {"/css/base.css": "text/css", "/css/show.css": "text/css", "/css/pages.css": "text/css",
          "/js/app.js": "text/javascript", "/js/fx.js": "text/javascript"}


class Handler(BaseHTTPRequestHandler):
    def send(self, code, body, kind="application/json", cookie=None):
        data = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(data)))
        if cookie is not None:
            age = 8 * 3600 if cookie else 0
            self.send_header(
                "Set-Cookie", f"session={cookie}; Max-Age={age}; Path=/; HttpOnly; SameSite=Strict")
        self.end_headers()
        self.wfile.write(data)

    def token(self):
        c = SimpleCookie(self.headers.get("Cookie", "")).get("session")
        return c.value if c else ""

    def do_GET(self):
        if self.path == "/":
            with open("web/index.html", "rb") as f:
                return self.send(200, f.read(), "text/html; charset=utf-8")
        if self.path in STATIC:
            with open("web" + self.path, "rb") as f:
                return self.send(200, f.read(), STATIC[self.path] + "; charset=utf-8")
        db = store.connect(DB)
        try:
            name = store.user(db, self.token())
            if not name:
                return self.send(401, {"error": "Please sign in"})
            if self.path == "/api/me":
                return self.send(200, {"name": name})
            if self.path == "/api/orders":
                return self.send(200, store.orders(db, name))
        finally:
            db.close()
        if self.path in ("/api/gap", "/api/evidence"):
            file = "data/gap.json" if self.path == "/api/gap" else "data/evidence.csv"
            if not os.path.exists(file):
                return self.send(404, {"error": "Run make_data.py and reconcile.py first"})
            with open(file, newline="") as f:
                return self.send(200, json.load(f) if file.endswith("json") else list(csv.DictReader(f)))
        self.send(404, {"error": "Not found"})

    def do_POST(self):
        db = store.connect(DB)
        try:
            # JSON only plus a SameSite cookie, so other sites cannot act for the user
            if self.headers.get("Content-Type") != "application/json":
                raise ValueError("JSON required")
            size = int(self.headers["Content-Length"])
            if not 0 < size <= 10_000:
                raise ValueError("Request too large")
            body = json.loads(self.rfile.read(size))
            if self.path in ("/api/register", "/api/login"):
                action = store.register if self.path == "/api/register" else store.login
                token = action(db, str(body.get("name", "")),
                               str(body.get("password", "")))
                return self.send(200, {"name": store.user(db, token)}, cookie=token)
            name = store.user(db, self.token())
            if not name:
                return self.send(401, {"error": "Please sign in"})
            if self.path == "/api/logout":
                db.execute("DELETE FROM sessions WHERE token=?",
                           (self.token(),))
                return self.send(200, {}, cookie="")
            if self.path == "/api/load":
                rates = {k: min(max(float(body.get(k, d)), 0), top) for k, d, top in
                         (("timeout", .2, .4), ("crash", .1, .3), ("slow", .01, .03))}
                return self.send(200, run(safe=bool(body.get("safe")), **rates))
            if self.path in ("/api/watch", "/api/view"):
                change = "watched=1-watched" if self.path == "/api/watch" else f"viewed={time.time()}"
                db.execute(f"UPDATE history SET {change} WHERE request_id=? AND name=?",
                           (str(body.get("request_id")), name))
                return self.send(200, store.orders(db, name))
            if self.path == "/api/refunds":
                rid = str(body.get("request_id") or uuid.uuid4())
                order = str(body.get("order_id", "")).strip()[:40]
                cents, currency = body.get(
                    "cents"), body.get("currency", "USD")
                with LOCK:
                    books = ledger.connect(DB)
                    try:
                        api.accept(books, rid, order, cents, currency)
                        worker.drain(DB)
                        db.execute("INSERT OR IGNORE INTO history(request_id,name,order_id,cents,currency,created) "
                                   "VALUES(?,?,?,?,?,?)", (rid, name, order, cents, currency, time.time()))
                        return self.send(200, ledger.summary(books))
                    finally:
                        books.close()
            self.send(404, {"error": "Not found"})
        except (ValueError, TypeError, KeyError, AttributeError) as e:
            self.send(400, {"error": str(e)})
        finally:
            db.close()

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    print("Tallyhawk is running: http://127.0.0.1:8000")
    ThreadingHTTPServer(("127.0.0.1", 8000), Handler).serve_forever()
