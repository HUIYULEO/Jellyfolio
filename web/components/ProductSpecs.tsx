import type { Product } from "@/lib/types";

export function ProductSpecs({ product }: { product: Product }) {
  const rows: { label: string; value: string }[] = [];

  rows.push({ label: "SKU", value: product.sku });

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
    rows.push({ label: "Eye type", value: product.eye_type });
  rows.push({
    label: "Status",
    value: product.is_retired ? "Retired" : "In stock",
  });

  return (
    <div>
      <h3 className="text-sm font-medium text-warm-900 mb-3">Details</h3>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 rounded-card bg-white border border-warm-200 px-5 py-5">
        {rows.map((r) => (
          <div key={r.label} className="flex flex-col">
            <dt className="text-[11px] uppercase tracking-wider text-warm-700">
              {r.label}
            </dt>
            <dd
              className={`text-sm mt-0.5 ${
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
