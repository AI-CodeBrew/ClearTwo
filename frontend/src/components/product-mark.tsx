const tones: Record<string, { bg: string; fg: string }> = {
  Frozen: { bg: "#ffe600", fg: "#111111" },
  Packaging: { bg: "#ffe600", fg: "#111111" },
  Beverages: { bg: "#ffe600", fg: "#111111" },
  Spices: { bg: "#ffe600", fg: "#111111" },
  Rice: { bg: "#ffe600", fg: "#111111" },
  Flour: { bg: "#ffe600", fg: "#111111" },
  "Oil & Ghee": { bg: "#ffe600", fg: "#111111" },
  Sauces: { bg: "#ffe600", fg: "#111111" },
  Tinned: { bg: "#ffe600", fg: "#111111" },
  Dairy: { bg: "#ffe600", fg: "#111111" },
  Appetizers: { bg: "#ffe600", fg: "#111111" },
  Chinese: { bg: "#ffe600", fg: "#111111" },
};

export function aisleTone(category: string) {
  return tones[category] || { bg: "#ffe600", fg: "#111111" };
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
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] opacity-80">{category}</span>
      <span className="mt-2 text-2xl font-black uppercase leading-none">{name}</span>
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
