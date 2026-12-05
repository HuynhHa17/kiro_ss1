from pydantic import BaseModel, EmailStr
from typing import Optional, List


class ProductCreate(BaseModel):
    name: str
    category: str
    grade: str
    battery: int
    price: float
    stock: int
    description: Optional[str] = None
    photo: Optional[str] = None


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    grade: Optional[str] = None
    battery: Optional[int] = None
    price: Optional[float] = None
    stock: Optional[int] = None
    description: Optional[str] = None
    photo: Optional[str] = None


class OrderItem(BaseModel):
    product_id: int
    quantity: int


class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    items: List[OrderItem]


class OrderStatusUpdate(BaseModel):
    status: str
