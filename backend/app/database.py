import os
from pathlib import Path
from sqlalchemy import create_engine, MetaData, Table, Column, Integer, String, Float, Text, DateTime, ForeignKey

# Override with SHOP_DB_PATH (e.g. for e2e runs) to keep the dev database untouched.
DB_PATH = Path(os.environ.get("SHOP_DB_PATH") or Path(__file__).parent.parent / "data" / "shop.db")
DB_PATH.parent.mkdir(parents=True, exist_ok=True)

engine = create_engine(
    f"sqlite:///{DB_PATH}",
    connect_args={"check_same_thread": False},
)

metadata = MetaData()

products = Table(
    "products",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("name", String(255), nullable=False),
    Column("category", String(50), nullable=False),
    Column("grade", String(10), nullable=False),
    Column("battery", Integer, nullable=False),
    Column("price", Float, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=True),
    Column("photo", String(255), nullable=True),
)

users = Table(
    "users",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("email", String(255), nullable=False, unique=True),
    Column("name", String(255), nullable=False),
    Column("password_hash", String(255), nullable=False),
    Column("role", String(10), nullable=False, default="user"),  # "user" | "admin"
    Column("created_at", DateTime(timezone=True), nullable=False),
)

# Server-side sessions. Only a SHA-256 of the token is stored, so a leaked
# database cannot be replayed as cookies.
sessions = Table(
    "sessions",
    metadata,
    Column("token_hash", String(64), primary_key=True),
    Column("user_id", Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
    Column("expires_at", DateTime(timezone=True), nullable=False),
)

orders = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_code", String(20), nullable=False, unique=True),
    # Null for guest checkouts.
    Column("user_id", Integer, ForeignKey("users.id"), nullable=True),
    Column("customer_name", String(255), nullable=False),
    Column("customer_phone", String(20), nullable=False),
    Column("customer_email", String(255), nullable=False),
    Column("customer_address", Text, nullable=False),
    Column("shipping_fee", Float, nullable=False, default=30000),
    Column("total", Float, nullable=False),
    Column("status", String(20), nullable=False, default="New"),
    Column("created_at", DateTime(timezone=True), nullable=False),
)

order_items = Table(
    "order_items",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, ForeignKey("orders.id"), nullable=False),
    Column("product_id", Integer, nullable=False),
    Column("product_name", String(255), nullable=False),
    Column("unit_price", Float, nullable=False),
    Column("quantity", Integer, nullable=False),
)


def migrate(eng) -> None:
    """Create missing tables and add columns introduced after a database was first made."""
    metadata.create_all(eng)
    with eng.begin() as conn:
        cols = {r[1] for r in conn.exec_driver_sql("PRAGMA table_info(orders)")}
        if "user_id" not in cols:
            conn.exec_driver_sql("ALTER TABLE orders ADD COLUMN user_id INTEGER REFERENCES users(id)")
