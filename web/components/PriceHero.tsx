import type { Valuation } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { ConfidenceBadge } from "./ConfidenceBadge";

export function PriceHero({ valuation }: { valuation: Valuation }) {
  const hasValue = valuation.median_price !== null;
  const change = valuation.retail_change_pct;
  const changePositive = change !== null && change > 0;

  return (
    <div className="rounded-card bg-warm-100 px-8 py-10 text-center">
      <p className="text-xs uppercase tracking-wider text-warm-700">
        Fair market value
      </p>
      <p className="mt-3 text-4xl sm:text-5xl font-medium text-warm-900 tabular-nums">
        {hasValue ? formatPrice(valuation.median_price) : "Not enough data"}
      </p>

      {change !== null && valuation.retail_price !== null && (
        <p
          className={`mt-2 text-sm font-medium ${
            changePositive ? "text-moss" : "text-coral"
          }`}
        >
          {changePositive ? "+" : ""}
          {change.toFixed(0)}% vs retail ({formatPrice(valuation.retail_price)})
        </p>
      )}

      <div className="mt-5 flex justify-center">
        <ConfidenceBadge
          confidence={valuation.confidence}
          saleCount={valuation.sale_count}
        />
      </div>
    </div>
  );
}
