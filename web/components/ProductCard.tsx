import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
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
      className="group flex flex-col rounded-2xl bg-white border border-warm-200/90 p-2.5 card-elevated card-elevated-hover hover:border-warm-300"
    >
      {/* Clean gallery image frame */}
      <div className="relative aspect-square rounded-xl bg-warm-100/70 mb-3 overflow-hidden">
        <ProductImage
          src={item.image_url}
          alt={item.name}
          sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 45vw"
          className="object-contain p-3 transition-transform duration-300 ease-out group-hover:scale-[1.05]"
        />
      </div>

      {/* Typographic hierarchy: 2 crisp steps (15px + 13px) */}
      <div className="flex-1 flex flex-col px-1">
        <div className="flex items-baseline gap-1.5 min-w-0">
          {rank !== undefined && (
            <span className="text-[13px] font-semibold text-warm-400 tabular-nums flex-shrink-0">
              {rank}.
            </span>
          )}
          <h3 className="font-serif text-[15px] leading-snug font-semibold text-warm-900 line-clamp-1 group-hover:text-warm-500 transition-colors duration-150">
            {item.name}
          </h3>
        </div>

        <p className="mt-0.5 text-[13px] text-warm-700 truncate">
          {item.size ? item.size : item.sku}
          {item.is_retired && (
            <span className="text-coral font-medium"> · Retired</span>
          )}
        </p>

        <div className="mt-2.5 pt-2 border-t border-warm-100 flex items-baseline justify-between gap-2">
          <span
            className={`text-[15px] font-semibold tabular-nums ${
              hasPrice ? "text-warm-900" : "text-warm-400 font-normal text-[13px]"
            }`}
          >
            {hasPrice ? formatPrice(item.median_price) : "Pending"}
          </span>

          {hasGain ? (
            <span className="text-[13px] font-semibold text-moss tabular-nums">
              +{Math.round(item.appreciation_pct as number)}%
            </span>
          ) : item.sale_count ? (
            <span className="text-[13px] text-warm-700 tabular-nums">
              {item.sale_count} sales
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
