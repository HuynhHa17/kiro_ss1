"""Reset database to seed data."""
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))

from app.database import engine, products, orders, order_items, metadata, create_tables

SEED_PATH = Path(__file__).parent.parent / "seed" / "seed-products.json"


def run_seed():
    create_tables()
    with engine.connect() as conn:
        conn.execute(order_items.delete())
        conn.execute(orders.delete())
        conn.execute(products.delete())
        conn.commit()

        data = json.loads(SEED_PATH.read_text(encoding="utf-8"))
        conn.execute(products.insert(), data)
        conn.commit()

    print(f"Seeded {len(data)} products. Orders cleared.")


if __name__ == "__main__":
    run_seed()
