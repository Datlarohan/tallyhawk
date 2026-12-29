import json, os, tempfile, threading, unittest, urllib.error, urllib.request
import app

class WebTests(unittest.TestCase):
    def test_sign_in_refund_and_sign_out(self):
        with tempfile.TemporaryDirectory() as d:
            old, app.DB = app.DB, os.path.join(d, "t.db")
            server = app.ThreadingHTTPServer(("127.0.0.1", 0), app.Handler)
            threading.Thread(target=server.serve_forever, daemon=True).start()
            cookie = ""

            def call(path, body=None):
                req = urllib.request.Request(f"http://127.0.0.1:{server.server_port}/api/{path}",
                    None if body is None else json.dumps(body).encode(),
                    {"Content-Type": "application/json", "Cookie": cookie})
                try:
                    with urllib.request.urlopen(req) as r:
                        return r.status, json.load(r), r.headers.get("Set-Cookie", "")
                except urllib.error.HTTPError as e:
                    with e:
                        return e.code, json.load(e), ""
            try:
                for path in app.STATIC:
                    url = f"http://127.0.0.1:{server.server_port}{path}"
                    with urllib.request.urlopen(url) as r:
                        self.assertEqual(r.status, 200)
                self.assertEqual(call("orders")[0], 401)
                cookie = call("register", {"name": "tester", "password": "password123"})[2].split(";")[0]
                self.assertEqual(call("refunds", {"order_id": "A1", "cents": 500})[1]["gap"], 0)
                self.assertEqual(call("orders")[1][0]["order_id"], "A1")
                self.assertEqual(call("login", {"name": "tester", "password": "wrong-pass"})[0], 400)
                call("logout", {})
                self.assertEqual(call("orders")[0], 401)
            finally:
                server.shutdown(); server.server_close(); app.DB = old
