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
      <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900 mb-4">
        Other sizes &amp; variants
      </h2>
      <ul className="rounded-2xl bg-white border border-warm-200 overflow-hidden divide-y divide-warm-100 card-elevated">
        {variants.map((v) => {
          const isCurrent = v.sku === currentSku;
          return (
            <li key={v.sku}>
              <Link
                href={`/product/${v.sku}`}
                className={`group flex items-center justify-between px-5 py-3.5 transition-colors duration-150 ${
                  isCurrent ? "bg-warm-100/80" : "hover:bg-warm-50"
                }`}
              >
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <span className="text-[15px] font-medium text-warm-900 truncate group-hover:text-warm-500 transition-colors duration-150">
                    {v.size ?? v.name}
                  </span>
                  <span className="text-[13px] text-warm-700 tabular-nums">
                    {v.sku}
                  </span>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  {v.median_price !== null ? (
                    <span className="text-[15px] font-semibold text-warm-900 tabular-nums">
                      {formatPrice(v.median_price)}
                    </span>
                  ) : (
                    <span className="text-[13px] text-warm-400">No data</span>
                  )}
                  {v.sale_count !== null && v.sale_count > 0 && (
                    <span className="text-[13px] text-warm-700 tabular-nums">
                      {v.sale_count} sales
                    </span>
                  )}
                  <ArrowUpRight className="h-4 w-4 text-warm-400 group-hover:text-warm-900 transition-colors duration-150" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
