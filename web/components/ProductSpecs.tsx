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
    label: "Edition status",
    value: product.is_retired ? "Retired edition" : "Active / in production",
  });

  return (
    <div>
      <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900 mb-4">
        Edition specifications
      </h2>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 rounded-2xl bg-white border border-warm-200 px-6 py-5 card-elevated">
        {rows.map((r) => (
          <div key={r.label} className="flex flex-col">
            <dt className="text-[13px] font-medium text-warm-700">{r.label}</dt>
            <dd
              className={`text-[15px] mt-0.5 tabular-nums ${
                r.label === "Edition status" && product.is_retired
                  ? "text-coral font-semibold"
                  : r.label === "Edition status"
                    ? "text-moss font-semibold"
                    : "text-warm-900 font-medium"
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
