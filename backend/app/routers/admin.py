from fastapi import APIRouter, Depends

from app.schemas import AdminLoginRequest, ProductUpdate, ProductWrite
from app.security import admin_email_matches, admin_password_matches, create_token, fail, require_admin
from app.store import create_product, delete_product, list_orders, list_products, update_product
from app.users import list_customers, set_status

router = APIRouter(prefix="/admin", tags=["admin"])


@router.post("/login")
def admin_login(body: AdminLoginRequest):
    if not admin_email_matches(body.email) or not admin_password_matches(body.password):
        fail(401, "Incorrect email or password", "invalid")
    token = create_token(sub="admin", role="admin", email="admin@cleartwo.com", name="Admin")
    return {"token": token, "role": "admin", "name": "Admin", "email": "admin@cleartwo.com"}


@router.get("/users")
def users(_: dict = Depends(require_admin)):
    return list_customers()


@router.post("/users/{user_id}/approve")
def approve(user_id: str, _: dict = Depends(require_admin)):
    return set_status(user_id, "approved")


@router.post("/users/{user_id}/reject")
def reject(user_id: str, _: dict = Depends(require_admin)):
    return set_status(user_id, "rejected")


@router.get("/products")
def products(_: dict = Depends(require_admin)):
    return list_products(include_hidden=True)


@router.post("/products")
def add_product(body: ProductWrite, _: dict = Depends(require_admin)):
    return create_product(body.model_dump())


@router.put("/products/{product_id}")
def edit_product(product_id: str, body: ProductUpdate, _: dict = Depends(require_admin)):
    updated = update_product(product_id, body.model_dump(exclude_unset=True))
    if updated is None:
        fail(404, "Product not found", "not_found")
    return updated


@router.delete("/products/{product_id}")
def remove_product(product_id: str, _: dict = Depends(require_admin)):
    if not delete_product(product_id):
        fail(404, "Product not found", "not_found")
    return {"ok": True}


@router.get("/orders")
def orders(_: dict = Depends(require_admin)):
    return list_orders()
