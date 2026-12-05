"""Accounts, the three roles (guest / user / admin) and security hardening."""
import pytest
from sqlalchemy import select

from app import database as db
from app.auth import COOKIE_NAME

from .conftest import ADMIN

ORDER = {
    "customer_name": "Nguyen Van B", "customer_phone": "0901234567",
    "customer_email": "b@example.com", "customer_address": "1 Hai Ba Trung",
    "items": [{"product_id": 1, "quantity": 1}],
}
NEW_PRODUCT = {"name": "X", "category": "Phone", "grade": "A", "battery": 90, "price": 1, "stock": 1}

ADMIN_ONLY = [
    ("post", "/api/products", NEW_PRODUCT),
    ("put", "/api/products/1", {"price": 1}),
    ("get", "/api/orders", None),
    ("get", "/api/orders/1", None),
    ("patch", "/api/orders/1/status", {"status": "Shipping"}),
    ("get", "/api/admin/overview", None),
    ("get", "/api/images", None),
]


def call(c, method, path, body):
    return getattr(c, method)(path, json=body) if body is not None else getattr(c, method)(path)


# ── Roles ─────────────────────────────────────────────────────────────────────

@pytest.mark.parametrize("method,path,body", ADMIN_ONLY)
def test_guest_is_refused_admin_endpoints(guest, method, path, body):
    assert call(guest, method, path, body).status_code == 401


@pytest.mark.parametrize("method,path,body", ADMIN_ONLY)
def test_customer_is_refused_admin_endpoints(make_user, method, path, body):
    assert call(make_user(), method, path, body).status_code == 403


def test_guest_can_browse_and_check_out(guest):
    assert guest.get("/api/products").status_code == 200
    assert guest.get("/api/products/1").status_code == 200
    r = guest.post("/api/orders", json=ORDER)
    assert r.status_code == 201
    assert guest.get(f"/api/orders/code/{r.json()['order_code']}").status_code == 200
    assert guest.get("/api/auth/me").json() is None
    assert guest.get("/api/me/orders").status_code == 401


def test_customer_orders_are_linked_and_private(make_user, guest, client):
    alice, bob = make_user("alice@example.com"), make_user("bob@example.com")
    code = alice.post("/api/orders", json=ORDER).json()["order_code"]

    mine = alice.get("/api/me/orders").json()
    assert [o["order_code"] for o in mine] == [code]
    assert bob.get("/api/me/orders").json() == []

    # Only the owner and admins can open an account's order by code.
    assert alice.get(f"/api/orders/code/{code}").status_code == 200
    assert bob.get(f"/api/orders/code/{code}").status_code == 404
    assert guest.get(f"/api/orders/code/{code}").status_code == 404
    assert client.get(f"/api/orders/code/{code}").status_code == 200


def test_admin_has_admin_role(client):
    assert client.get("/api/auth/me").json()["role"] == "admin"
    assert client.get("/api/admin/overview").status_code == 200


# ── Accounts ──────────────────────────────────────────────────────────────────

def test_register_signs_in_as_customer(guest):
    r = guest.post("/api/auth/register", json={"name": " An ", "email": " An@Example.com ", "password": "longenough"})
    assert r.status_code == 201
    assert r.json() == {"id": r.json()["id"], "email": "an@example.com", "name": "An", "role": "user"}
    assert guest.get("/api/auth/me").json()["email"] == "an@example.com"


def test_register_cannot_choose_role(guest):
    r = guest.post("/api/auth/register",
                   json={"name": "Eve", "email": "eve@example.com", "password": "longenough", "role": "admin"})
    assert r.json()["role"] == "user"


def test_register_rejects_duplicates_and_weak_passwords(guest, make_user):
    make_user("taken@example.com")
    assert guest.post("/api/auth/register", json={"name": "A", "email": "TAKEN@example.com", "password": "longenough"}).status_code == 409
    assert guest.post("/api/auth/register", json={"name": "A", "email": "new@example.com", "password": "short"}).status_code == 422
    assert guest.post("/api/auth/register", json={"name": "A", "email": "not-an-email", "password": "longenough"}).status_code == 422


def test_password_is_hashed(make_user, test_engine):
    make_user("hash@example.com", password="plain-text-pw")
    with test_engine.connect() as conn:
        stored = conn.execute(select(db.users.c.password_hash).where(db.users.c.email == "hash@example.com")).scalar()
    assert stored.startswith("scrypt$") and "plain-text-pw" not in stored


def test_login_logout(guest, make_user):
    make_user("me@example.com", password="right-password")
    assert guest.post("/api/auth/login", json={"email": "me@example.com", "password": "wrong-password"}).status_code == 401
    assert guest.post("/api/auth/login", json={"email": "ME@example.com", "password": "right-password"}).status_code == 200
    assert guest.get("/api/auth/me").json()["email"] == "me@example.com"
    assert guest.post("/api/auth/logout").status_code == 204
    assert guest.get("/api/auth/me").json() is None


def test_logout_revokes_the_session_server_side(make_user, test_engine):
    c = make_user()
    token = c.cookies.get(COOKIE_NAME)
    c.post("/api/auth/logout")
    c.cookies.set(COOKIE_NAME, token)  # replaying the old cookie must not work
    assert c.get("/api/auth/me").json() is None


def test_unknown_email_and_wrong_password_look_the_same(guest, make_user):
    make_user("known@example.com")
    a = guest.post("/api/auth/login", json={"email": "known@example.com", "password": "nope-nope"})
    b = guest.post("/api/auth/login", json={"email": "ghost@example.com", "password": "nope-nope"})
    assert (a.status_code, a.json()) == (b.status_code, b.json())


def test_session_cookie_is_httponly(guest):
    r = guest.post("/api/auth/login", json=ADMIN)
    cookie = r.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=lax" in cookie


def test_session_token_not_stored_in_plain_text(make_user, test_engine):
    token = make_user().cookies.get(COOKIE_NAME)
    with test_engine.connect() as conn:
        stored = [r[0] for r in conn.execute(select(db.sessions.c.token_hash))]
    assert token not in stored


def test_forged_cookie_is_a_guest(guest):
    guest.cookies.set(COOKIE_NAME, "forged-token")
    assert guest.get("/api/auth/me").json() is None
    assert guest.get("/api/orders").status_code == 401


# ── Hardening ─────────────────────────────────────────────────────────────────

def test_login_is_rate_limited(guest):
    bad = {"email": ADMIN["email"], "password": "wrong-password"}
    codes = [guest.post("/api/auth/login", json=bad).status_code for _ in range(6)]
    assert codes == [401] * 5 + [429]
    # Even the right password is refused while locked out.
    assert guest.post("/api/auth/login", json=ADMIN).status_code == 429


def test_cross_site_write_is_blocked(client):
    r = client.post("/api/products", json=NEW_PRODUCT, headers={"Origin": "https://evil.example"})
    assert r.status_code == 403


def test_same_site_write_is_allowed(client):
    r = client.post("/api/products", json=NEW_PRODUCT, headers={"Origin": "http://localhost:5173"})
    assert r.status_code == 201


def test_security_headers(guest):
    h = guest.get("/api/products").headers
    assert h["x-content-type-options"] == "nosniff"
    assert h["x-frame-options"] == "DENY"
    assert h["cache-control"] == "no-store"


def test_search_wildcards_are_literal(guest):
    assert guest.get("/api/products", params={"search": "%"}).json() == []


def test_order_quantity_is_capped(guest):
    body = {**ORDER, "items": [{"product_id": 1, "quantity": 101}]}
    assert guest.post("/api/orders", json=body).status_code == 422


def test_order_codes_are_random(guest):
    codes = {guest.post("/api/orders", json=ORDER).json()["order_code"] for _ in range(3)}
    assert len(codes) == 3
