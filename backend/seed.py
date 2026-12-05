"""Reset the database to the seed data: clears all orders and restores the 10 sample products."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from app import database as db  # noqa: E402
from app.main import load_seed_data  # noqa: E402


def run_seed(engine=None) -> int:
    engine = engine or db.engine
    db.metadata.drop_all(engine)
    db.metadata.create_all(engine)
    data = load_seed_data()
    with engine.begin() as conn:
        conn.execute(db.products.insert(), data)
    return len(data)


if __name__ == "__main__":
    n = run_seed()
    print(f"Seeded {n} products into {db.DB_PATH}. Orders cleared.")
