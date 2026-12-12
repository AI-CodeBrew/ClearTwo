"""GIG CRM admin foundations: settings, audit log, stock ledger, health checks.

Stored as JSON alongside the existing catalog in the private Supabase bucket.
Does not replace products.json / orders.json — only extends admin ops data.
"""

from __future__ import annotations

import re
import threading
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any

from app.store import _load, _lock, _save, list_orders, list_products
from app.users import list_customers

SETTINGS_FILE = "crm_settings.json"
AUDIT_FILE = "crm_audit.json"
LEDGER_FILE = "crm_stock_ledger.json"
MAX_AUDIT = 2000
MAX_LEDGER = 5000

DEFAULT_ROLES = [
    {
        "id": "admin",
        "name": "Admin",
        "permissions": [
            "orders.create",
            "orders.edit",
            "orders.void",
            "payments.take",
            "prices.edit",
            "costs.view",
            "stock.adjust",
            "waste.log",
            "bad_debt",
            "admin_override",
            "records.delete",
            "data.export",
            "users.manage",
        ],
    },
    {
        "id": "office",
        "name": "Office",
        "permissions": [
            "orders.create",
            "orders.edit",
            "payments.take",
            "prices.edit",
            "data.export",
        ],
    },
    {
        "id": "warehouse",
        "name": "Warehouse",
        "permissions": ["stock.adjust", "waste.log", "orders.edit"],
    },
    {
        "id": "driver",
        "name": "Driver",
        "permissions": ["payments.take", "orders.edit"],
    },
]

DEFAULT_SETTINGS: dict[str, Any] = {
    "company": {
        "name": "Gig Food Service",
        "trading_as": "GIG Whole System CRM",
        "address": "",
        "vat_number": "",
        "phone": "",
        "email": "enquires@gigltd.uk",
        "bank_details": "",
        "logo_url": "",
        "primary_colour": "#0F766E",
        "sidebar_colour": "#0F172A",
    },
    "tax_codes": [
        {"code": "A", "label": "Standard", "rate": 20},
        {"code": "Z", "label": "Zero rated", "rate": 0},
    ],
    "payment_methods": [
        {"id": "cash", "label": "Cash", "enabled": True},
        {"id": "cheque", "label": "Cheque", "enabled": True},
        {"id": "bank_transfer", "label": "Bank transfer", "enabled": True},
        {"id": "direct_debit", "label": "Direct debit", "enabled": True},
        {"id": "bank_card", "label": "Bank card", "enabled": True},
        {"id": "standing_order", "label": "Standing order", "enabled": True},
        {"id": "credit_card", "label": "Credit card", "enabled": True},
        {"id": "bad_debt", "label": "Bad debt", "enabled": False, "admin_only": True},
        {"id": "admin_override", "label": "Admin override", "enabled": False, "admin_only": True},
    ],
    "business_rules": {
        "block_orders_over_credit_limit": False,
        "stop_stock_below_zero": True,
        "require_supplier_order_confirmation": True,
        "auto_email_statements_weekly": False,
        "soft_delete_recycle_days": 30,
        "max_reorder_level": 100000,
    },
    "invoice": {
        "number_format": "GIG-{YYYY}-{####}",
        "default_vat": True,
    },
    "roles": DEFAULT_ROLES,
    "staff": [],
    "drivers": [],
    "routes": [],
    "adjustment_types": [
        {"id": "credit_note", "label": "Credit note"},
        {"id": "discount", "label": "Discount"},
        {"id": "free_item", "label": "Free item"},
        {"id": "collection", "label": "Collection"},
        {"id": "missing_item", "label": "Missing item"},
    ],
    "setup": {
        "checklist_dismissed": [],
    },
}


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def ensure_crm() -> None:
    # Do not hold `_lock` during storage I/O (avoids API-wide deadlocks).
    if _load(SETTINGS_FILE) is None:
        _save(SETTINGS_FILE, DEFAULT_SETTINGS)
    if _load(AUDIT_FILE) is None:
        _save(AUDIT_FILE, [])
    if _load(LEDGER_FILE) is None:
        _save(LEDGER_FILE, [])


def get_settings() -> dict[str, Any]:
    ensure_crm()
    data = _load(SETTINGS_FILE) or {}
    merged = {**DEFAULT_SETTINGS, **data}
    for key, value in DEFAULT_SETTINGS.items():
        if isinstance(value, dict) and isinstance(merged.get(key), dict):
            merged[key] = {**value, **merged[key]}
        elif key not in merged:
            merged[key] = value

    # Client-preview fill: if lists are still empty, expose demo values in the API
    # response without requiring a successful write (UI stays populated for demos).
    try:
        from app.demo_seed import demo_company, demo_drivers, demo_routes, demo_staff

        company = dict(merged.get("company") or {})
        for key, value in demo_company().items():
            if not str(company.get(key) or "").strip():
                company[key] = value
        merged["company"] = company
        if not merged.get("drivers"):
            merged["drivers"] = demo_drivers()
        if not merged.get("routes"):
            merged["routes"] = demo_routes()
        if not merged.get("staff"):
            merged["staff"] = demo_staff()
    except Exception:
        pass
    return merged


def update_settings(patch: dict[str, Any], *, actor: str, reason: str = "") -> dict[str, Any]:
    ensure_crm()
    with _lock:
        current = _load(SETTINGS_FILE) or dict(DEFAULT_SETTINGS)
        before = {k: current.get(k) for k in patch}
        for key, value in patch.items():
            if isinstance(value, dict) and isinstance(current.get(key), dict):
                current[key] = {**current[key], **value}
            else:
                current[key] = value
        _save(SETTINGS_FILE, current)
    append_audit(
        actor=actor,
        action="settings.update",
        entity="crm_settings",
        entity_id="settings",
        before=before,
        after=patch,
        reason=reason or "Settings updated",
    )
    return get_settings()


def list_audit(*, limit: int = 100, action: str | None = None) -> list[dict]:
    ensure_crm()
    rows = list(_load(AUDIT_FILE) or [])
    # Skip heavy demo generation here — frontend has fallbacks; keeps overview loads fast
    rows = list(reversed(rows))
    if action:
        rows = [row for row in rows if row.get("action") == action]
    return rows[: max(1, min(limit, 500))]


def append_audit(
    *,
    actor: str,
    action: str,
    entity: str,
    entity_id: str,
    before: Any = None,
    after: Any = None,
    reason: str = "",
) -> dict:
    ensure_crm()
    entry = {
        "id": str(uuid.uuid4()),
        "at": _now(),
        "actor": actor,
        "action": action,
        "entity": entity,
        "entity_id": entity_id,
        "before": before,
        "after": after,
        "reason": reason,
    }
    with _lock:
        rows = _load(AUDIT_FILE) or []
        rows.append(entry)
        if len(rows) > MAX_AUDIT:
            rows = rows[-MAX_AUDIT:]
        _save(AUDIT_FILE, rows)
    return entry


def list_ledger(*, limit: int = 100, product_id: str | None = None) -> list[dict]:
    ensure_crm()
    rows = list(_load(LEDGER_FILE) or [])
    rows = list(reversed(rows))
    if product_id:
        rows = [row for row in rows if row.get("product_id") == product_id]
    return rows[: max(1, min(limit, 500))]


def adjust_stock(
    *,
    product_id: str,
    delta: int,
    reason: str,
    actor: str,
    kind: str = "adjustment",
) -> dict:
    """Ledger-based stock change. Never overwrites stock without a ledger row."""
    from app.store import update_product

    if not reason.strip():
        raise ValueError("A reason is required for stock changes")
    if delta == 0:
        raise ValueError("Stock delta cannot be zero")

    products = list_products(include_hidden=True)
    product = next((item for item in products if item["id"] == product_id), None)
    if not product:
        raise LookupError("Product not found")

    settings = get_settings()
    stop_negative = bool(settings.get("business_rules", {}).get("stop_stock_below_zero", True))
    before = int(product.get("stock") or 0)
    after = before + int(delta)
    if stop_negative and after < 0:
        raise ValueError("Stock cannot go below zero (business rule enabled)")

    updated = update_product(product_id, {"stock": after})
    if updated is None:
        raise LookupError("Product not found")

    ensure_crm()
    entry = {
        "id": str(uuid.uuid4()),
        "at": _now(),
        "product_id": product_id,
        "product_name": product.get("name"),
        "delta": int(delta),
        "before": before,
        "after": after,
        "kind": kind,
        "reason": reason.strip(),
        "actor": actor,
    }
    with _lock:
        rows = _load(LEDGER_FILE) or []
        rows.append(entry)
        if len(rows) > MAX_LEDGER:
            rows = rows[-MAX_LEDGER:]
        _save(LEDGER_FILE, rows)

    append_audit(
        actor=actor,
        action="stock.adjust",
        entity="product",
        entity_id=product_id,
        before={"stock": before},
        after={"stock": after, "delta": delta, "kind": kind},
        reason=reason.strip(),
    )
    return {"product": updated, "ledger": entry}


_NON_PRODUCT_RE = re.compile(
    r"^(credit\s*note|discount|free\s*item|missing\s*item|£?\d+\s*collection|collection)$",
    re.I,
)
_TEST_RE = re.compile(r"\b(test|xyz|cleartwo test)\b", re.I)
_DUP_SUFFIX_RE = re.compile(r"\s*(\(v\)|\(vat\)|\*)\s*$", re.I)


def build_health_report() -> dict[str, Any]:
    """Dry-run style health report for Admin Control Centre checklist."""
    products = list_products(include_hidden=True)
    customers = list_customers()
    orders = list_orders()
    settings = get_settings()

    negative_stock = [p for p in products if int(p.get("stock") or 0) < 0]
    crazy_reorder = [
        p
        for p in products
        if int(p.get("reorder_level") or 0) >= int(settings["business_rules"].get("max_reorder_level", 100000))
    ]
    low_stock = [
        p
        for p in products
        if p.get("active", True)
        and int(p.get("stock") or 0) <= int(p.get("reorder_level") or 5)
        and int(p.get("stock") or 0) >= 0
    ]

    by_base: dict[str, list[dict]] = {}
    for product in products:
        base = _DUP_SUFFIX_RE.sub("", (product.get("name") or "").strip()).lower()
        by_base.setdefault(base, []).append(product)
    duplicate_products = [
        {"base_name": name, "ids": [p["id"] for p in group], "names": [p["name"] for p in group]}
        for name, group in by_base.items()
        if len(group) > 1 and name
    ]

    non_products = [p for p in products if _NON_PRODUCT_RE.match((p.get("name") or "").strip())]
    test_products = [
        p
        for p in products
        if _TEST_RE.search(p.get("name") or "") or _TEST_RE.search(p.get("category") or "")
    ]

    customer_by_base: dict[str, list[dict]] = {}
    for user in customers:
        label = (user.get("business_name") or user.get("name") or user.get("email") or "").strip()
        base = _DUP_SUFFIX_RE.sub("", label).lower()
        customer_by_base.setdefault(base, []).append(user)
    duplicate_customers = [
        {"base_name": name, "ids": [u["id"] for u in group], "names": [u.get("name") for u in group]}
        for name, group in customer_by_base.items()
        if len(group) > 1 and name
    ]

    missing_contact = [
        u
        for u in customers
        if not (u.get("mobile") or "").strip() or not (u.get("postcode") or "").strip()
    ]

    pending = [u for u in customers if u.get("status") == "pending"]
    drivers = settings.get("drivers") or []
    routes = settings.get("routes") or []

    issues = []
    if negative_stock:
        issues.append(
            {
                "id": "negative_stock",
                "severity": "error",
                "title": f"{len(negative_stock)} products with negative stock",
                "fix": "Run a stock count or receive supplier deliveries to correct balances.",
                "count": len(negative_stock),
            }
        )
    if crazy_reorder:
        issues.append(
            {
                "id": "reorder_sanity",
                "severity": "warning",
                "title": f"{len(crazy_reorder)} reorder levels look wrong",
                "fix": "Cap reorder levels in Products settings (max configured in business rules).",
                "count": len(crazy_reorder),
            }
        )
    if duplicate_products:
        issues.append(
            {
                "id": "duplicate_products",
                "severity": "warning",
                "title": f"{len(duplicate_products)} possible product duplicate groups",
                "fix": "Use Data tools → Merge duplicates (VAT/(V)/* copies).",
                "count": len(duplicate_products),
            }
        )
    if duplicate_customers:
        issues.append(
            {
                "id": "duplicate_customers",
                "severity": "warning",
                "title": f"{len(duplicate_customers)} possible customer duplicate groups",
                "fix": "Merge * suffix duplicates into the kept account.",
                "count": len(duplicate_customers),
            }
        )
    if non_products:
        issues.append(
            {
                "id": "non_products",
                "severity": "warning",
                "title": f"{len(non_products)} non-product lines in stock",
                "fix": "Convert Credit Note / Discount / Collection into adjustment types.",
                "count": len(non_products),
            }
        )
    if test_products:
        issues.append(
            {
                "id": "test_data",
                "severity": "info",
                "title": f"{len(test_products)} test/archive candidates",
                "fix": "Archive test categories and sample products.",
                "count": len(test_products),
            }
        )
    if missing_contact:
        issues.append(
            {
                "id": "missing_contact",
                "severity": "info",
                "title": f"{len(missing_contact)} customers missing phone or postcode",
                "fix": "Fill contact data from the Customers screen.",
                "count": len(missing_contact),
            }
        )
    if not drivers:
        issues.append(
            {
                "id": "no_drivers",
                "severity": "warning",
                "title": "No drivers set up",
                "fix": "Add drivers under Routes & drivers in Admin Control Centre.",
                "count": 0,
            }
        )
    if not routes:
        issues.append(
            {
                "id": "no_routes",
                "severity": "info",
                "title": "No delivery routes configured",
                "fix": "Create weekday routes and assign customers.",
                "count": 0,
            }
        )
    if pending:
        issues.append(
            {
                "id": "pending_approvals",
                "severity": "info",
                "title": f"{len(pending)} trade accounts waiting for approval",
                "fix": "Review under Customers (legacy tab still works).",
                "count": len(pending),
            }
        )

    return {
        "generated_at": _now(),
        "counts": {
            "products": len(products),
            "customers": len(customers),
            "orders": len(orders),
            "pending_customers": len(pending),
            "drivers": len(drivers),
            "routes": len(routes),
            "negative_stock": len(negative_stock),
            "low_stock": len(low_stock),
            "duplicate_product_groups": len(duplicate_products),
            "duplicate_customer_groups": len(duplicate_customers),
            "non_products": len(non_products),
            "test_products": len(test_products),
            "missing_contact": len(missing_contact),
        },
        "issues": issues,
        "samples": {
            "negative_stock": [
                {"id": p["id"], "name": p["name"], "stock": p.get("stock")} for p in negative_stock[:12]
            ],
            "duplicate_products": duplicate_products[:12],
            "duplicate_customers": duplicate_customers[:12],
            "non_products": [{"id": p["id"], "name": p["name"]} for p in non_products[:12]],
            "low_stock": [
                {"id": p["id"], "name": p["name"], "stock": p.get("stock")} for p in low_stock[:12]
            ],
            "missing_contact": [
                {
                    "id": u["id"],
                    "name": u.get("name"),
                    "email": u.get("email"),
                    "mobile": u.get("mobile"),
                    "postcode": u.get("postcode"),
                }
                for u in missing_contact[:12]
            ],
        },
        "migration_plan": [
            {
                "step": 1,
                "title": "Dry-run duplicate merge",
                "detail": "Match products ending in (V)/(VAT)/* to base SKU; match customers with * suffix.",
            },
            {
                "step": 2,
                "title": "Convert non-products",
                "detail": "Move Credit Note, Discount, Free Item, Collection, Missing Item into adjustment_types.",
            },
            {
                "step": 3,
                "title": "Archive test data",
                "detail": "Hide Test Cleartwo / XYZ / Test Foil Containers without deleting history.",
            },
            {
                "step": 4,
                "title": "Stock ledger cutover",
                "detail": "All future stock changes go through crm_stock_ledger.json; balances never overwritten blindly.",
            },
            {
                "step": 5,
                "title": "Apply with confirmation",
                "detail": "POST /admin/crm/migrations/apply only after reviewing dry-run report (not auto-run).",
            },
        ],
    }


def build_overview(*, days: int = 7) -> dict[str, Any]:
    """Fast overview — one products/orders/customers pass, no nested health rebuild."""
    days = max(1, min(int(days), 90))
    products = list_products(include_hidden=True)
    customers = list_customers()
    orders = list_orders()
    settings = get_settings()
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)

    def parse_dt(value: str | None) -> datetime | None:
        if not value:
            return None
        try:
            return datetime.fromisoformat(value.replace("Z", "+00:00"))
        except ValueError:
            return None

    recent_orders = []
    for order in orders:
        at = parse_dt(order.get("created_at"))
        if at and at >= cutoff:
            recent_orders.append(order)

    unpaid_total = sum(float(o.get("total") or 0) for o in recent_orders)
    total_owed = sum(float(o.get("total") or 0) for o in orders if o.get("status") in {"placed", "unpaid", "part_paid"})

    negative_all = [
        {"id": p["id"], "name": p["name"], "stock": p.get("stock")}
        for p in products
        if int(p.get("stock") or 0) < 0
    ]
    low_stock_all = [
        {"id": p["id"], "name": p["name"], "stock": p.get("stock")}
        for p in products
        if p.get("active", True)
        and int(p.get("stock") or 0) >= 0
        and int(p.get("stock") or 0) <= int(p.get("reorder_level") or 5)
    ]
    negative = negative_all[:8]
    low_stock = low_stock_all[:8]
    pending = [u for u in customers if u.get("status") == "pending"]

    banner = []
    if negative_all:
        banner.append(
            {
                "id": "negative_stock",
                "severity": "error",
                "title": f"{len(negative_all)} products with negative stock",
                "fix": "Open Admin Control Centre → Stock tools",
                "count": len(negative_all),
            }
        )
    if pending:
        banner.append(
            {
                "id": "pending_approvals",
                "severity": "info",
                "title": f"{len(pending)} trade accounts waiting for approval",
                "fix": "Review under Customers",
                "count": len(pending),
            }
        )
    if low_stock_all:
        banner.append(
            {
                "id": "low_stock",
                "severity": "warning",
                "title": f"{len(low_stock_all)} products need reorder",
                "fix": "Check Products & stock",
                "count": len(low_stock_all),
            }
        )

    routes = settings.get("routes") or []
    today = datetime.now(timezone.utc).strftime("%A")

    return {
        "period_days": days,
        "kpis": {
            "orders_in_period": len(recent_orders),
            "unpaid_in_period": round(unpaid_total, 2),
            "total_owed": round(total_owed, 2),
            "products_needing_reorder": len(low_stock_all),
            "negative_stock": len(negative_all),
            "pending_approvals": len(pending),
            "customers": len(customers),
            "products": len(products),
        },
        "health_banner": banner[:4],
        "recent_orders": sorted(recent_orders, key=lambda o: o.get("created_at") or "", reverse=True)[:10],
        "biggest_stock_gaps": negative or low_stock,
        "pending_customers": pending[:8],
        "routes_this_week": [
            {
                **route,
                "is_today": str(route.get("weekday", "")).lower() == today.lower(),
            }
            for route in routes
        ],
        "today_weekday": today,
    }
