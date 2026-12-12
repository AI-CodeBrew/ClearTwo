"""Demo / client-preview seed data for empty GIG CRM admin fields."""

from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone
from typing import Any

from app.store import _load, _lock, _save, list_products

SETTINGS_FILE = "crm_settings.json"
AUDIT_FILE = "crm_audit.json"
LEDGER_FILE = "crm_stock_ledger.json"
DEMO_FILE = "crm_demo.json"

DRIVER_IDS = {
    "imran": "drv-imran-khan",
    "asif": "drv-asif-ali",
    "jamie": "drv-jamie-cole",
    "sara": "drv-sara-bennett",
}


def _iso(days_ago: int = 0, hours: int = 10) -> str:
    at = datetime.now(timezone.utc) - timedelta(days=days_ago)
    at = at.replace(hour=hours, minute=15, second=0, microsecond=0)
    return at.isoformat()


def demo_company() -> dict[str, Any]:
    return {
        "name": "Gig Food Service",
        "trading_as": "GIG Whole System CRM",
        "address": "Unit 4, Trafford Park Industrial Estate, Manchester M17 1AY",
        "vat_number": "GB 312 4587 90",
        "phone": "0161 555 0142",
        "email": "enquires@gigltd.uk",
        "bank_details": "Sort 20-45-67 · Acc 84729103 · Gig Food Service Ltd",
        "logo_url": "",
        "primary_colour": "#0F766E",
        "sidebar_colour": "#0F172A",
    }


def demo_drivers() -> list[dict[str, Any]]:
    return [
        {"id": DRIVER_IDS["imran"], "name": "Imran Khan", "phone": "07700 900112", "active": True},
        {"id": DRIVER_IDS["asif"], "name": "Asif Ali", "phone": "07700 900223", "active": True},
        {"id": DRIVER_IDS["jamie"], "name": "Jamie Cole", "phone": "07700 900334", "active": True},
        {"id": DRIVER_IDS["sara"], "name": "Sara Bennett", "phone": "07700 900445", "active": True},
    ]


def demo_routes() -> list[dict[str, Any]]:
    return [
        {
            "id": "rte-mon-bolton",
            "name": "Bolton / Bolton VAT / Walk-in",
            "weekday": "Monday",
            "driver_id": DRIVER_IDS["imran"],
            "stops": ["Bolton Chippy", "Taste of Punjab", "Walk-in counter", "Bolton VAT accounts"],
            "active": True,
            "delivered_today": 6,
            "total_stops": 11,
        },
        {
            "id": "rte-tue-rochdale",
            "name": "Rochdale",
            "weekday": "Tuesday",
            "driver_id": DRIVER_IDS["asif"],
            "stops": ["Rochdale Kebab House", "Fresh Slice", "Spice Route"],
            "active": True,
            "delivered_today": 0,
            "total_stops": 9,
        },
        {
            "id": "rte-wed-oldham",
            "name": "Oldham",
            "weekday": "Wednesday",
            "driver_id": DRIVER_IDS["jamie"],
            "stops": ["Oldham Fried Chicken", "Village Grill", "Papa's Pizza"],
            "active": True,
            "delivered_today": 0,
            "total_stops": 8,
        },
        {
            "id": "rte-thu-stockport",
            "name": "Stockport / Fresh Wholesale",
            "weekday": "Thursday",
            "driver_id": DRIVER_IDS["sara"],
            "stops": ["Stockport Chippy", "Fresh Wholesale Depot", "Edgeley Cafe"],
            "active": True,
            "delivered_today": 0,
            "total_stops": 10,
        },
        {
            "id": "rte-fri-balances",
            "name": "Customer Balances",
            "weekday": "Friday",
            "driver_id": DRIVER_IDS["imran"],
            "stops": ["Balance collections — North", "Balance collections — South"],
            "active": True,
            "delivered_today": 0,
            "total_stops": 7,
        },
        {
            "id": "rte-sat-wholesale",
            "name": "Wholesale Orders",
            "weekday": "Saturday",
            "driver_id": DRIVER_IDS["asif"],
            "stops": ["Cash & carry pickups", "Depot transfers"],
            "active": True,
            "delivered_today": 0,
            "total_stops": 5,
        },
        {
            "id": "rte-sun-warrington",
            "name": "Warrington",
            "weekday": "Sunday",
            "driver_id": DRIVER_IDS["jamie"],
            "stops": ["Warrington Grill", "Bridgewater Takeaway"],
            "active": True,
            "delivered_today": 0,
            "total_stops": 6,
        },
    ]


def demo_staff() -> list[dict[str, Any]]:
    return [
        {"id": "stf-admin", "name": "Office Admin", "email": "admin@gigltd.uk", "role": "admin", "active": True},
        {"id": "stf-office", "name": "Ayesha Malik", "email": "ayesha@gigltd.uk", "role": "office", "active": True},
        {"id": "stf-wh", "name": "Tom Hughes", "email": "tom@gigltd.uk", "role": "warehouse", "active": True},
        {"id": "stf-drv", "name": "Imran Khan", "email": "imran@gigltd.uk", "role": "driver", "active": True},
    ]


def demo_bundle() -> dict[str, Any]:
    """Deliveries / suppliers / payments / reports preview tables."""
    return {
        "seeded_at": _iso(0),
        "label": "Demo data for client preview",
        "deliveries": [
            {
                "id": "del-1001",
                "date": "12/12/2026",
                "route": "Bolton / Bolton VAT / Walk-in",
                "driver": "Imran Khan",
                "customer": "Bolton Chippy",
                "status": "Delivered",
                "cash_collected": 86.40,
                "invoices": "GIG-2026-1042",
            },
            {
                "id": "del-1002",
                "date": "12/12/2026",
                "route": "Bolton / Bolton VAT / Walk-in",
                "driver": "Imran Khan",
                "customer": "Taste of Punjab",
                "status": "Delivered",
                "cash_collected": 124.00,
                "invoices": "GIG-2026-1043",
            },
            {
                "id": "del-1003",
                "date": "12/12/2026",
                "route": "Bolton / Bolton VAT / Walk-in",
                "driver": "Imran Khan",
                "customer": "Village Grill",
                "status": "Failed — closed",
                "cash_collected": 0,
                "invoices": "GIG-2026-1044",
            },
            {
                "id": "del-1004",
                "date": "11/12/2026",
                "route": "Rochdale",
                "driver": "Asif Ali",
                "customer": "Rochdale Kebab House",
                "status": "Delivered",
                "cash_collected": 210.50,
                "invoices": "GIG-2026-1038",
            },
            {
                "id": "del-1005",
                "date": "11/12/2026",
                "route": "Rochdale",
                "driver": "Asif Ali",
                "customer": "Spice Route",
                "status": "Part delivered",
                "cash_collected": 45.00,
                "invoices": "GIG-2026-1039",
            },
        ],
        "suppliers": [
            {
                "id": "sup-shahid",
                "name": "Shahid Drinks",
                "contact": "Shahid",
                "phone": "0161 555 0199",
                "balance": 1840.00,
                "last_order": "08/12/2026",
                "status": "Received",
            },
            {
                "id": "sup-foilco",
                "name": "FoilCo Packaging",
                "contact": "Lisa",
                "phone": "0161 555 0177",
                "balance": 920.50,
                "last_order": "05/12/2026",
                "status": "Sent",
            },
            {
                "id": "sup-flour",
                "name": "Northern Flour Mills",
                "contact": "Dave",
                "phone": "01204 555010",
                "balance": 0,
                "last_order": "01/12/2026",
                "status": "Draft",
            },
        ],
        "purchase_orders": [
            {
                "id": "po-2201",
                "supplier": "Shahid Drinks",
                "date": "08/12/2026",
                "lines": 14,
                "total_cost": 1840.00,
                "margin": "22%",
                "status": "Received",
            },
            {
                "id": "po-2202",
                "supplier": "FoilCo Packaging",
                "date": "05/12/2026",
                "lines": 9,
                "total_cost": 920.50,
                "margin": "31%",
                "status": "Sent",
            },
            {
                "id": "po-2203",
                "supplier": "Northern Flour Mills",
                "date": "12/12/2026",
                "lines": 4,
                "total_cost": 410.00,
                "margin": "18%",
                "status": "Draft",
            },
        ],
        "payments": [
            {
                "id": "pay-9001",
                "date": "12/12/2026",
                "customer": "Bolton Chippy",
                "method": "Cash",
                "amount": 86.40,
                "allocated_to": "GIG-2026-1042",
            },
            {
                "id": "pay-9002",
                "date": "11/12/2026",
                "customer": "Taste of Punjab",
                "method": "Bank transfer",
                "amount": 250.00,
                "allocated_to": "GIG-2026-1011, GIG-2026-1020",
            },
            {
                "id": "pay-9003",
                "date": "10/12/2026",
                "customer": "Papa's Pizza",
                "method": "Bank card",
                "amount": 175.20,
                "allocated_to": "GIG-2026-1005",
            },
            {
                "id": "pay-9004",
                "date": "09/12/2026",
                "customer": "Fresh Slice",
                "method": "Direct debit",
                "amount": 400.00,
                "allocated_to": "Statement Dec",
            },
        ],
        "expenses": [
            {
                "id": "exp-1",
                "date": "10/12/2026",
                "type": "Fuel",
                "method": "Bank card",
                "total": 148.60,
                "vat": 24.77,
            },
            {
                "id": "exp-2",
                "date": "08/12/2026",
                "type": "Warehouse supplies",
                "method": "Bank transfer",
                "total": 62.40,
                "vat": 10.40,
            },
            {
                "id": "exp-3",
                "date": "03/12/2026",
                "type": "Van service",
                "method": "Cheque",
                "total": 320.00,
                "vat": 53.33,
            },
        ],
        "reports": {
            "sales_by_category": [
                {"label": "Packaging", "value": 12480.00},
                {"label": "Drinks", "value": 9320.50},
                {"label": "Frozen", "value": 7105.00},
                {"label": "Grocery", "value": 4860.25},
                {"label": "Spices", "value": 2210.00},
            ],
            "aged_debt": [
                {"bucket": "0–30", "amount": 6420.00},
                {"bucket": "31–60", "amount": 2180.50},
                {"bucket": "61–90", "amount": 940.00},
                {"bucket": "90+", "amount": 410.00},
            ],
            "vat_summary": {
                "vat_sales": 18640.00,
                "non_vat_sales": 9240.00,
                "vat_collected": 3106.67,
            },
            "driver_cash": [
                {"driver": "Imran Khan", "collected": 1240.80},
                {"driver": "Asif Ali", "collected": 980.50},
                {"driver": "Jamie Cole", "collected": 640.00},
                {"driver": "Sara Bennett", "collected": 710.25},
            ],
            "low_stock": [
                {"name": "9\" Foil Containers", "stock": 12, "reorder": 48},
                {"name": "Pizza Boxes 12\"", "stock": 8, "reorder": 40},
                {"name": "Cola 330ml Case", "stock": 4, "reorder": 24},
            ],
        },
    }


def build_demo_ledger_and_audit() -> tuple[list[dict], list[dict]]:
    products = list_products(include_hidden=True)[:8]
    ledger: list[dict] = []
    audit: list[dict] = []
    kinds = ["receive", "receive", "waste", "count", "adjustment"]
    for index, product in enumerate(products):
        before = int(product.get("stock") or 0)
        delta = [24, 12, -2, 0, 6][index % 5] or 3
        after = max(0, before)  # demo row only — does not mutate product stock
        shown_before = max(0, after - delta) if delta > 0 else after - delta
        entry = {
            "id": f"led-demo-{index+1}",
            "at": _iso(days_ago=index, hours=9 + index),
            "product_id": product["id"],
            "product_name": product.get("name"),
            "delta": delta,
            "before": shown_before,
            "after": shown_before + delta,
            "kind": kinds[index % len(kinds)],
            "reason": [
                "Supplier delivery — Shahid Drinks",
                "Supplier delivery — FoilCo",
                "Damaged case — warehouse",
                "Stock count correction",
                "Manual adjustment after recount",
            ][index % 5],
            "actor": "admin@gigltd.uk",
        }
        ledger.append(entry)
        audit.append(
            {
                "id": f"aud-demo-stock-{index+1}",
                "at": entry["at"],
                "actor": "admin@gigltd.uk",
                "action": "stock.adjust",
                "entity": "product",
                "entity_id": product["id"],
                "before": {"stock": entry["before"]},
                "after": {"stock": entry["after"], "delta": delta, "kind": entry["kind"]},
                "reason": entry["reason"],
            }
        )

    audit.extend(
        [
            {
                "id": "aud-demo-1",
                "at": _iso(1, 14),
                "actor": "ayesha@gigltd.uk",
                "action": "customer.approve",
                "entity": "customer",
                "entity_id": "demo-customer-1",
                "before": {"status": "pending"},
                "after": {"status": "approved"},
                "reason": "Trade references checked",
            },
            {
                "id": "aud-demo-2",
                "at": _iso(2, 11),
                "actor": "admin@gigltd.uk",
                "action": "settings.update",
                "entity": "crm_settings",
                "entity_id": "settings",
                "before": {"company.name": "Gig Food Service"},
                "after": {"company.vat_number": "GB 312 4587 90"},
                "reason": "Company VAT number added",
            },
            {
                "id": "aud-demo-3",
                "at": _iso(3, 16),
                "actor": "tom@gigltd.uk",
                "action": "product.update",
                "entity": "product",
                "entity_id": products[0]["id"] if products else "demo-sku",
                "before": {"price": 12.5},
                "after": {"price": 13.0},
                "reason": "Cost increase from supplier",
            },
        ]
    )
    return ledger, audit


def get_demo() -> dict[str, Any]:
    with _lock:
        data = _load(DEMO_FILE)
    if data:
        return data
    return demo_bundle()


def seed_demo_data(*, force: bool = False) -> dict[str, Any]:
    """Fill empty CRM fields with client-preview dummy data. Safe: never deletes real orders/products."""
    from app import crm_store

    # Ensure base files exist without re-entering seed
    with _lock:
        if _load(SETTINGS_FILE) is None:
            from app.crm_store import DEFAULT_SETTINGS

            _save(SETTINGS_FILE, dict(DEFAULT_SETTINGS))
        if _load(AUDIT_FILE) is None:
            _save(AUDIT_FILE, [])
        if _load(LEDGER_FILE) is None:
            _save(LEDGER_FILE, [])

    changed: list[str] = []

    with _lock:
        settings = _load(SETTINGS_FILE) or {}
        company = dict(settings.get("company") or {})
        filled_company = demo_company()
        for key, value in filled_company.items():
            if force or not str(company.get(key) or "").strip():
                if company.get(key) != value:
                    company[key] = value
                    if "company" not in changed:
                        changed.append("company")
        settings["company"] = company

        if force or not settings.get("drivers"):
            settings["drivers"] = demo_drivers()
            changed.append("drivers")
        if force or not settings.get("routes"):
            settings["routes"] = demo_routes()
            changed.append("routes")
        if force or not settings.get("staff"):
            settings["staff"] = demo_staff()
            changed.append("staff")

        settings["demo_seeded"] = True
        settings["demo_seeded_at"] = _iso(0)
        _save(SETTINGS_FILE, settings)

        demo = demo_bundle()
        existing_demo = _load(DEMO_FILE)
        if force or not existing_demo:
            _save(DEMO_FILE, demo)
            changed.append("demo_tables")

        ledger = _load(LEDGER_FILE) or []
        audit = _load(AUDIT_FILE) or []
        if force or not ledger:
            demo_ledger, demo_audit = build_demo_ledger_and_audit()
            _save(LEDGER_FILE, demo_ledger)
            changed.append("stock_ledger")
            if force or not audit:
                _save(AUDIT_FILE, demo_audit)
                changed.append("audit")
        elif force or not audit:
            _, demo_audit = build_demo_ledger_and_audit()
            _save(AUDIT_FILE, demo_audit)
            changed.append("audit")

    return {
        "ok": True,
        "force": force,
        "changed": changed,
        "message": "Demo data loaded for client preview" if changed else "Demo fields already populated",
        "settings": crm_store.get_settings(),
        "demo": get_demo(),
    }
