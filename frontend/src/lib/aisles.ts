export const aisleOrder = [
  "Frozen",
  "Packaging",
  "Beverages",
  "Spices",
  "Rice",
  "Flour",
  "Oil & Ghee",
  "Sauces",
  "Chinese",
  "Tinned",
  "Dairy",
  "Appetizers",
];

export function aisleSlug(category: string) {
  return `aisle-${category
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;
}

export function orderCategories(present: Iterable<string>) {
  const set = new Set(present);
  const ordered = aisleOrder.filter((item) => set.has(item));
  const extra = [...set].filter((item) => !aisleOrder.includes(item)).sort();
  return [...ordered, ...extra];
}
