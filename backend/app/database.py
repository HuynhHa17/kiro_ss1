import os
from pathlib import Path
from sqlalchemy import create_engine, MetaData, Table, Column, Integer, String, Float, Text, DateTime, func
from sqlalchemy.pool import StaticPool

DB_PATH = Path(__file__).parent.parent / "data" / "shop.db"
DB_PATH.parent.mkdir(exist_ok=True)

engine = create_engine(
    f"sqlite:///{DB_PATH}",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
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

orders = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_code", String(20), nullable=False, unique=True),
    Column("customer_name", String(255), nullable=False),
    Column("customer_phone", String(20), nullable=False),
    Column("customer_email", String(255), nullable=False),
    Column("customer_address", Text, nullable=False),
    Column("shipping_fee", Float, nullable=False, default=30000),
    Column("total", Float, nullable=False),
    Column("status", String(20), nullable=False, default="New"),
    Column("created_at", DateTime, server_default=func.now()),
)

order_items = Table(
    "order_items",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, nullable=False),
    Column("product_id", Integer, nullable=False),
    Column("product_name", String(255), nullable=False),
    Column("unit_price", Float, nullable=False),
    Column("quantity", Integer, nullable=False),
)


def create_tables():
    metadata.create_all(engine)
