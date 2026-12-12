import json
import re
import threading
import uuid
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FuturesTimeout
from datetime import datetime, timezone
from pathlib import Path

from storage3.exceptions import StorageApiError

from app.supabase_client import get_supabase

BUCKET = "cleartwo"
_lock = threading.Lock()
_io = ThreadPoolExecutor(max_workers=4)
STORAGE_TIMEOUT_S = 12

CATALOG_VERSION = 6
SEED_PATH = Path(__file__).with_name("seed_products.json")


def _load_seed() -> list[dict]:
    return json.loads(SEED_PATH.read_text())


SEED_PRODUCTS = _load_seed()


class StoreError(Exception):
    pass


def _bucket():
    return get_supabase().storage.from_(BUCKET)


def _with_timeout(fn, *, label: str):
    future = _io.submit(fn)
    try:
        return future.result(timeout=STORAGE_TIMEOUT_S)
    except FuturesTimeout as exc:
        raise StoreError(f"Timed out talking to storage ({label})") from exc


def _load(name: str):
    error: Exception | None = None
    for _ in range(2):
        try:
            raw = _with_timeout(lambda: _bucket().download(name), label=f"download {name}")
            return json.loads(raw)
        except StorageApiError as exc:
            if str(exc.status) == "404":
                return None
            error = exc
        except StoreError:
            raise
        except Exception as exc:
            error = exc
    if error:
        raise error
    return None


def _save(name: str, data) -> None:
    payload = json.dumps(data).encode()
    options = {"content-type": "application/json", "upsert": "true"}

    def write():
        bucket = _bucket()
        try:
            bucket.upload(name, payload, options)
        except Exception:
            bucket.update(name, payload, options)

    _with_timeout(write, label=f"save {name}")


def ensure_catalog() -> None:
    # Never hold `_lock` around Supabase I/O — a hung download would freeze every request.
    client = get_supabase()
    try:
        client.storage.get_bucket(BUCKET)
    except Exception:
        client.storage.create_bucket(BUCKET, options={"public": False})
    meta = _load("meta.json") or {}
    if meta.get("version") != CATALOG_VERSION or _load("products.json") is None:
        _save("products.json", SEED_PRODUCTS)
        _save("meta.json", {"version": CATALOG_VERSION})
    if _load("orders.json") is None:
        _save("orders.json", [])


def list_products(*, include_hidden: bool = False) -> list[dict]:
    # Read without the global lock — holding the lock during Supabase I/O
    # deadlocks the whole API when one download hangs.
    products = _load("products.json") or []
    if include_hidden:
        return products
    return [product for product in products if product.get("active", True)]


def get_product(product_id: str, *, include_hidden: bool = False) -> dict | None:
    for product in list_products(include_hidden=include_hidden):
        if product["id"] == product_id:
            return product
    return None


def _slug(name: str, taken: set[str]) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "item"
    candidate = base
    count = 2
    while candidate in taken:
        candidate = f"{base}-{count}"
        count += 1
    return candidate


def create_product(data: dict) -> dict:
    with _lock:
        products = _load("products.json") or []
        product = {
            "id": _slug(data["name"], {item["id"] for item in products}),
            "name": data["name"].strip(),
            "description": data["description"].strip(),
            "price": round(float(data["price"]), 2),
            "category": data["category"].strip(),
            "stock": int(data["stock"]),
            "pack": (data.get("pack") or "").strip(),
            "unit": (data.get("unit") or "").strip(),
            "image": (data.get("image") or "").strip(),
            "featured": bool(data.get("featured", False)),
            "active": bool(data.get("active", True)),
        }
        products.append(product)
        _save("products.json", products)
        return product


def update_product(product_id: str, data: dict) -> dict | None:
    with _lock:
        products = _load("products.json") or []
        for product in products:
            if product["id"] != product_id:
                continue
            for field in ("name", "description", "category", "image", "pack", "unit"):
                if field in data and data[field] is not None:
                    product[field] = str(data[field]).strip()
            if "price" in data and data["price"] is not None:
                product["price"] = round(float(data["price"]), 2)
            if "stock" in data and data["stock"] is not None:
                product["stock"] = int(data["stock"])
            if "featured" in data and data["featured"] is not None:
                product["featured"] = bool(data["featured"])
            if "active" in data and data["active"] is not None:
                product["active"] = bool(data["active"])
            _save("products.json", products)
            return product
    return None


def delete_product(product_id: str) -> bool:
    with _lock:
        products = _load("products.json") or []
        kept = [product for product in products if product["id"] != product_id]
        if len(kept) == len(products):
            return False
        _save("products.json", kept)
        return True


def list_orders() -> list[dict]:
    return _load("orders.json") or []


def place_order(*, user_id: str, email: str, name: str, items: list[dict]) -> dict:
    if not items:
        raise StoreError("Your cart is empty")
    with _lock:
        products = _load("products.json") or []
        by_id = {product["id"]: product for product in products}
        lines = []
        for item in items:
            product = by_id.get(item["product_id"])
            quantity = int(item["quantity"])
            if quantity < 1:
                raise StoreError("Quantity must be at least 1")
            if product is None or not product.get("active", True):
                raise StoreError("One of the items is no longer available")
            if quantity > int(product["stock"]):
                raise StoreError(f"Only {product['stock']} left of {product['name']}")
            product["stock"] = int(product["stock"]) - quantity
            lines.append(
                {
                    "product_id": product["id"],
                    "name": product["name"],
                    "price": product["price"],
                    "quantity": quantity,
                    "image": product["image"],
                }
            )
        orders = _load("orders.json") or []
        number = 1000 + len(orders) + 1
        order = {
            "id": str(uuid.uuid4()),
            "number": f"CT-{number}",
            "user_id": user_id,
            "email": email,
            "name": name,
            "items": lines,
            "total": round(sum(line["price"] * line["quantity"] for line in lines), 2),
            "status": "placed",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        orders.insert(0, order)
        _save("products.json", products)
        _save("orders.json", orders)
        return order
