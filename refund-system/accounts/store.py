"""Local accounts, sessions, refund history, watchlist and recent views."""
import hashlib, hmac, secrets, sqlite3, time

def connect(path):
    db = sqlite3.connect(path, timeout=30, isolation_level=None)
    db.executescript("""
    CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY, salt BLOB, hash BLOB);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, name TEXT, expires REAL);
    CREATE TABLE IF NOT EXISTS history(request_id TEXT PRIMARY KEY, name TEXT, order_id TEXT, cents INT,
      currency TEXT, created REAL, watched INT DEFAULT 0, viewed REAL DEFAULT 0);""")
    return db

def _hash(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 200_000)

def _session(db, name):
    token = secrets.token_urlsafe(32)
    db.execute("INSERT INTO sessions VALUES(?,?,?)", (token, name, time.time() + 8 * 3600))
    return token

def register(db, name, password):
    name = name.strip().lower()
    if not 3 <= len(name) <= 30 or not 8 <= len(password) <= 100:
        raise ValueError("Use a name of 3 to 30 characters and a password of 8 to 100")
    salt = secrets.token_bytes(16)
    try:
        db.execute("INSERT INTO users VALUES(?,?,?)", (name, salt, _hash(password, salt)))
    except sqlite3.IntegrityError:
        raise ValueError("That name is taken")
    return _session(db, name)

def login(db, name, password):
    name = name.strip().lower()
    row = db.execute("SELECT salt,hash FROM users WHERE name=?", (name,)).fetchone()
    if not row or not hmac.compare_digest(row[1], _hash(password, row[0])):
        raise ValueError("Wrong name or password")
    return _session(db, name)

def user(db, token):
    row = db.execute("SELECT name FROM sessions WHERE token=? AND expires>?", (token, time.time())).fetchone()
    return row and row[0]

def orders(db, name):
    cur = db.execute("""SELECT request_id,order_id,cents,currency,created,watched,viewed FROM history
                        WHERE name=? ORDER BY created DESC""", (name,))
    keys = [c[0] for c in cur.description]
    return [dict(zip(keys, row)) for row in cur]
