import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool

sys.path.insert(0, str(Path(__file__).parent.parent))

from app import database as db  # noqa: E402
from app.main import app  # noqa: E402

PRODUCTS = [
    {"id": 1, "name": "iPhone Test", "category": "Phone", "grade": "A",
     "battery": 90, "price": 10_000_000, "stock": 5, "description": "Test", "photo": None},
    {"id": 2, "name": "MacBook Test", "category": "Laptop", "grade": "B",
     "battery": 70, "price": 15_000_000, "stock": 2, "description": "Test", "photo": None},
]


@pytest.fixture(autouse=True)
def test_engine(monkeypatch):
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    monkeypatch.setattr(db, "engine", engine)
    db.metadata.create_all(engine)
    with engine.begin() as conn:
        conn.execute(db.products.insert(), PRODUCTS)
    yield engine
    engine.dispose()


@pytest.fixture
def client():
    return TestClient(app)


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
