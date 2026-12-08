#!/usr/bin/env python3
"""Build ClearTwo catalog seed + local product images."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
IMG_DIR = ROOT / "frontend" / "public" / "products"
SEED_PATH = Path(__file__).resolve().parents[1] / "app" / "seed_products.json"

TONES = {
    "Frozen": ("#dce8e2", "#234237"),
    "Packaging": ("#ebe4d8", "#5c5348"),
    "Beverages": ("#d9e7ef", "#234237"),
    "Spices": ("#f0ddd6", "#a33b24"),
    "Rice": ("#efe6d2", "#5c5348"),
    "Flour": ("#f2ebe0", "#5c5348"),
    "Oil & Ghee": ("#efe2c8", "#8a6a3b"),
    "Sauces": ("#edd8d0", "#7a3a2a"),
    "Tinned": ("#e5e2db", "#221e1a"),
    "Dairy": ("#f3efe7", "#5c5348"),
    "Appetizers": ("#e4ebe4", "#234237"),
    "Chinese": ("#e8ddd4", "#7a3a2a"),
}

PRODUCTS = [
    ("jalapeno-bites", "Jalapeño Cream Cheese Bites", "Appetizers", "20 x 15g", 11.80, "59p each", 28, True, "Crisp battered jalapeño bites with a soft cream cheese centre for starters and sharing plates."),
    ("mozzarella-sticks", "Mozzarella Sticks", "Appetizers", "1kg bag", 9.40, "", 32, False, "Golden breaded mozzarella sticks, ready for the fryer."),
    ("onion-rings", "Crispy Onion Rings", "Appetizers", "1kg bag", 8.60, "", 30, False, "Crunchy battered onion rings for sides and burgers."),
    ("cola-cans", "Cola Cans", "Beverages", "24 x 330ml", 9.60, "40p each", 60, True, "Chilled cola by the case for the drinks fridge."),
    ("lemonade-cans", "Lemonade Cans", "Beverages", "24 x 330ml", 8.40, "35p each", 48, False, "Sparkling lemonade for counters and deliveries."),
    ("mango-juice", "Mango Juice", "Beverages", "12 x 1 litre", 14.40, "£1.20 each", 20, False, "Thick mango juice for lassi, desserts and mocktails."),
    ("still-water", "Still Water", "Beverages", "24 x 500ml", 6.00, "25p each", 80, False, "Still water for counters, tables and delivery bags."),
    ("ginger-beer", "Ginger Beer Bottles", "Beverages", "24 x 330ml", 12.00, "50p each", 24, False, "Spiced ginger beer in glass bottles."),
    ("basmati-20", "Extra Long Basmati", "Rice", "20kg sack", 31.50, "£1.58 / kg", 48, True, "Aged basmati for biryani and pilau, packed for the kitchen."),
    ("sella-20", "Steam Sella Rice", "Rice", "20kg sack", 27.00, "£1.35 / kg", 36, False, "Firm sella rice that holds its shape on the pass."),
    ("jasmine-10", "Jasmine Rice", "Rice", "10kg sack", 16.50, "£1.65 / kg", 24, False, "Fragrant long grain for stir-fry and rice bowls."),
    ("biryani-masala", "Biryani Masala", "Spices", "12 x 60g", 11.40, "95p each", 40, False, "A warm blend for chicken and lamb biryani."),
    ("garam-masala", "Garam Masala", "Spices", "12 x 100g", 14.40, "£1.20 each", 30, False, "Ground spice mix for the end of a curry."),
    ("chilli-powder", "Hot Chilli Powder", "Spices", "6 x 400g", 18.00, "£3.00 each", 22, False, "Catering chilli for marinades and sauces."),
    ("turmeric", "Turmeric Powder", "Spices", "6 x 400g", 15.60, "£2.60 each", 22, False, "Bright turmeric for everyday curries."),
    ("cumin-seed", "Cumin Seeds", "Spices", "6 x 400g", 16.80, "£2.80 each", 18, False, "Whole cumin for tadka and rice."),
    ("chapatti-25", "Chapatti Flour", "Flour", "25kg sack", 14.50, "58p / kg", 30, False, "Soft chapatti flour for tandoor and tawa."),
    ("plain-16", "Plain Flour", "Flour", "16kg sack", 9.80, "61p / kg", 20, False, "General plain flour for batter and binding."),
    ("breadcrumbs", "Golden Breadcrumbs", "Flour", "6 x 2kg", 16.80, "£2.80 each", 18, False, "Crunchy crumbs for chicken and fish."),
    ("gram-flour", "Gram Flour", "Flour", "10kg sack", 12.50, "£1.25 / kg", 16, False, "Fine besan for pakora and batters."),
    ("veg-ghee", "Vegetable Ghee", "Oil & Ghee", "6 x 2kg", 42.00, "£7.00 each", 16, False, "Neutral ghee for rice and sweets."),
    ("sunflower-20", "Sunflower Oil", "Oil & Ghee", "20 litre", 28.00, "£1.40 / litre", 14, True, "High-smoke oil for the fryer and the pan."),
    ("mustard-oil", "Mustard Oil", "Oil & Ghee", "4 x 5 litre", 36.00, "£9.00 each", 10, False, "Pungent oil for pickles and tadka."),
    ("garlic-mayo", "Garlic Mayonnaise", "Sauces", "6 x 1 litre", 13.20, "£2.20 each", 28, False, "Smooth garlic mayo for burgers and chips."),
    ("chilli-sauce", "Sweet Chilli Sauce", "Sauces", "6 x 2.2kg", 21.00, "£3.50 each", 18, False, "A bright chilli sauce for wings and starters."),
    ("tikka-paste", "Tikka Paste", "Sauces", "2 x 2.2kg", 19.80, "£9.90 each", 16, False, "Concentrated tikka paste for the curry base."),
    ("mango-pickle", "Mango Pickle", "Sauces", "6 x 1kg", 15.00, "£2.50 each", 12, False, "Sharp mango pickle for the side plate."),
    ("soy-sauce", "Dark Soy Sauce", "Chinese", "6 x 1.9 litre", 18.60, "£3.10 each", 20, False, "Rich soy for stir-fry and marinades."),
    ("chow-mein-noodles", "Chow Mein Noodles", "Chinese", "6 x 500g", 14.40, "£2.40 each", 18, False, "Dried egg noodles for takeaway chow mein."),
    ("straight-cut-chips", "Straight Cut Chips", "Frozen", "4 x 2.5kg", 11.50, "£2.88 each", 40, True, "Frozen chips for a busy fryer."),
    ("breaded-chicken", "Breaded Chicken Fillet", "Frozen", "2 x 2kg", 18.40, "£9.20 each", 26, False, "Ready-to-fry fillets for burgers and wraps."),
    ("popcorn-chicken", "Popcorn Chicken", "Frozen", "6 x 1kg", 22.80, "£3.80 each", 20, False, "Bite-size breaded chicken."),
    ("veg-samosa", "Vegetable Samosa", "Frozen", "4 x 20 pcs", 16.00, "£4.00 each", 18, False, "Crisp vegetable samosas, ready to fry."),
    ("pizza-box-10", "10 Inch Pizza Box", "Packaging", "90 pcs", 13.50, "15p each", 50, False, "Plain corrugated boxes for 10 inch pizzas."),
    ("pizza-box-12", "12 Inch Pizza Box", "Packaging", "50 pcs", 11.00, "22p each", 40, False, "Sturdy boxes for a standard pizza."),
    ("sauce-cups", "2oz Sauce Cups & Lids", "Packaging", "1000 pcs", 16.50, "2p each", 30, False, "Small cups for dips and sauces."),
    ("food-tray", "No.2 Food Tray", "Packaging", "250 pcs", 12.50, "5p each", 24, False, "Foil trays for curries and rice."),
    ("chopped-tomato", "Chopped Tomatoes", "Tinned", "6 x 2.5kg", 9.60, "£1.60 each", 34, False, "Catering tomatoes for sauce and curry."),
    ("chickpeas", "Chickpeas in Brine", "Tinned", "6 x 2.5kg", 10.80, "£1.80 each", 20, False, "Soft chickpeas for chaat and curry."),
    ("cheddar", "Mild Cheddar", "Dairy", "2 x 2.5kg", 22.00, "£11.00 each", 10, False, "Grating cheddar for burgers and jackets."),
]


def esc(text: str) -> str:
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


def write_svg(pid: str, name: str, category: str, pack: str) -> None:
    bg, fg = TONES.get(category, ("#e8ebe6", "#234237"))
    words = name.split()
    line1 = " ".join(words[:2]) if len(words) > 2 else name
    line2 = " ".join(words[2:]) if len(words) > 2 else ""
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <rect width="800" height="800" fill="#fffdf8"/>
  <rect x="80" y="80" width="640" height="640" rx="28" fill="{bg}"/>
  <rect x="160" y="180" width="480" height="360" rx="18" fill="#fffdf8" opacity="0.92"/>
  <text x="400" y="300" text-anchor="middle" font-family="Georgia, serif" font-size="28" fill="{fg}">{esc(category)}</text>
  <text x="400" y="360" text-anchor="middle" font-family="Georgia, serif" font-size="42" fill="{fg}">{esc(line1)}</text>
  <text x="400" y="410" text-anchor="middle" font-family="Georgia, serif" font-size="42" fill="{fg}">{esc(line2)}</text>
  <text x="400" y="480" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="{fg}" opacity="0.7">{esc(pack)}</text>
  <text x="400" y="660" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" letter-spacing="4" fill="{fg}" opacity="0.55">CLEARTWO</text>
</svg>
"""
    (IMG_DIR / f"{pid}.svg").write_text(svg)


def main() -> None:
    assert len(PRODUCTS) == 40, len(PRODUCTS)
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    seed = []
    for pid, name, category, pack, price, unit, stock, featured, description in PRODUCTS:
        write_svg(pid, name, category, pack)
        seed.append(
            {
                "id": pid,
                "name": name,
                "pack": pack,
                "unit": unit,
                "description": description,
                "price": price,
                "category": category,
                "stock": stock,
                "image": f"/products/{pid}.svg",
                "featured": featured,
                "active": True,
            }
        )
    SEED_PATH.write_text(json.dumps(seed, indent=2) + "\n")
    print(f"wrote {len(seed)} products to {SEED_PATH}")
    print(f"images in {IMG_DIR}")


if __name__ == "__main__":
    main()
