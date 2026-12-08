from pydantic import BaseModel, Field


class SignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(min_length=5, max_length=160)
    password: str = Field(min_length=8, max_length=128)
    first_name: str = Field(default="", max_length=40)
    last_name: str = Field(default="", max_length=40)
    business_name: str = Field(default="", max_length=120)
    business_type: str = Field(default="", max_length=80)
    mobile: str = Field(default="", max_length=40)
    postcode: str = Field(default="", max_length=20)
    vat_number: str = Field(default="", max_length=40)


class LoginRequest(BaseModel):
    email: str
    password: str


class AdminLoginRequest(BaseModel):
    email: str
    password: str


class ProductWrite(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    description: str = Field(min_length=2, max_length=500)
    price: float = Field(gt=0, le=100000)
    category: str = Field(min_length=2, max_length=40)
    stock: int = Field(ge=0, le=100000)
    pack: str = ""
    unit: str = ""
    image: str = ""
    featured: bool = False
    active: bool = True


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=80)
    description: str | None = Field(default=None, min_length=2, max_length=500)
    price: float | None = Field(default=None, gt=0, le=100000)
    category: str | None = Field(default=None, min_length=2, max_length=40)
    stock: int | None = Field(default=None, ge=0, le=100000)
    pack: str | None = None
    unit: str | None = None
    image: str | None = None
    featured: bool | None = None
    active: bool | None = None


class OrderItem(BaseModel):
    product_id: str
    quantity: int = Field(ge=1, le=99)


class OrderRequest(BaseModel):
    items: list[OrderItem] = Field(min_length=1)
