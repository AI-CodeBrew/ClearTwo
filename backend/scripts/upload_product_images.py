#!/usr/bin/env python3
"""Upload ClearTwo product packshot images to a public Supabase bucket and wire product.image URLs."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BACKEND = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND))

from app.store import ensure_catalog, _load, _save  # noqa: E402
from app.supabase_client import get_supabase  # noqa: E402

IMAGE_BUCKET = "cleartwo-products"
IMG_DIR = ROOT / "frontend" / "public" / "products"
SEED_PATH = BACKEND / "app" / "seed_products.json"


def ensure_public_bucket(client) -> None:
    try:
        client.storage.get_bucket(IMAGE_BUCKET)
    except Exception:
        client.storage.create_bucket(
            IMAGE_BUCKET,
            options={
                "public": True,
                "file_size_limit": 5_000_000,
                "allowed_mime_types": ["image/svg+xml", "image/png", "image/webp", "image/jpeg"],
            },
        )
    try:
        client.storage.update_bucket(IMAGE_BUCKET, options={"public": True})
    except Exception:
        pass


def public_url(client, path: str) -> str:
    return client.storage.from_(IMAGE_BUCKET).get_public_url(path).rstrip("?")


def upload_file(client, local: Path, remote: str, content_type: str) -> str:
    data = local.read_bytes()
    bucket = client.storage.from_(IMAGE_BUCKET)
    options = {"content-type": content_type, "upsert": "true"}
    try:
        bucket.upload(remote, data, options)
    except Exception:
        bucket.update(remote, data, options)
    return public_url(client, remote)


def main() -> None:
    ensure_catalog()
    client = get_supabase()
    ensure_public_bucket(client)

    products = _load("products.json") or []
    if not products:
        raise SystemExit("No products found in storage")

    updated = 0
    for product in products:
        pid = product["id"]
        png = IMG_DIR / f"{pid}.png"
        svg = IMG_DIR / f"{pid}.svg"
        if png.exists():
            local, remote, ctype = png, f"products/{pid}.png", "image/png"
        elif svg.exists():
            local, remote, ctype = svg, f"products/{pid}.svg", "image/svg+xml"
        else:
            print(f"skip missing image: {pid}")
            continue
        product["image"] = upload_file(client, local, remote, ctype)
        updated += 1
        print(f"uploaded {pid} -> {product['image']}")

    _save("products.json", products)
    SEED_PATH.write_text(json.dumps(products, indent=2) + "\n")
    print(f"done: {updated}/{len(products)} products updated")


if __name__ == "__main__":
    main()
