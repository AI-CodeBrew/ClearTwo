import type { Product } from "./types";

export type ProductFaq = { q: string; a: string };
export type ProductReview = {
  name: string;
  role: string;
  rating: number;
  date: string;
  body: string;
};

const categoryBlurb: Record<string, string> = {
  Appetizers:
    "Built for the fryer and the share platter — consistent breading, even cook times, and portion packs that keep the pass moving on busy nights.",
  Beverages:
    "Case-packed drinks for the fridge and delivery bag. Reliable pack counts, clear unit pricing, and stock that turns week after week.",
  Rice:
    "Kitchen sacks sized for volume service. Grain that cooks evenly for biryani, pilau, and rice bowls without waste on the pass.",
  Spices:
    "Catering blends and powders for curry houses and takeaways — strong aroma, steady colour, and packs that last across multiple prep days.",
  Flour:
    "Everyday bakery and batter flours for chapatti, pakora, and binding. Soft handling with predictable results under pressure.",
  "Oil & Ghee":
    "Oils and fats for tadka, frying, and finishing. Strong flavour where you need it, clean packing for the dry store.",
  Sauces:
    "Ready bases and finishing sauces for burgers, wings, and curry lines. Open, portion, and plate without slowing the ticket.",
  Chinese:
    "Core Chinese-kitchen staples for stir-fry, marinades, and sauces — pantry lines that support a full takeaway menu.",
  Frozen:
    "Frozen appetisers and proteins ready for the fryer. Stable quality from freezer to plate with clear case sizes.",
  Packaging:
    "Boxes, trays, and cups sized for takeaway and delivery. Sturdy enough for hot food, stacked for a busy packing bench.",
  Tinned:
    "Shelf-stable bases for sauces, curries, and sides. Open-and-use pantry stock that keeps prep simple.",
  Dairy:
    "Chilled dairy lines for kitchens that need consistent quality across breakfast, baking, and sauce work.",
};

const categoryHighlights: Record<string, string[]> = {
  Appetizers: ["Fryer ready", "Even breading", "Share-plate portions", "Trade case packs"],
  Beverages: ["Case pricing shown", "Fridge-friendly packs", "Unit cost clear", "High turn SKUs"],
  Rice: ["Kitchen sack sizes", "Even cook grain", "Biryani & pilau ready", "Low waste packs"],
  Spices: ["Strong aroma", "Catering jars", "Colour-stable blends", "Prep-day lasting"],
  Flour: ["Soft handling", "Batter & dough ready", "Consistent mill", "High-volume bags"],
  "Oil & Ghee": ["Kitchen finish oils", "Tadka & fry ready", "Sealed trade packs", "Strong flavour"],
  Sauces: ["Open & plate", "Burger & wing ready", "Stable fridge life", "Clear case sizes"],
  Chinese: ["Stir-fry staple", "Marinade strength", "Takeaway pantry", "Reliable restock"],
  Frozen: ["Fryer ready", "Freezer stable", "Portion controlled", "Busy-service packs"],
  Packaging: ["Delivery sturdy", "Hot-food safe", "Bench-ready stacks", "Standard sizes"],
  Tinned: ["Open & use", "Shelf stable", "Sauce & curry base", "Pantry staple"],
  Dairy: ["Chilled quality", "Kitchen consistent", "Sauce & bake ready", "Trade packs"],
};

const tradeNames = [
  ["Amira Khan", "Takeaway owner"],
  ["James Okafor", "Kitchen manager"],
  ["Priya Shah", "Catering buyer"],
  ["Daniel Reid", "Head chef"],
  ["Sara Malik", "Ops manager"],
  ["Chris Doyle", "Franchise buyer"],
];

function hashSeed(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

function pick<T>(list: T[], seed: number, offset = 0) {
  return list[(seed + offset) % list.length];
}

export function productStory(product: Product) {
  const base = product.description?.trim() || `${product.name} supplied for trade catering.`;
  const categoryLine =
    categoryBlurb[product.category] ||
    "Trade-ready catering stock from Gig Food Service — case priced for kitchens, takeaways, and events.";
  const packLine = product.pack
    ? `Supplied as ${product.pack}${product.unit ? ` (${product.unit})` : ""}.`
    : product.unit
      ? `Priced at ${product.unit}.`
      : "Case price shown online for approved trade accounts.";

  return {
    lead: base,
    body: `${categoryLine} ${packLine} Order online with your Gig Food Service account for delivery on your usual route.`,
    highlights: categoryHighlights[product.category] || [
      "Trade case packs",
      "Case price online",
      "Kitchen ready",
      "Approved accounts",
    ],
  };
}

export function productFaqs(product: Product): ProductFaq[] {
  const pack = product.pack || "case";
  const unit = product.unit ? ` Unit guide: ${product.unit}.` : "";
  const stockLine =
    product.stock > 0
      ? `Yes — ${product.stock} cases showing in stock online right now.`
      : "This line is currently marked sold out online. Ask your account contact for the next drop.";

  const categoryFaq: Record<string, ProductFaq> = {
    Appetizers: {
      q: "How should we cook these?",
      a: "Fry from frozen or chilled as labelled on the case. Keep oil at a steady catering temperature for an even golden finish.",
    },
    Beverages: {
      q: "Are these ready for the fridge?",
      a: "Yes — chill on arrival and rotate by date. Case counts are set for counter and delivery restocks.",
    },
    Rice: {
      q: "Is this suitable for biryani volume?",
      a: "Yes — kitchen sack sizes are chosen for high-volume rice service with even grain and predictable yield.",
    },
    Spices: {
      q: "How long does a catering pack last?",
      a: "Keep sealed and dry. Open jars stay aromatic across multiple prep days when stored away from heat and steam.",
    },
    Flour: {
      q: "Can we use this for batter and dough?",
      a: "Yes — milled for chapatti, batter, and binding work under busy kitchen conditions.",
    },
    "Oil & Ghee": {
      q: "Is this for finishing or frying?",
      a: "Use as directed for tadka, frying, or finishing. Store sealed and upright in the dry store.",
    },
    Sauces: {
      q: "Do we need to dilute this?",
      a: "Most lines are ready to portion. Check the case label for any recommended thinning on paste-style products.",
    },
    Chinese: {
      q: "Will this work in a stir-fry base?",
      a: "Yes — pantry strength for marinades and wok sauces on a takeaway Chinese line.",
    },
    Frozen: {
      q: "Can we fry straight from frozen?",
      a: "Most frozen lines are fryer-ready from frozen. Follow the case cook guidance for time and temperature.",
    },
    Packaging: {
      q: "Are these sturdy enough for delivery?",
      a: "Yes — sized and boarded for hot takeaway and courier runs. Stack flat on the packing bench.",
    },
    Tinned: {
      q: "Are these ready for sauce bases?",
      a: "Open, drain if needed, and cook through. Built as a shelf-stable base for curry and sauce prep.",
    },
  };

  return [
    {
      q: "What pack size am I ordering?",
      a: `You are ordering ${product.name} as ${pack}.${unit} The price shown is the case price for approved trade accounts.`,
    },
    {
      q: "Is this in stock for delivery?",
      a: stockLine,
    },
    categoryFaq[product.category] || {
      q: "Who can order this line?",
      a: "Gig Food Service supplies approved trade accounts — kitchens, takeaways, caterers, and hospitality buyers.",
    },
    {
      q: "Can I reorder the same SKU next week?",
      a: "Yes. Keep this product page bookmarked or search by name in the catalog. Case pricing stays visible once you are signed in.",
    },
    {
      q: "What if I need a larger drop?",
      a: "Add multiple cases to basket, or contact enquires@gigltd.uk for route capacity and standing orders.",
    },
  ];
}

export function productReviews(product: Product): ProductReview[] {
  const seed = hashSeed(product.id);
  const ratingBase = 4 + (seed % 2); // 4 or 5
  const bodies = [
    `${product.name} has been steady for us — pack size ${product.pack || "is right"} and the case price is easy to work into food cost.`,
    `We run this every week in ${product.category.toLowerCase()}. Quality is consistent and restocking through Gig is straightforward.`,
    `Good trade line. Guests notice the finish, and the kitchen likes that ${product.pack || "the case"} lands ready to use.`,
    `Switched to this SKU last month. Better yield than our previous supplier and clearer unit pricing on the site.`,
  ];

  return [0, 1, 2].map((offset) => {
    const person = pick(tradeNames, seed, offset);
    const rating = offset === 1 && ratingBase === 5 ? 4 : ratingBase;
    return {
      name: person[0],
      role: person[1],
      rating,
      date: ["Jan 2026", "Nov 2025", "Sep 2025", "Aug 2025"][(seed + offset) % 4],
      body: pick(bodies, seed, offset),
    };
  });
}

export function productSpecs(product: Product) {
  return [
    { label: "Category", value: product.category },
    { label: "Pack", value: product.pack || "Case" },
    { label: "Unit guide", value: product.unit || "Case priced" },
    { label: "Availability", value: product.stock > 0 ? `${product.stock} cases in stock` : "Sold out" },
    { label: "Account", value: "Approved trade customers" },
    { label: "SKU", value: product.id },
  ];
}
