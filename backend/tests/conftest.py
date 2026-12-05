import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool

sys.path.insert(0, str(Path(__file__).parent.parent))

from app import database as db  # noqa: E402
from app.auth import ensure_admin, login_limiter  # noqa: E402
from app.main import app  # noqa: E402

ADMIN = {"email": "admin@test.vn", "password": "admin-pass-123"}

PRODUCTS = [
    {"id": 1, "name": "iPhone Test", "category": "Phone", "grade": "A",
     "battery": 90, "price": 10_000_000, "stock": 5, "description": "Test", "photo": None},
    {"id": 2, "name": "MacBook Test", "category": "Laptop", "grade": "B",
     "battery": 70, "price": 15_000_000, "stock": 2, "description": "Test", "photo": None},
]


@pytest.fixture(autouse=True)
def test_engine(monkeypatch):
    monkeypatch.setenv("ADMIN_EMAIL", ADMIN["email"])
    monkeypatch.setenv("ADMIN_PASSWORD", ADMIN["password"])
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    monkeypatch.setattr(db, "engine", engine)
    db.migrate(engine)
    with engine.begin() as conn:
        conn.execute(db.products.insert(), PRODUCTS)
        ensure_admin(conn)
    login_limiter.reset()
    yield engine
    engine.dispose()


@pytest.fixture
def guest():
    """A browser with no account."""
    return TestClient(app)


@pytest.fixture
def client():
    """Signed in as admin: the store and admin endpoints the older tests exercise."""
    c = TestClient(app)
    assert c.post("/api/auth/login", json=ADMIN).status_code == 200
    return c


@pytest.fixture
def make_user():
    """Register a customer account and return a client signed in as it."""
    def _make(email="user@example.com", password="user-pass-123", name="Khach Hang"):
        c = TestClient(app)
        r = c.post("/api/auth/register", json={"name": name, "email": email, "password": password})
        assert r.status_code == 201, r.text
        return c
    return _make


@pytest.fixture
def place_order(client):
    def _place(items, **overrides):
        body = {
            "customer_name": "Nguyen Van A",
            "customer_phone": "0901234567",
            "customer_email": "a@example.com",
            "customer_address": "123 Le Loi, HCM",
            "items": items,
            **overrides,
        }
        return client.post("/api/orders", json=body)
    return _place
