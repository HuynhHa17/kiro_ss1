from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from typing import Optional
import math

from .database import engine, products, orders, order_items, create_tables
from .models import (
    ProductCreate, ProductUpdate, OrderCreate, OrderStatusUpdate
)
from sqlalchemy import select, func, and_, or_
import datetime, random, string

app = FastAPI(title="Take Ownership API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SEED_IMAGES = Path(__file__).parent.parent.parent / "seed" / "images"
if SEED_IMAGES.exists():
    app.mount("/images", StaticFiles(directory=str(SEED_IMAGES)), name="images")


@app.on_event("startup")
def startup():
    create_tables()
    with engine.connect() as conn:
        count = conn.execute(select(func.count()).select_from(products)).scalar()
        if count == 0:
            _seed_products(conn)
            conn.commit()


def _seed_products(conn):
    import json
    seed_path = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"
    if seed_path.exists():
        data = json.loads(seed_path.read_text(encoding="utf-8"))
        conn.execute(products.insert(), data)


# ── Products ──────────────────────────────────────────────────────────────────

@app.get("/api/products")
def list_products(
    search: Optional[str] = None,
    category: Optional[str] = None,
    grade: Optional[str] = None,
    sort: Optional[str] = None,
):
    with engine.connect() as conn:
        q = select(products)
        filters = []
        if search:
            filters.append(products.c.name.ilike(f"%{search}%"))
        if category:
            filters.append(products.c.category == category)
        if grade:
            filters.append(products.c.grade == grade)
        if filters:
            q = q.where(and_(*filters))
        if sort == "price_asc":
            q = q.order_by(products.c.price.asc())
        elif sort == "price_desc":
            q = q.order_by(products.c.price.desc())
        elif sort == "battery_desc":
            q = q.order_by(products.c.battery.desc())
        elif sort == "battery_asc":
            q = q.order_by(products.c.battery.asc())
        rows = conn.execute(q).mappings().all()
        return [dict(r) for r in rows]


@app.get("/api/products/{product_id}")
def get_product(product_id: int):
    with engine.connect() as conn:
        row = conn.execute(
            select(products).where(products.c.id == product_id)
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Product not found")
        return dict(row)


@app.post("/api/products", status_code=201)
def create_product(data: ProductCreate):
    with engine.connect() as conn:
        result = conn.execute(products.insert().values(**data.model_dump()))
        conn.commit()
        new_id = result.inserted_primary_key[0]
        row = conn.execute(select(products).where(products.c.id == new_id)).mappings().first()
        return dict(row)


@app.put("/api/products/{product_id}")
def update_product(product_id: int, data: ProductUpdate):
    with engine.connect() as conn:
        values = {k: v for k, v in data.model_dump().items() if v is not None}
        conn.execute(products.update().where(products.c.id == product_id).values(**values))
        conn.commit()
        row = conn.execute(select(products).where(products.c.id == product_id)).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Product not found")
        return dict(row)


@app.delete("/api/products/{product_id}", status_code=204)
def delete_product(product_id: int):
    with engine.connect() as conn:
        conn.execute(products.delete().where(products.c.id == product_id))
        conn.commit()


# ── Orders ────────────────────────────────────────────────────────────────────

SHIPPING_FEE = 30000.0


def _gen_order_code():
    return "TO-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=8))


@app.post("/api/orders", status_code=201)
def create_order(data: OrderCreate):
    with engine.connect() as conn:
        subtotal = 0.0
        line_values = []
        for item in data.items:
            row = conn.execute(
                select(products).where(products.c.id == item.product_id)
            ).mappings().first()
            if not row:
                raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
            if row["stock"] < item.quantity:
                raise HTTPException(status_code=400, detail=f"Not enough stock for {row['name']}")
            unit_price = row["price"]
            subtotal += unit_price * item.quantity
            line_values.append({
                "product_id": item.product_id,
                "product_name": row["name"],
                "unit_price": unit_price,
                "quantity": item.quantity,
            })

        total = subtotal + SHIPPING_FEE
        order_code = _gen_order_code()

        result = conn.execute(orders.insert().values(
            order_code=order_code,
            customer_name=data.customer_name,
            customer_phone=data.customer_phone,
            customer_email=data.customer_email,
            customer_address=data.customer_address,
            shipping_fee=SHIPPING_FEE,
            total=total,
            status="New",
            created_at=datetime.datetime.utcnow(),
        ))
        conn.commit()
        order_id = result.inserted_primary_key[0]

        for lv in line_values:
            lv["order_id"] = order_id
        conn.execute(order_items.insert(), line_values)

        # reduce stock
        for item in data.items:
            conn.execute(
                products.update()
                .where(products.c.id == item.product_id)
                .values(stock=products.c.stock - item.quantity)
            )
        conn.commit()

        return {"order_code": order_code, "total": total, "order_id": order_id}


@app.get("/api/orders")
def list_orders():
    with engine.connect() as conn:
        rows = conn.execute(
            select(orders).order_by(orders.c.created_at.desc())
        ).mappings().all()
        result = []
        for o in rows:
            o_dict = dict(o)
            items_rows = conn.execute(
                select(order_items).where(order_items.c.order_id == o["id"])
            ).mappings().all()
            o_dict["items"] = [dict(i) for i in items_rows]
            result.append(o_dict)
        return result


@app.get("/api/orders/{order_id}")
def get_order(order_id: int):
    with engine.connect() as conn:
        o = conn.execute(
            select(orders).where(orders.c.id == order_id)
        ).mappings().first()
        if not o:
            raise HTTPException(status_code=404, detail="Order not found")
        o_dict = dict(o)
        items_rows = conn.execute(
            select(order_items).where(order_items.c.order_id == order_id)
        ).mappings().all()
        o_dict["items"] = [dict(i) for i in items_rows]
        return o_dict


@app.patch("/api/orders/{order_id}/status")
def update_order_status(order_id: int, data: OrderStatusUpdate):
    with engine.connect() as conn:
        o = conn.execute(
            select(orders).where(orders.c.id == order_id)
        ).mappings().first()
        if not o:
            raise HTTPException(status_code=404, detail="Order not found")

        old_status = o["status"]
        new_status = data.status

        conn.execute(
            orders.update().where(orders.c.id == order_id).values(status=new_status)
        )

        # restore stock if cancelled
        if new_status == "Cancelled" and old_status != "Cancelled":
            items_rows = conn.execute(
                select(order_items).where(order_items.c.order_id == order_id)
            ).mappings().all()
            for item in items_rows:
                conn.execute(
                    products.update()
                    .where(products.c.id == item["product_id"])
                    .values(stock=products.c.stock + item["quantity"])
                )

        conn.commit()
        return {"status": new_status}


# ── Admin overview ─────────────────────────────────────────────────────────────

@app.get("/api/admin/overview")
def admin_overview():
    with engine.connect() as conn:
        revenue_rows = conn.execute(
            select(func.sum(orders.c.total)).where(orders.c.status != "Cancelled")
        ).scalar()
        revenue = revenue_rows or 0.0

        order_count = conn.execute(
            select(func.count()).select_from(orders)
        ).scalar() or 0

        low_stock_rows = conn.execute(
            select(products).where(products.c.stock <= 3).order_by(products.c.stock.asc())
        ).mappings().all()

        return {
            "revenue": revenue,
            "order_count": order_count,
            "low_stock_products": [dict(r) for r in low_stock_rows],
        }
