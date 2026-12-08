from fastapi import APIRouter, Depends

from app.schemas import OrderRequest
from app.security import fail, require_customer
from app.store import StoreError, get_product, list_products, place_order
from app.users import approved_user

router = APIRouter(tags=["catalog"])


@router.get("/products")
def products():
    return list_products()


@router.get("/products/{product_id}")
def product(product_id: str):
    found = get_product(product_id)
    if found is None:
        fail(404, "Product not found", "not_found")
    return found


@router.post("/orders")
def create_order(body: OrderRequest, payload: dict = Depends(require_customer)):
    user = approved_user(payload["sub"])
    try:
        order = place_order(
            user_id=str(user.id),
            email=user.email or payload.get("email", ""),
            name=(user.user_metadata or {}).get("name") or payload.get("name") or "",
            items=[item.model_dump() for item in body.items],
        )
    except StoreError as exc:
        fail(400, str(exc), "order")
    return order
