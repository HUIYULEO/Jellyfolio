import type { Valuation, Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";

export function StatsRow({
  valuation,
  product,
}: {
  valuation: Valuation;
  product: Product;
}) {
  const range =
    valuation.min_price !== null && valuation.max_price !== null
      ? `${formatPrice(valuation.min_price)} – ${formatPrice(valuation.max_price)}`
      : "—";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
      <Stat
        label="NWT Median"
        value={formatPrice(valuation.nwt_median)}
        sub={
          valuation.nwt_count
            ? `${valuation.nwt_count} new-with-tag sale${valuation.nwt_count === 1 ? "" : "s"}`
            : "no NWT sales"
        }
      />
      <Stat label="Price Range" value={range} sub="90-day observed spread" />
      <Stat
        label="Original Retail"
        value={formatPrice(product.retail_price)}
        sub={product.retail_price ? "Manufacturer MSRP" : "MSRP unknown"}
      />
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-card bg-white border border-warm-200/90 px-5 py-4 text-center card-elevated">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-warm-600">
        {label}
      </p>
      <p className="mt-1.5 font-mono text-xl font-semibold text-warm-900 tabular-nums">
        {value}
      </p>
      <p className="text-xs text-warm-700/75 mt-0.5">{sub}</p>
    </div>
  );
}
