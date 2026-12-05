"""Backend API tests."""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

# Use in-memory DB for tests
import app.database as db_module

TEST_ENGINE = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
db_module.engine = TEST_ENGINE
db_module.DB_PATH = Path(":memory:")

from app.main import app
from app.database import create_tables, products, orders, order_items

@pytest.fixture(autouse=True)
def reset_db():
    create_tables()
    with TEST_ENGINE.connect() as conn:
        conn.execute(order_items.delete())
        conn.execute(orders.delete())
        conn.execute(products.delete())
        conn.execute(products.insert(), [
            {"id": 1, "name": "iPhone Test", "category": "Phone", "grade": "A",
             "battery": 90, "price": 10000000, "stock": 5, "description": "Test", "photo": None},
            {"id": 2, "name": "MacBook Test", "category": "Laptop", "grade": "B",
             "battery": 70, "price": 15000000, "stock": 2, "description": "Test", "photo": None},
        ])
        conn.commit()
    yield


client = TestClient(app)


def test_list_products():
    r = client.get("/api/products")
    assert r.status_code == 200
    assert len(r.json()) == 2


def test_search_products():
    r = client.get("/api/products?search=iphone")
    assert r.status_code == 200
    assert len(r.json()) == 1
    assert r.json()[0]["name"] == "iPhone Test"


def test_filter_category():
    r = client.get("/api/products?category=Laptop")
    assert r.status_code == 200
    assert all(p["category"] == "Laptop" for p in r.json())


def test_get_product():
    r = client.get("/api/products/1")
    assert r.status_code == 200
    assert r.json()["id"] == 1


def test_create_product():
    r = client.post("/api/products", json={
        "name": "New Phone", "category": "Phone", "grade": "A",
        "battery": 85, "price": 5000000, "stock": 3
    })
    assert r.status_code == 201
    assert r.json()["name"] == "New Phone"


def test_update_product():
    r = client.put("/api/products/1", json={"price": 9000000})
    assert r.status_code == 200
    assert r.json()["price"] == 9000000


def test_delete_product():
    r = client.delete("/api/products/1")
    assert r.status_code == 204
    r2 = client.get("/api/products/1")
    assert r2.status_code == 404


def test_create_order_reduces_stock():
    r = client.post("/api/orders", json={
        "customer_name": "Nguyen Van A",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Duong ABC, HCM",
        "items": [{"product_id": 1, "quantity": 2}]
    })
    assert r.status_code == 201
    order_code = r.json()["order_code"]
    assert order_code.startswith("TO-")

    # stock reduced
    p = client.get("/api/products/1").json()
    assert p["stock"] == 3


def test_order_shipping_fee():
    r = client.post("/api/orders", json={
        "customer_name": "Test",
        "customer_phone": "0900000000",
        "customer_email": "a@b.com",
        "customer_address": "456 XYZ",
        "items": [{"product_id": 1, "quantity": 1}]
    })
    assert r.status_code == 201
    # total = price + shipping
    assert r.json()["total"] == 10000000 + 30000


def test_cancel_order_restores_stock():
    # place order
    r = client.post("/api/orders", json={
        "customer_name": "Test",
        "customer_phone": "0900000000",
        "customer_email": "a@b.com",
        "customer_address": "456 XYZ",
        "items": [{"product_id": 1, "quantity": 2}]
    })
    order_id = r.json()["order_id"]

    # cancel
    client.patch(f"/api/orders/{order_id}/status", json={"status": "Cancelled"})

    # stock restored
    p = client.get("/api/products/1").json()
    assert p["stock"] == 5


def test_insufficient_stock():
    r = client.post("/api/orders", json={
        "customer_name": "Test",
        "customer_phone": "0900000000",
        "customer_email": "a@b.com",
        "customer_address": "456 XYZ",
        "items": [{"product_id": 1, "quantity": 99}]
    })
    assert r.status_code == 400
