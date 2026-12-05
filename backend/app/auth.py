"""Accounts, sessions and role checks.

Roles:
  guest - no session: browse, cart, guest checkout, view a guest order by its code.
  user  - signed in: everything a guest can, plus orders linked to the account.
  admin - signed in: manage products and all orders.

Passwords are hashed with scrypt (stdlib). Sessions are random tokens in an
HttpOnly, SameSite=Lax cookie; the database keeps only their SHA-256.
"""
import base64
import datetime
import hashlib
import hmac
import logging
import os
import secrets
import threading
import time
from collections import defaultdict, deque
from typing import Optional

from fastapi import Depends, HTTPException, Request, Response
from sqlalchemy import delete, select

from . import database as db
from .database import sessions, users

log = logging.getLogger("auth")

COOKIE_NAME = "session"
SESSION_TTL = datetime.timedelta(days=7)
# Set COOKIE_SECURE=1 when served over HTTPS so the cookie is never sent in clear text.
COOKIE_SECURE = os.environ.get("COOKIE_SECURE") == "1"

_SCRYPT = {"n": 2**14, "r": 8, "p": 1}


# ── Passwords ─────────────────────────────────────────────────────────────────

def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, dklen=32, **_SCRYPT)
    b64 = lambda b: base64.b64encode(b).decode()  # noqa: E731
    return f"scrypt${_SCRYPT['n']}${_SCRYPT['r']}${_SCRYPT['p']}${b64(salt)}${b64(digest)}"


def verify_password(password: str, stored: str) -> bool:
    try:
        scheme, n, r, p, salt, digest = stored.split("$")
        if scheme != "scrypt":
            return False
        expected = base64.b64decode(digest)
        actual = hashlib.scrypt(password.encode(), salt=base64.b64decode(salt),
                                n=int(n), r=int(r), p=int(p), dklen=len(expected))
        return hmac.compare_digest(actual, expected)
    except (ValueError, TypeError):
        return False


# Verified against when the email is unknown, so response time does not reveal
# which emails have accounts.
_DUMMY_HASH = hash_password(secrets.token_urlsafe(16))


def check_credentials(conn, email: str, password: str) -> Optional[dict]:
    row = conn.execute(select(users).where(users.c.email == email)).mappings().first()
    if not row:
        verify_password(password, _DUMMY_HASH)
        return None
    return dict(row) if verify_password(password, row["password_hash"]) else None


# ── Login throttling ──────────────────────────────────────────────────────────

class LoginLimiter:
    """At most `limit` failed logins per client IP + email in `window` seconds."""

    def __init__(self, limit: int = 5, window: float = 15 * 60):
        self.limit, self.window = limit, window
        self._fails: dict[str, deque] = defaultdict(deque)
        self._lock = threading.Lock()

    def _recent(self, key: str) -> deque:
        q, cutoff = self._fails[key], time.monotonic() - self.window
        while q and q[0] < cutoff:
            q.popleft()
        return q

    def retry_after(self, key: str) -> int:
        with self._lock:
            q = self._recent(key)
            if len(q) < self.limit:
                return 0
            return max(1, int(q[0] + self.window - time.monotonic()))

    def fail(self, key: str) -> None:
        with self._lock:
            self._recent(key).append(time.monotonic())

    def reset(self, key: Optional[str] = None) -> None:
        with self._lock:
            if key is None:
                self._fails.clear()
            else:
                self._fails.pop(key, None)


login_limiter = LoginLimiter()


# ── Sessions ──────────────────────────────────────────────────────────────────

def _token_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _now() -> datetime.datetime:
    return datetime.datetime.now(datetime.timezone.utc)


def _aware(dt: datetime.datetime) -> datetime.datetime:
    # SQLite hands datetimes back without tzinfo.
    return dt if dt.tzinfo else dt.replace(tzinfo=datetime.timezone.utc)


def start_session(conn, response: Response, user_id: int) -> None:
    token = secrets.token_urlsafe(32)
    conn.execute(sessions.insert().values(
        token_hash=_token_hash(token), user_id=user_id, expires_at=_now() + SESSION_TTL,
    ))
    response.set_cookie(
        COOKIE_NAME, token, max_age=int(SESSION_TTL.total_seconds()),
        httponly=True, samesite="lax", secure=COOKIE_SECURE, path="/",
    )


def end_session(conn, request: Request, response: Response) -> None:
    token = request.cookies.get(COOKIE_NAME)
    if token:
        conn.execute(delete(sessions).where(sessions.c.token_hash == _token_hash(token)))
    response.delete_cookie(COOKIE_NAME, path="/", httponly=True, samesite="lax", secure=COOKIE_SECURE)


def public_user(u: dict) -> dict:
    return {"id": u["id"], "email": u["email"], "name": u["name"], "role": u["role"]}


# ── Dependencies ──────────────────────────────────────────────────────────────

def current_user(request: Request) -> Optional[dict]:
    token = request.cookies.get(COOKIE_NAME)
    if not token or len(token) > 128:
        return None
    with db.engine.begin() as conn:
        row = conn.execute(
            select(users, sessions.c.expires_at)
            .join(sessions, sessions.c.user_id == users.c.id)
            .where(sessions.c.token_hash == _token_hash(token))
        ).mappings().first()
        if not row:
            return None
        if _aware(row["expires_at"]) <= _now():
            conn.execute(delete(sessions).where(sessions.c.token_hash == _token_hash(token)))
            return None
        return dict(row)


def require_user(user: Optional[dict] = Depends(current_user)) -> dict:
    if not user:
        raise HTTPException(status_code=401, detail="Please sign in first.")
    return user


def require_admin(user: dict = Depends(require_user)) -> dict:
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Only admins can do this.")
    return user


# ── Bootstrap admin ───────────────────────────────────────────────────────────

DEV_ADMIN_EMAIL = "admin@takeownership.vn"
DEV_ADMIN_PASSWORD = "admin12345"


def ensure_admin(conn) -> None:
    """Create the first admin from ADMIN_EMAIL / ADMIN_PASSWORD if there is none yet."""
    if conn.execute(select(users.c.id).where(users.c.role == "admin")).first():
        return
    email = (os.environ.get("ADMIN_EMAIL") or DEV_ADMIN_EMAIL).strip().lower()
    password = os.environ.get("ADMIN_PASSWORD")
    if not password:
        password = DEV_ADMIN_PASSWORD
        log.warning("No ADMIN_PASSWORD set: created admin %s with the development password. "
                    "Change it before deploying.", email)
    existing = conn.execute(select(users.c.id).where(users.c.email == email)).first()
    if existing:
        conn.execute(users.update().where(users.c.id == existing[0]).values(role="admin"))
        return
    conn.execute(users.insert().values(
        email=email, name="Admin", password_hash=hash_password(password), role="admin", created_at=_now(),
    ))
