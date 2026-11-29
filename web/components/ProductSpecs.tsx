import type { Product } from "@/lib/types";

export function ProductSpecs({ product }: { product: Product }) {
  const rows: { label: string; value: string; mono?: boolean }[] = [];

  rows.push({ label: "SKU", value: product.sku, mono: true });

  if (product.size) {
    rows.push({
      label: "Size",
      value: product.dimensions
        ? `${product.size} (${product.dimensions})`
        : product.size,
    });
  }
  if (product.color) rows.push({ label: "Color", value: product.color });
  if (product.material)
    rows.push({ label: "Material", value: product.material });
  if (product.eye_type)
    rows.push({ label: "Eye Type", value: product.eye_type });
  rows.push({
    label: "Status",
    value: product.is_retired ? "Retired Edition" : "Active / In Production",
  });

  return (
    <div>
      <h3 className="font-serif text-lg font-semibold text-warm-900 mb-3">
        Edition Specifications
      </h3>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 rounded-card bg-white border border-warm-200/90 px-6 py-5 card-elevated">
        {rows.map((r) => (
          <div key={r.label} className="flex flex-col">
            <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-warm-600">
              {r.label}
            </dt>
            <dd
              className={`text-sm mt-1 ${r.mono ? "font-mono" : ""} ${
                r.label === "Status" && product.is_retired
                  ? "text-coral font-medium"
                  : r.label === "Status"
                    ? "text-moss font-medium"
                    : "text-warm-900"
              }`}
            >
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
