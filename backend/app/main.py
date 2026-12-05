import datetime
import json
import random
import string
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import and_, func, select

from . import database as db
from .database import order_items, orders, products
from .models import OrderCreate, OrderStatusUpdate, ProductCreate, ProductUpdate

ROOT = Path(__file__).resolve().parent.parent.parent
SEED_PATH = ROOT / "seed" / "seed-products.json"
SEED_IMAGES = ROOT / "seed" / "images"
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"}

SHIPPING_FEE = 30000.0
LOW_STOCK_THRESHOLD = 3

# Allowed order status transitions. Completed / Cancelled are final.
TRANSITIONS: dict[str, set[str]] = {
    "New": {"Shipping", "Cancelled"},
    "Shipping": {"Completed", "Cancelled"},
    "Completed": set(),
    "Cancelled": set(),
}


def engine():
    # Resolved at call time so tests can swap the engine.
    return db.engine


def load_seed_data() -> list[dict]:
    return json.loads(SEED_PATH.read_text(encoding="utf-8"))


@asynccontextmanager
async def lifespan(_app: FastAPI):
    db.metadata.create_all(engine())
    with engine().begin() as conn:
        count = conn.execute(select(func.count()).select_from(products)).scalar()
        if count == 0 and SEED_PATH.exists():
            conn.execute(products.insert(), load_seed_data())
    yield


app = FastAPI(title="Take Ownership API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

SEED_IMAGES.mkdir(parents=True, exist_ok=True)
app.mount("/images", StaticFiles(directory=str(SEED_IMAGES)), name="images")


def calc_totals(subtotal: float) -> dict:
    return {"subtotal": subtotal, "shipping_fee": SHIPPING_FEE, "total": subtotal + SHIPPING_FEE}


def _get_product(conn, product_id: int) -> dict:
    row = conn.execute(select(products).where(products.c.id == product_id)).mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="Product not found")
    return dict(row)


def _order_with_items(conn, order_row) -> dict:
    o = dict(order_row)
    items = conn.execute(
        select(order_items).where(order_items.c.order_id == o["id"]).order_by(order_items.c.id)
    ).mappings().all()
    o["items"] = [dict(i) for i in items]
    o["subtotal"] = sum(i["unit_price"] * i["quantity"] for i in o["items"])
    return o


# ── Products ──────────────────────────────────────────────────────────────────

@app.get("/api/products")
def list_products(
    search: Optional[str] = None,
    category: Optional[str] = None,
    grade: Optional[str] = None,
    sort: Optional[str] = None,
):
    q = select(products)
    filters = []
    if search and search.strip():
        filters.append(products.c.name.ilike(f"%{search.strip()}%"))
    if category:
        filters.append(products.c.category == category)
    if grade:
        filters.append(products.c.grade == grade)
    if filters:
        q = q.where(and_(*filters))
    order = {
        "price_asc": products.c.price.asc(),
        "price_desc": products.c.price.desc(),
        "battery_desc": products.c.battery.desc(),
        "battery_asc": products.c.battery.asc(),
    }.get(sort or "", products.c.id.asc())
    q = q.order_by(order)
    with engine().connect() as conn:
        return [dict(r) for r in conn.execute(q).mappings().all()]


@app.get("/api/products/{product_id}")
def get_product(product_id: int):
    with engine().connect() as conn:
        return _get_product(conn, product_id)


@app.post("/api/products", status_code=201)
def create_product(data: ProductCreate):
    with engine().begin() as conn:
        result = conn.execute(products.insert().values(**data.model_dump()))
        return _get_product(conn, result.inserted_primary_key[0])


@app.put("/api/products/{product_id}")
def update_product(product_id: int, data: ProductUpdate):
    values = data.model_dump(exclude_unset=True)
    with engine().begin() as conn:
        _get_product(conn, product_id)
        if values:
            conn.execute(products.update().where(products.c.id == product_id).values(**values))
        return _get_product(conn, product_id)


@app.get("/api/images")
def list_images():
    if not SEED_IMAGES.exists():
        return []
    return sorted(p.name for p in SEED_IMAGES.iterdir() if p.suffix.lower() in IMAGE_EXTS)


# ── Orders ────────────────────────────────────────────────────────────────────

def _gen_order_code() -> str:
    return "TO-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=8))


@app.post("/api/orders", status_code=201)
def create_order(data: OrderCreate):
    # Merge duplicate lines so the stock check sees the real quantity.
    wanted: dict[int, int] = {}
    for item in data.items:
        wanted[item.product_id] = wanted.get(item.product_id, 0) + item.quantity

    # One transaction: either the whole order (and stock change) is saved, or nothing.
    with engine().begin() as conn:
        subtotal = 0.0
        lines = []
        for product_id, qty in wanted.items():
            p = _get_product(conn, product_id)
            if p["stock"] < qty:
                raise HTTPException(
                    status_code=400,
                    detail=f"Not enough stock for {p['name']} (only {p['stock']} left)",
                )
            subtotal += p["price"] * qty
            lines.append({"product_id": product_id, "product_name": p["name"],
                          "unit_price": p["price"], "quantity": qty})

        totals = calc_totals(subtotal)
        order_code = _gen_order_code()
        result = conn.execute(orders.insert().values(
            order_code=order_code,
            customer_name=data.customer_name,
            customer_phone=data.customer_phone,
            customer_email=data.customer_email,
            customer_address=data.customer_address,
            shipping_fee=totals["shipping_fee"],
            total=totals["total"],
            status="New",
            created_at=datetime.datetime.now(datetime.timezone.utc),
        ))
        order_id = result.inserted_primary_key[0]
        conn.execute(order_items.insert(), [{**line, "order_id": order_id} for line in lines])

        for line in lines:
            conn.execute(
                products.update()
                .where(products.c.id == line["product_id"])
                .values(stock=products.c.stock - line["quantity"])
            )

    return {"order_id": order_id, "order_code": order_code, **totals}


@app.get("/api/orders")
def list_orders():
    with engine().connect() as conn:
        rows = conn.execute(select(orders).order_by(orders.c.id.desc())).mappings().all()
        return [_order_with_items(conn, o) for o in rows]


@app.get("/api/orders/code/{order_code}")
def get_order_by_code(order_code: str):
    with engine().connect() as conn:
        o = conn.execute(select(orders).where(orders.c.order_code == order_code)).mappings().first()
        if not o:
            raise HTTPException(status_code=404, detail="Order not found")
        return _order_with_items(conn, o)


@app.get("/api/orders/{order_id}")
def get_order(order_id: int):
    with engine().connect() as conn:
        o = conn.execute(select(orders).where(orders.c.id == order_id)).mappings().first()
        if not o:
            raise HTTPException(status_code=404, detail="Order not found")
        return _order_with_items(conn, o)


@app.patch("/api/orders/{order_id}/status")
def update_order_status(order_id: int, data: OrderStatusUpdate):
    with engine().begin() as conn:
        o = conn.execute(select(orders).where(orders.c.id == order_id)).mappings().first()
        if not o:
            raise HTTPException(status_code=404, detail="Order not found")
        old, new = o["status"], data.status
        if new == old:
            return _order_with_items(conn, o)
        if new not in TRANSITIONS.get(old, set()):
            raise HTTPException(status_code=400, detail=f"Cannot change status from {old} to {new}")

        conn.execute(orders.update().where(orders.c.id == order_id).values(status=new))

        if new == "Cancelled":
            items = conn.execute(
                select(order_items).where(order_items.c.order_id == order_id)
            ).mappings().all()
            for item in items:
                conn.execute(
                    products.update()
                    .where(products.c.id == item["product_id"])
                    .values(stock=products.c.stock + item["quantity"])
                )

        o = conn.execute(select(orders).where(orders.c.id == order_id)).mappings().first()
        return _order_with_items(conn, o)


# ── Admin overview ────────────────────────────────────────────────────────────

@app.get("/api/admin/overview")
def admin_overview():
    with engine().connect() as conn:
        revenue = conn.execute(
            select(func.coalesce(func.sum(orders.c.total), 0)).where(orders.c.status != "Cancelled")
        ).scalar()
        order_count = conn.execute(select(func.count()).select_from(orders)).scalar()
        by_status = {
            s: c for s, c in conn.execute(
                select(orders.c.status, func.count()).group_by(orders.c.status)
            ).all()
        }
        low_stock = conn.execute(
            select(products)
            .where(products.c.stock <= LOW_STOCK_THRESHOLD)
            .order_by(products.c.stock.asc(), products.c.name.asc())
        ).mappings().all()
        return {
            "revenue": float(revenue or 0),
            "order_count": order_count or 0,
            "orders_by_status": by_status,
            "low_stock_products": [dict(r) for r in low_stock],
        }
