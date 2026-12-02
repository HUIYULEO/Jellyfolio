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
      ? `${formatPrice(valuation.min_price)} to ${formatPrice(valuation.max_price)}`
      : "Unavailable";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 rounded-2xl bg-white border border-warm-200 divide-y sm:divide-y-0 sm:divide-x divide-warm-200 card-elevated">
      <Stat
        label="New with tags median"
        value={formatPrice(valuation.nwt_median)}
        sub={
          valuation.nwt_count
            ? `${valuation.nwt_count} new-with-tag sale${valuation.nwt_count === 1 ? "" : "s"}`
            : "No NWT sales recorded"
        }
      />
      <Stat
        label="Observed price range"
        value={range}
        sub="90-day filtered spread"
      />
      <Stat
        label="Original retail"
        value={formatPrice(product.retail_price)}
        sub={product.retail_price ? "Manufacturer MSRP" : "MSRP not recorded"}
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
    <div className="px-5 py-4 text-center">
      <p className="text-[13px] font-medium text-warm-700">{label}</p>
      <p className="mt-1 font-serif text-2xl font-semibold text-warm-900 tabular-nums">
        {value}
      </p>
      <p className="text-[13px] text-warm-700 mt-0.5">{sub}</p>
    </div>
  );
}
