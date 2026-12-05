"""Products, search/filter, admin overview, images."""


def test_list_products(client):
    r = client.get("/api/products")
    assert r.status_code == 200
    assert [p["id"] for p in r.json()] == [1, 2]


def test_search_is_case_insensitive(client):
    r = client.get("/api/products", params={"search": "iphone"})
    assert [p["name"] for p in r.json()] == ["iPhone Test"]


def test_filter_category_and_grade(client):
    assert [p["id"] for p in client.get("/api/products", params={"category": "Laptop"}).json()] == [2]
    assert [p["id"] for p in client.get("/api/products", params={"grade": "A"}).json()] == [1]
    assert client.get("/api/products", params={"category": "Laptop", "grade": "A"}).json() == []


def test_get_product_404(client):
    assert client.get("/api/products/999").status_code == 404


def test_create_product_shows_in_store(client):
    r = client.post("/api/products", json={
        "name": "New Phone", "category": "Phone", "grade": "A",
        "battery": 85, "price": 5_000_000, "stock": 3, "photo": "",
    })
    assert r.status_code == 201
    assert r.json()["photo"] is None
    names = [p["name"] for p in client.get("/api/products").json()]
    assert "New Phone" in names


def test_create_product_rejects_invalid(client):
    r = client.post("/api/products", json={
        "name": "", "category": "Phone", "grade": "Z", "battery": 150, "price": -1, "stock": -1,
    })
    assert r.status_code == 422


def test_update_product(client):
    r = client.put("/api/products/1", json={"price": 9_000_000, "stock": 0})
    assert r.status_code == 200
    assert r.json()["price"] == 9_000_000
    assert r.json()["stock"] == 0
    assert r.json()["name"] == "iPhone Test"


def test_update_missing_product_404(client):
    assert client.put("/api/products/999", json={"price": 1}).status_code == 404


def test_overview_low_stock_and_revenue(client, place_order):
    place_order([{"product_id": 1, "quantity": 1}])
    data = client.get("/api/admin/overview").json()
    assert data["order_count"] == 1
    assert data["revenue"] == 10_000_000 + 30_000
    # MacBook has stock 2 (<= 3); iPhone now has 4.
    assert [p["id"] for p in data["low_stock_products"]] == [2]


def test_overview_excludes_cancelled_revenue(client, place_order):
    oid = place_order([{"product_id": 1, "quantity": 1}]).json()["order_id"]
    client.patch(f"/api/orders/{oid}/status", json={"status": "Cancelled"})
    assert client.get("/api/admin/overview").json()["revenue"] == 0


def test_list_images_returns_list(client):
    r = client.get("/api/images")
    assert r.status_code == 200
    assert isinstance(r.json(), list)
