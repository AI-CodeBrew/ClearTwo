#!/usr/bin/env python3
"""Download matched United Foods product images, upload them to Supabase, and set product.image."""

from __future__ import annotations

import csv
import json
import sys
from pathlib import Path

import httpx

ROOT = Path(__file__).resolve().parents[2]
BACKEND = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND))

from app.store import _load, _save  # noqa: E402
from app.supabase_client import get_supabase  # noqa: E402
from scripts.upload_product_images import ensure_public_bucket, upload_file  # noqa: E402

CSV_PATH = ROOT / "unitedfoods_products.csv"
IMG_DIR = ROOT / "images"
SEED_PATH = BACKEND / "app" / "seed_products.json"

# ClearTwo product id -> United Foods CSV id (exact product matches only).
# Products with no exact match keep their original packshot (products/<id>.png).
MATCHES = {
    "jalapeno-bites": "3135", "mozzarella-sticks": "3083", "onion-rings": "3238",
    "cola-cans": "5", "lemonade-cans": "6", "still-water": "4596",
    "basmati-20": "81", "sella-20": "82", "jasmine-10": "32",
    "biryani-masala": "8072", "garam-masala": "3444", "chilli-powder": "3445", "turmeric": "3446",
    "chapatti-25": "3157", "plain-16": "5784", "gram-flour": "6993",
    "mustard-oil": "3396", "garlic-mayo": "5900", "chilli-sauce": "4707", "tikka-paste": "3260",
    "soy-sauce": "48",
    "popcorn-chicken": "3096", "veg-samosa": "3232",
    "pizza-box-10": "3242", "pizza-box-12": "1024", "sauce-cups": "8064", "food-tray": "94",
    "chopped-tomato": "3364", "chickpeas": "3369",
}


def main() -> None:
    rows = {r["id"]: r for r in csv.DictReader(CSV_PATH.open())}
    IMG_DIR.mkdir(exist_ok=True)
    client = get_supabase()
    ensure_public_bucket(client)

    urls: dict[str, str] = {}
    with httpx.Client(headers={"User-Agent": "Mozilla/5.0"}, timeout=30, follow_redirects=True) as http:
        for pid, uf_id in MATCHES.items():
            src = rows[uf_id]["image_url"]
            big = src.replace("t-200.webp", "t-800.webp")
            resp = http.get(big)
            if resp.status_code != 200 or not resp.headers.get("content-type", "").startswith("image/"):
                resp = http.get(src)
            if resp.status_code != 200 or not resp.headers.get("content-type", "").startswith("image/"):
                print(f"FAILED {pid}: {resp.status_code}")
                continue
            local = IMG_DIR / f"{pid}.webp"
            local.write_bytes(resp.content)
            urls[pid] = upload_file(client, local, f"products/{pid}.webp", "image/webp")
            print(f"{pid:20} <- {rows[uf_id]['name']} -> {urls[pid]}")

    for path_loader, path_saver in ((lambda: _load("products.json"), lambda d: _save("products.json", d)),
                                    (lambda: json.loads(SEED_PATH.read_text()),
                                     lambda d: SEED_PATH.write_text(json.dumps(d, indent=2) + "\n"))):
        products = path_loader() or []
        for p in products:
            if p["id"] in urls:
                p["image"] = urls[p["id"]]
            elif p.get("image", "").endswith(f"/products/{p['id']}.webp"):
                # Previously matched but no longer: restore the original packshot.
                p["image"] = p["image"][: -len(".webp")] + ".png"
                stale = IMG_DIR / f"{p['id']}.webp"
                stale.unlink(missing_ok=True)
                client.storage.from_("cleartwo-products").remove([f"products/{p['id']}.webp"])
                print(f"{p['id']:20} reverted -> {p['image']}")
        path_saver(products)
    print(f"done: {len(urls)}/{len(MATCHES)} images set")


if __name__ == "__main__":
    main()
