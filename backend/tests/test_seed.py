"""`npm run seed` resets data."""
import seed


def test_seed_resets_products_and_clears_orders(client, place_order, test_engine):
    place_order([{"product_id": 1, "quantity": 1}])
    client.post("/api/products", json={"name": "Extra", "category": "Phone", "grade": "A",
                                       "battery": 80, "price": 1, "stock": 1})
    n = seed.run_seed(test_engine)
    assert n == 10
    products = client.get("/api/products").json()
    assert len(products) == 10
    assert client.get("/api/orders").json() == []
    assert sum(1 for p in products if p["stock"] == 0) >= 1
