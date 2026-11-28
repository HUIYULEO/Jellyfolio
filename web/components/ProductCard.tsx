import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { TrendingItem } from "@/lib/types";
import { formatPrice } from "@/lib/format";

export function ProductCard({
  item,
  rank,
}: {
  item: TrendingItem;
  rank?: number;
}) {
  const hasPrice = item.median_price !== null;
  const hasGain = item.appreciation_pct !== null && item.appreciation_pct > 0;

  return (
    <Link
      href={`/product/${item.sku}`}
      className="group relative flex flex-col rounded-card bg-white border border-warm-200/90 p-3.5 card-elevated card-elevated-hover hover:border-warm-400"
    >
      {/* Matted photo frame */}
      <div className="relative aspect-[4/3] rounded-[14px] bg-warm-100/80 mb-3.5 overflow-hidden border border-warm-200/60">
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 90vw"
            className="object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center font-serif text-sm text-warm-400">
            No image
          </div>
        )}

        {/* Top-left badges: rank or retired */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          {rank !== undefined && (
            <span className="font-mono text-[10px] font-semibold bg-warm-900/90 text-warm-50 px-2 py-0.5 rounded-full backdrop-blur-sm">
              #{rank}
            </span>
          )}
          {item.is_retired && (
            <span className="font-mono text-[10px] font-medium uppercase tracking-wider bg-coral-soft/95 text-coral border border-coral/20 px-2 py-0.5 rounded-full backdrop-blur-sm">
              Retired
            </span>
          )}
        </div>

        {/* Top-right appreciation pill */}
        {hasGain && (
          <span className="absolute top-2.5 right-2.5 font-mono text-[11px] font-semibold bg-moss-soft/95 text-moss border border-moss/20 px-2 py-0.5 rounded-full backdrop-blur-sm">
            +{Math.round(item.appreciation_pct as number)}%
          </span>
        )}
      </div>

      {/* Info & pricing */}
      <div className="flex-1 flex flex-col px-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-serif text-[15px] leading-snug font-medium text-warm-900 line-clamp-1 group-hover:text-warm-600 transition-colors">
            {item.name}
          </h3>
          <ArrowUpRight className="h-4 w-4 text-warm-400 flex-shrink-0 opacity-0 -translate-x-1 translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-200" />
        </div>

        <p className="mt-0.5 text-xs text-warm-700/80 truncate">
          {item.size ? item.size : item.sku}
          {item.sale_count ? ` · ${item.sale_count} recent sales` : ""}
        </p>

        <div className="mt-3 pt-2.5 border-t border-warm-100 flex items-baseline justify-between gap-2">
          <span className="text-[11px] uppercase tracking-wider text-warm-700/75 font-medium">
            {hasPrice ? "Est. Value" : "Market Data"}
          </span>
          <span
            className={`font-mono text-base font-semibold tabular-nums ${
              hasPrice ? "text-warm-900" : "text-warm-400 text-xs font-normal"
            }`}
          >
            {hasPrice ? formatPrice(item.median_price) : "Pending"}
          </span>
        </div>
      </div>
    </Link>
  );
}
