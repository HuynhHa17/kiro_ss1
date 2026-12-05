from typing import List, Literal, Optional

from pydantic import BaseModel, Field, field_validator

Category = Literal["Laptop", "Phone", "Tablet", "Accessory"]
Grade = Literal["A", "B", "C", "Parts"]
Status = Literal["New", "Shipping", "Completed", "Cancelled"]


def _blank_to_none(v):
    if isinstance(v, str) and not v.strip():
        return None
    return v


class ProductCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    category: Category
    grade: Grade
    battery: int = Field(ge=0, le=100)
    price: float = Field(ge=0)
    stock: int = Field(ge=0)
    description: Optional[str] = None
    photo: Optional[str] = None

    _photo = field_validator("photo", mode="before")(_blank_to_none)


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    category: Optional[Category] = None
    grade: Optional[Grade] = None
    battery: Optional[int] = Field(default=None, ge=0, le=100)
    price: Optional[float] = Field(default=None, ge=0)
    stock: Optional[int] = Field(default=None, ge=0)
    description: Optional[str] = None
    photo: Optional[str] = None

    _photo = field_validator("photo", mode="before")(_blank_to_none)


EMAIL_PATTERN = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"


class OrderItem(BaseModel):
    product_id: int
    quantity: int = Field(gt=0, le=100)


class OrderCreate(BaseModel):
    customer_name: str = Field(min_length=1, max_length=255)
    customer_phone: str = Field(min_length=1, max_length=20)
    customer_email: str = Field(min_length=3, max_length=255, pattern=EMAIL_PATTERN)
    customer_address: str = Field(min_length=1, max_length=1000)
    items: List[OrderItem] = Field(min_length=1, max_length=50)

    @field_validator("customer_name", "customer_phone", "customer_email", "customer_address", mode="before")
    @classmethod
    def _strip(cls, v):
        return v.strip() if isinstance(v, str) else v


class OrderStatusUpdate(BaseModel):
    status: Status


class RegisterIn(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    email: str = Field(min_length=3, max_length=255, pattern=EMAIL_PATTERN)
    # The upper cap stops very large inputs from being hashed.
    password: str = Field(min_length=8, max_length=128)

    @field_validator("name", mode="before")
    @classmethod
    def _strip_name(cls, v):
        return v.strip() if isinstance(v, str) else v

    @field_validator("email", mode="before")
    @classmethod
    def _norm_email(cls, v):
        return v.strip().lower() if isinstance(v, str) else v


class LoginIn(BaseModel):
    email: str = Field(min_length=1, max_length=255)
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email", mode="before")
    @classmethod
    def _norm_email(cls, v):
        return v.strip().lower() if isinstance(v, str) else v
