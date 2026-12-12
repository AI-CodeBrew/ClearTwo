import uuid

from fastapi import APIRouter, Depends, Query

from app import crm_store
from app.schemas import (
    AdminLoginRequest,
    CrmSettingsPatch,
    DriverWrite,
    ProductUpdate,
    ProductWrite,
    RouteWrite,
    StockAdjustRequest,
)
from app.security import admin_email_matches, admin_password_matches, create_token, fail, require_admin
from app.store import create_product, delete_product, list_orders, list_products, update_product
from app.users import list_customers, set_status

router = APIRouter(prefix="/admin", tags=["admin"])


def _actor(admin: dict) -> str:
    return admin.get("email") or admin.get("sub") or "admin"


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
def approve(user_id: str, admin: dict = Depends(require_admin)):
    result = set_status(user_id, "approved")
    crm_store.append_audit(
        actor=_actor(admin),
        action="customer.approve",
        entity="customer",
        entity_id=user_id,
        after={"status": "approved"},
        reason="Trade account approved",
    )
    return result


@router.post("/users/{user_id}/reject")
def reject(user_id: str, admin: dict = Depends(require_admin)):
    result = set_status(user_id, "rejected")
    crm_store.append_audit(
        actor=_actor(admin),
        action="customer.reject",
        entity="customer",
        entity_id=user_id,
        after={"status": "rejected"},
        reason="Trade account rejected/revoked",
    )
    return result


@router.get("/products")
def products(_: dict = Depends(require_admin)):
    return list_products(include_hidden=True)


@router.post("/products")
def add_product(body: ProductWrite, admin: dict = Depends(require_admin)):
    product = create_product(body.model_dump())
    crm_store.append_audit(
        actor=_actor(admin),
        action="product.create",
        entity="product",
        entity_id=product["id"],
        after=product,
        reason="Product created",
    )
    return product


@router.put("/products/{product_id}")
def edit_product(product_id: str, body: ProductUpdate, admin: dict = Depends(require_admin)):
    before = next((p for p in list_products(include_hidden=True) if p["id"] == product_id), None)
    updated = update_product(product_id, body.model_dump(exclude_unset=True))
    if updated is None:
        fail(404, "Product not found", "not_found")
    crm_store.append_audit(
        actor=_actor(admin),
        action="product.update",
        entity="product",
        entity_id=product_id,
        before=before,
        after=updated,
        reason="Product updated",
    )
    return updated


@router.delete("/products/{product_id}")
def remove_product(product_id: str, admin: dict = Depends(require_admin)):
    before = next((p for p in list_products(include_hidden=True) if p["id"] == product_id), None)
    if not delete_product(product_id):
        fail(404, "Product not found", "not_found")
    crm_store.append_audit(
        actor=_actor(admin),
        action="product.delete",
        entity="product",
        entity_id=product_id,
        before=before,
        reason="Product deleted",
    )
    return {"ok": True}


@router.get("/orders")
def orders(_: dict = Depends(require_admin)):
    return list_orders()


# --- GIG CRM Admin Control Centre (additive; legacy endpoints above unchanged) ---


@router.get("/crm/overview")
def crm_overview(days: int = Query(default=7, ge=1, le=90), _: dict = Depends(require_admin)):
    return crm_store.build_overview(days=days)


@router.get("/crm/health")
def crm_health(_: dict = Depends(require_admin)):
    return crm_store.build_health_report()


@router.get("/crm/settings")
def crm_settings(_: dict = Depends(require_admin)):
    return crm_store.get_settings()


@router.put("/crm/settings")
def crm_settings_update(body: CrmSettingsPatch, admin: dict = Depends(require_admin)):
    patch = body.model_dump(exclude_unset=True)
    reason = patch.pop("reason", "") or "Settings updated from Admin Control Centre"
    return crm_store.update_settings(patch, actor=_actor(admin), reason=reason)


@router.get("/crm/audit")
def crm_audit(
    limit: int = Query(default=100, ge=1, le=500),
    action: str | None = None,
    _: dict = Depends(require_admin),
):
    return crm_store.list_audit(limit=limit, action=action)


@router.get("/crm/stock-ledger")
def crm_stock_ledger(
    limit: int = Query(default=100, ge=1, le=500),
    product_id: str | None = None,
    _: dict = Depends(require_admin),
):
    return crm_store.list_ledger(limit=limit, product_id=product_id)


@router.post("/crm/stock/adjust")
def crm_stock_adjust(body: StockAdjustRequest, admin: dict = Depends(require_admin)):
    try:
        return crm_store.adjust_stock(
            product_id=body.product_id,
            delta=body.delta,
            reason=body.reason,
            actor=_actor(admin),
            kind=body.kind,
        )
    except LookupError:
        fail(404, "Product not found", "not_found")
    except ValueError as exc:
        fail(400, str(exc), "invalid")


@router.post("/crm/drivers")
def crm_add_driver(body: DriverWrite, admin: dict = Depends(require_admin)):
    settings = crm_store.get_settings()
    drivers = list(settings.get("drivers") or [])
    driver = {
        "id": str(uuid.uuid4()),
        "name": body.name.strip(),
        "phone": body.phone.strip(),
        "active": body.active,
    }
    drivers.append(driver)
    crm_store.update_settings({"drivers": drivers}, actor=_actor(admin), reason=f"Driver added: {driver['name']}")
    return driver


@router.post("/crm/routes")
def crm_add_route(body: RouteWrite, admin: dict = Depends(require_admin)):
    settings = crm_store.get_settings()
    routes = list(settings.get("routes") or [])
    route = {
        "id": str(uuid.uuid4()),
        "name": body.name.strip(),
        "weekday": body.weekday.strip(),
        "driver_id": body.driver_id,
        "stops": body.stops,
        "active": body.active,
    }
    routes.append(route)
    crm_store.update_settings({"routes": routes}, actor=_actor(admin), reason=f"Route added: {route['name']}")
    return route


@router.get("/crm/migrations/dry-run")
def crm_migration_dry_run(_: dict = Depends(require_admin)):
    """Read-only migration plan + current problem samples. Never mutates data."""
    report = crm_store.build_health_report()
    return {
        "mode": "dry-run",
        "safe": True,
        "message": "No data was changed. Review samples then apply via a confirmed POST later.",
        "report": report,
    }


@router.get("/crm/demo")
def crm_demo(_: dict = Depends(require_admin)):
    from app.demo_seed import get_demo

    return get_demo()


@router.post("/crm/seed-demo")
def crm_seed_demo(force: bool = Query(default=False), admin: dict = Depends(require_admin)):
    """Fill empty CRM fields with client-preview dummy data. Set force=true to refresh demo tables."""
    from app.demo_seed import seed_demo_data

    result = seed_demo_data(force=force)
    crm_store.append_audit(
        actor=_actor(admin),
        action="demo.seed",
        entity="crm_demo",
        entity_id="demo",
        after={"changed": result.get("changed"), "force": force},
        reason="Demo data seeded for client preview",
    )
    return result
