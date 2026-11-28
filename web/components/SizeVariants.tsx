import Link from "next/link";
import type { Variant } from "@/lib/types";
import { formatPrice } from "@/lib/format";

export function SizeVariants({
  variants,
  currentSku,
}: {
  variants: Variant[];
  currentSku: string;
}) {
  if (!variants || variants.length === 0) return null;

  return (
    <div>
      <h3 className="text-sm font-medium text-warm-900 mb-3">Other sizes</h3>
      <ul className="rounded-card bg-white border border-warm-200 overflow-hidden divide-y divide-warm-200">
        {variants.map((v) => {
          const isCurrent = v.sku === currentSku;
          return (
            <li key={v.sku}>
              <Link
                href={`/product/${v.sku}`}
                className={`flex items-center justify-between px-5 py-3 transition-colors ${
                  isCurrent ? "bg-warm-100" : "hover:bg-warm-50"
                }`}
              >
                <span className="text-sm text-warm-900">
                  {v.size ?? v.name}
                </span>
                <div className="flex items-center gap-3 text-sm">
                  {v.median_price !== null ? (
                    <span className="font-medium text-warm-900 tabular-nums">
                      {formatPrice(v.median_price)}
                    </span>
                  ) : (
                    <span className="text-warm-400">—</span>
                  )}
                  {v.sale_count !== null && v.sale_count > 0 && (
                    <span className="text-xs text-warm-700">
                      {v.sale_count} sales
                    </span>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
