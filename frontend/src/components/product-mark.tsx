const tones: Record<string, { bg: string; fg: string }> = {
  Frozen: { bg: "#dce8e2", fg: "#234237" },
  Packaging: { bg: "#ebe4d8", fg: "#5c5348" },
  Beverages: { bg: "#d9e7ef", fg: "#234237" },
  Spices: { bg: "#f0ddd6", fg: "#a33b24" },
  Rice: { bg: "#efe6d2", fg: "#5c5348" },
  Flour: { bg: "#f2ebe0", fg: "#5c5348" },
  "Oil & Ghee": { bg: "#efe2c8", fg: "#8a6a3b" },
  Sauces: { bg: "#edd8d0", fg: "#7a3a2a" },
  Tinned: { bg: "#e5e2db", fg: "#221e1a" },
  Dairy: { bg: "#f3efe7", fg: "#5c5348" },
  Appetizers: { bg: "#e4ebe4", fg: "#234237" },
  Chinese: { bg: "#e8ddd4", fg: "#7a3a2a" },
};

export function aisleTone(category: string) {
  return tones[category] || { bg: "#e8ebe6", fg: "#234237" };
}

export function ProductMark({
  category,
  name,
  className = "",
}: {
  category: string;
  name: string;
  className?: string;
}) {
  const tone = aisleTone(category);
  return (
    <div className={`flex flex-col justify-end p-4 ${className}`} style={{ background: tone.bg, color: tone.fg }}>
      <span className="text-[11px] uppercase tracking-[0.18em] opacity-80">{category}</span>
      <span className="mt-2 font-serif text-2xl leading-none">{name}</span>
    </div>
  );
}

export function ProductImage({
  product,
  className = "",
}: {
  product: { image?: string; name: string; category: string };
  className?: string;
}) {
  if (product.image) {
    return (
      <div className={`overflow-hidden bg-card ${className}`}>
        <img src={product.image} alt={product.name} className="h-full w-full object-contain p-3" />
      </div>
    );
  }
  return <ProductMark category={product.category} name={product.name} className={className} />;
}
