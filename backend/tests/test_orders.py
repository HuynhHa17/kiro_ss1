"""Shipping, stock and order status rules."""
import pytest

SHIPPING = 30_000


def stock(client, pid):
    return client.get(f"/api/products/{pid}").json()["stock"]


# ── Shipping ──────────────────────────────────────────────────────────────────

def test_shipping_is_flat_fee(place_order):
    r = place_order([{"product_id": 1, "quantity": 1}])
    assert r.status_code == 201
    body = r.json()
    assert body["shipping_fee"] == SHIPPING
    assert body["subtotal"] == 10_000_000
    assert body["total"] == 10_000_000 + SHIPPING


def test_shipping_charged_once_per_order(place_order):
    r = place_order([{"product_id": 1, "quantity": 2}, {"product_id": 2, "quantity": 1}])
    assert r.json()["total"] == 2 * 10_000_000 + 15_000_000 + SHIPPING


# ── Stock ─────────────────────────────────────────────────────────────────────

def test_order_reduces_stock(client, place_order):
    r = place_order([{"product_id": 1, "quantity": 2}])
    assert r.json()["order_code"].startswith("TO-")
    assert stock(client, 1) == 3


def test_insufficient_stock_rejected_and_nothing_saved(client, place_order):
    r = place_order([{"product_id": 1, "quantity": 1}, {"product_id": 2, "quantity": 3}])
    assert r.status_code == 400
    assert stock(client, 1) == 5  # first line was not deducted
    assert client.get("/api/orders").json() == []


def test_duplicate_lines_are_merged_for_stock_check(client, place_order):
    r = place_order([{"product_id": 2, "quantity": 2}, {"product_id": 2, "quantity": 1}])
    assert r.status_code == 400
    assert stock(client, 2) == 2


def test_can_buy_exact_remaining_stock(client, place_order):
    assert place_order([{"product_id": 2, "quantity": 2}]).status_code == 201
    assert stock(client, 2) == 0
    assert place_order([{"product_id": 2, "quantity": 1}]).status_code == 400


def test_cancel_restores_stock_once(client, place_order):
    oid = place_order([{"product_id": 1, "quantity": 2}]).json()["order_id"]
    assert client.patch(f"/api/orders/{oid}/status", json={"status": "Cancelled"}).status_code == 200
    assert stock(client, 1) == 5
    # Cancelling again is a no-op, not a double restore.
    client.patch(f"/api/orders/{oid}/status", json={"status": "Cancelled"})
    assert stock(client, 1) == 5


def test_completed_does_not_restore_stock(client, place_order):
    oid = place_order([{"product_id": 1, "quantity": 2}]).json()["order_id"]
    client.patch(f"/api/orders/{oid}/status", json={"status": "Shipping"})
    client.patch(f"/api/orders/{oid}/status", json={"status": "Completed"})
    assert stock(client, 1) == 3


# ── Validation ────────────────────────────────────────────────────────────────

@pytest.mark.parametrize("field", ["customer_name", "customer_phone", "customer_email", "customer_address"])
def test_checkout_fields_required(place_order, field):
    assert place_order([{"product_id": 1, "quantity": 1}], **{field: "  "}).status_code == 422


def test_invalid_email_rejected(place_order):
    assert place_order([{"product_id": 1, "quantity": 1}], customer_email="nope").status_code == 422


def test_empty_cart_and_zero_qty_rejected(place_order):
    assert place_order([]).status_code == 422
    assert place_order([{"product_id": 1, "quantity": 0}]).status_code == 422


def test_unknown_product_404(place_order):
    assert place_order([{"product_id": 999, "quantity": 1}]).status_code == 404


# ── Status transitions ────────────────────────────────────────────────────────

def test_order_detail_and_status_flow(client, place_order):
    oid = place_order([{"product_id": 1, "quantity": 1}]).json()["order_id"]
    detail = client.get(f"/api/orders/{oid}").json()
    assert detail["status"] == "New"
    assert detail["items"][0]["product_name"] == "iPhone Test"
    assert detail["customer_email"] == "a@example.com"

    code = detail["order_code"]
    assert client.get(f"/api/orders/code/{code}").json()["id"] == oid
    assert client.get("/api/orders/code/TO-NOPE").status_code == 404

    assert client.patch(f"/api/orders/{oid}/status", json={"status": "Shipping"}).json()["status"] == "Shipping"
    assert client.patch(f"/api/orders/{oid}/status", json={"status": "Completed"}).json()["status"] == "Completed"


@pytest.mark.parametrize("path", [
    ["Completed"],               # New -> Completed skips Shipping
    ["Cancelled", "New"],        # Cancelled is final
    ["Shipping", "New"],         # no going back
])
def test_invalid_transitions_rejected(client, place_order, path):
    oid = place_order([{"product_id": 1, "quantity": 1}]).json()["order_id"]
    codes = [client.patch(f"/api/orders/{oid}/status", json={"status": s}).status_code for s in path]
    assert codes[-1] == 400


def test_unknown_status_rejected(client, place_order):
    oid = place_order([{"product_id": 1, "quantity": 1}]).json()["order_id"]
    assert client.patch(f"/api/orders/{oid}/status", json={"status": "Lost"}).status_code == 422
