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


class StockAdjustRequest(BaseModel):
    product_id: str
    delta: int = Field(ge=-100000, le=100000)
    reason: str = Field(min_length=3, max_length=500)
    kind: str = Field(default="adjustment", max_length=40)


class CrmSettingsPatch(BaseModel):
    company: dict | None = None
    tax_codes: list | None = None
    payment_methods: list | None = None
    business_rules: dict | None = None
    invoice: dict | None = None
    roles: list | None = None
    staff: list | None = None
    drivers: list | None = None
    routes: list | None = None
    adjustment_types: list | None = None
    setup: dict | None = None
    reason: str = Field(default="", max_length=500)


class DriverWrite(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    phone: str = Field(default="", max_length=40)
    active: bool = True


class RouteWrite(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    weekday: str = Field(min_length=3, max_length=16)
    driver_id: str = ""
    stops: list[str] = Field(default_factory=list)
    active: bool = True
