import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
      <h3 className="font-serif text-lg font-semibold text-warm-900 mb-3">
        Other Sizes & Variants
      </h3>
      <ul className="rounded-card bg-white border border-warm-200/90 overflow-hidden divide-y divide-warm-100 card-elevated">
        {variants.map((v) => {
          const isCurrent = v.sku === currentSku;
          return (
            <li key={v.sku}>
              <Link
                href={`/product/${v.sku}`}
                className={`group flex items-center justify-between px-5 py-3.5 transition-colors ${
                  isCurrent ? "bg-warm-100/80" : "hover:bg-warm-50"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-sm font-medium text-warm-900 truncate group-hover:text-warm-600 transition-colors">
                    {v.size ?? v.name}
                  </span>
                  <span className="font-mono text-[11px] text-warm-600/80">
                    {v.sku}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-sm flex-shrink-0">
                  {v.median_price !== null ? (
                    <span className="font-mono font-semibold text-warm-900 tabular-nums">
                      {formatPrice(v.median_price)}
                    </span>
                  ) : (
                    <span className="text-warm-400">—</span>
                  )}
                  {v.sale_count !== null && v.sale_count > 0 && (
                    <span className="text-xs text-warm-700/80">
                      {v.sale_count} sales
                    </span>
                  )}
                  <ArrowUpRight className="h-3.5 w-3.5 text-warm-400 group-hover:text-warm-700 transition-colors" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
