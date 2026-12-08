#!/usr/bin/env python3
"""Export United Foods product listings to unitedfoods_products.csv in the project root.

Does not import products into ClearTwo.
"""

from __future__ import annotations

import csv
import re
import time
import xml.etree.ElementTree as ET
from html import unescape
from pathlib import Path
from urllib.parse import urljoin, urlparse

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "unitedfoods_products.csv"
BASE = "https://www.unitedfoods.co.uk"
NS = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}

FIELDS = [
    "id",
    "name",
    "brand",
    "pack",
    "price",
    "unit_price",
    "vat",
    "category",
    "subcategory",
    "description",
    "image_url",
    "product_url",
    "source_page",
]


def abs_url(href: str | None) -> str:
    if not href:
        return ""
    return urljoin(BASE, href)


def text_or_empty(locator) -> str:
    if locator.count() == 0:
        return ""
    return locator.first.inner_text().strip()


def load_shop_urls(page) -> list[str]:
    response = page.request.get(f"{BASE}/sitemap.xml")
    root = ET.fromstring(response.body())
    urls = []
    for loc in root.findall("sm:url/sm:loc", NS):
        url = (loc.text or "").strip()
        path = urlparse(url).path.rstrip("/") + "/"
        if path.startswith("/shop/") and path != "/shop/":
            # Top-level departments only (/shop/rice/), not nested leaves.
            parts = [part for part in path.strip("/").split("/") if part]
            if len(parts) == 2:
                urls.append(url.rstrip("/") + "/")
    return sorted(set(urls))


def parse_card(article, source_page: str) -> dict | None:
    link = article.locator("a[href*='/product/']").first
    if link.count() == 0:
        return None
    href = link.get_attribute("href") or ""
    if "/product/" not in href:
        return None
    img = article.locator("img").first
    crumbs = source_page.replace(BASE, "").strip("/").split("/")
    category = crumbs[1].replace("-", " ").title() if len(crumbs) > 1 else ""
    subcategory = crumbs[2].replace("-", " ").title() if len(crumbs) > 2 else ""
    name = (article.get_attribute("data-n") or text_or_empty(article.locator(".nm"))).strip()
    brand = (article.get_attribute("data-b") or text_or_empty(article.locator(".bn"))).strip()
    price = article.get_attribute("data-p") or text_or_empty(article.locator(".price b"))
    return {
        "id": article.get_attribute("data-id") or "",
        "name": name,
        "brand": brand,
        "pack": text_or_empty(article.locator(".pk")),
        "price": price,
        "unit_price": text_or_empty(article.locator(".unit")),
        "vat": text_or_empty(article.locator(".vat")),
        "category": category,
        "subcategory": subcategory,
        "description": "",
        "image_url": abs_url(img.get_attribute("src") if img.count() else None),
        "product_url": abs_url(href),
        "source_page": source_page,
    }


def strip_tags(html: str) -> str:
    text = re.sub(r"<br\s*/?>", "\n", html, flags=re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    text = unescape(text)
    return re.sub(r"\s+", " ", text).strip()


def enrich_with_request(request, row: dict) -> dict:
    url = row["product_url"]
    try:
        response = request.get(url, timeout=30000)
        html = response.text()
        match = re.search(r'<script type="application/ld\+json">(\{.*?\})</script>', html)
        if match:
            import json

            data = json.loads(match.group(1))
            if data.get("description"):
                row["description"] = str(data["description"]).strip()
            images = data.get("image") or []
            if isinstance(images, str):
                images = [images]
            if images:
                row["image_url"] = images[0]
            brand = data.get("brand")
            if isinstance(brand, dict) and brand.get("name"):
                row["brand"] = brand["name"]
            category = data.get("category") or ""
            if " > " in category:
                parts = [part.strip() for part in category.split(">")]
                row["category"] = parts[0]
                if len(parts) > 1:
                    row["subcategory"] = parts[1]
        if not row["description"]:
            about = re.search(
                r'<section class="desc"><h2>About this product</h2><p>([\s\S]*?)</p>',
                html,
                flags=re.I,
            )
            if about:
                row["description"] = strip_tags(about.group(1))
        if not row["description"]:
            meta = re.search(r'<meta name="description" content="([^"]+)"', html, flags=re.I)
            if meta:
                row["description"] = strip_tags(meta.group(1))
    except Exception as exc:
        row["description"] = row["description"] or f"[enrichment failed: {exc}]"
    return row


def write_csv(products: dict[str, dict]) -> None:
    with OUT.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=FIELDS)
        writer.writeheader()
        for row in sorted(
            products.values(),
            key=lambda r: (r["category"], r["subcategory"], r["name"], r["id"]),
        ):
            writer.writerow(row)


def main() -> None:
    products: dict[str, dict] = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            user_agent=(
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            ),
            locale="en-GB",
        )
        page = context.new_page()
        shop_urls = load_shop_urls(page)
        print(f"Found {len(shop_urls)} shop category URLs", flush=True)

        for i, url in enumerate(shop_urls, 1):
            try:
                page.goto(url, wait_until="domcontentloaded", timeout=45000)
                for _ in range(12):
                    more = page.locator(
                        "button:has-text('Show more'), a:has-text('Show more'), button:has-text('Load more')"
                    )
                    if more.count() == 0:
                        break
                    try:
                        more.first.click(timeout=1500)
                        page.wait_for_timeout(400)
                    except Exception:
                        break
                for _ in range(6):
                    page.mouse.wheel(0, 2200)
                    page.wait_for_timeout(120)

                cards = page.locator("article.pc")
                count = cards.count()
                added = 0
                for idx in range(count):
                    row = parse_card(cards.nth(idx), url)
                    if not row:
                        continue
                    key = row["product_url"] or row["id"] or row["name"]
                    if key and key not in products:
                        products[key] = row
                        added += 1
                print(
                    f"[{i}/{len(shop_urls)}] {url} -> {count} cards, +{added} new (total {len(products)})",
                    flush=True,
                )
            except Exception as exc:
                print(f"[{i}/{len(shop_urls)}] FAIL {url}: {exc}", flush=True)
            time.sleep(0.05)

        write_csv(products)
        print(f"Wrote listing CSV with {len(products)} products to {OUT}", flush=True)

        items = list(products.values())
        print(f"Enriching descriptions for {len(items)} products…", flush=True)
        for i, row in enumerate(items, 1):
            enrich_with_request(context.request, row)
            if i % 50 == 0 or i == len(items):
                write_csv(products)
                print(f"  enriched {i}/{len(items)}", flush=True)
            time.sleep(0.02)

        browser.close()

    write_csv(products)
    print(f"Done. {len(products)} products in {OUT}", flush=True)


if __name__ == "__main__":
    main()
