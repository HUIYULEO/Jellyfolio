import { TrendingUp, TrendingDown } from "lucide-react";
import type { Valuation } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { ConfidenceBadge } from "./ConfidenceBadge";

export function PriceHero({ valuation }: { valuation: Valuation }) {
  const hasValue = valuation.median_price !== null;
  const change = valuation.retail_change_pct;
  const changePositive = change !== null && change > 0;

  return (
    <div className="relative overflow-hidden rounded-card bg-gradient-to-br from-warm-100 via-warm-50 to-warm-100/90 border border-warm-200/90 px-8 py-10 text-center card-elevated">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-warm-600">
        Fair Market Value · 90-Day Median
      </p>

      <p className="mt-3 font-serif text-5xl sm:text-6xl font-semibold tracking-tight text-warm-900 tabular-nums">
        {hasValue ? formatPrice(valuation.median_price) : "Not enough data"}
      </p>

      {change !== null && valuation.retail_price !== null && (
        <div className="mt-3 flex justify-center">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-mono font-medium ${
              changePositive
                ? "bg-moss-soft text-moss border border-moss/20"
                : "bg-coral-soft text-coral border border-coral/20"
            }`}
          >
            {changePositive ? (
              <TrendingUp className="h-3.5 w-3.5" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5" />
            )}
            {changePositive ? "+" : ""}
            {change.toFixed(0)}% vs retail ({formatPrice(valuation.retail_price)})
          </span>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <ConfidenceBadge
          confidence={valuation.confidence}
          saleCount={valuation.sale_count}
        />
        {valuation.last_updated && (
          <span className="text-xs text-warm-700/80">
            Updated{" "}
            {new Date(valuation.last_updated).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        )}
      </div>
    </div>
  );
}
