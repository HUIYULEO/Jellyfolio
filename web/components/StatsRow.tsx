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
    <div className="grid grid-cols-3 gap-3">
      <Stat
        label="NWT median"
        value={formatPrice(valuation.nwt_median)}
        sub={
          valuation.nwt_count
            ? `${valuation.nwt_count} sales`
            : "no NWT sales"
        }
      />
      <Stat label="Price range" value={range} sub="last 90 days" />
      <Stat
        label="Retail"
        value={formatPrice(product.retail_price)}
        sub={product.retail_price ? "MSRP" : "unknown"}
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
    <div className="rounded-card bg-white border border-warm-200 px-4 py-4 text-center">
      <p className="text-[11px] uppercase tracking-wider text-warm-700">
        {label}
      </p>
      <p className="mt-1.5 text-lg font-medium text-warm-900 tabular-nums">
        {value}
      </p>
      <p className="text-[11px] text-warm-400 mt-0.5">{sub}</p>
    </div>
  );
}
