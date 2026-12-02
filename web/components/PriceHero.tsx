import { TrendingUp, TrendingDown } from "lucide-react";
import type { Valuation } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { ConfidenceBadge } from "./ConfidenceBadge";

export function PriceHero({ valuation }: { valuation: Valuation }) {
  const hasValue = valuation.median_price !== null;
  const change = valuation.retail_change_pct;
  const changePositive = change !== null && change > 0;

  return (
    <div className="rounded-2xl bg-sky-stage border border-warm-200 p-6 sm:p-7">
      <p className="text-[13px] font-semibold text-warm-600">
        90-day median resale value
      </p>

      <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <p
          className="font-serif font-semibold tracking-[-0.03em] text-warm-900 tabular-nums leading-none"
          style={{ fontSize: "clamp(2.5rem, 5vw, 3.5rem)" }}
        >
          {hasValue ? formatPrice(valuation.median_price) : "Not enough data"}
        </p>

        {change !== null && valuation.retail_price !== null && (
          <p
            className={`inline-flex items-center gap-1 text-[15px] font-semibold tabular-nums ${
              changePositive ? "text-moss" : "text-coral"
            }`}
          >
            {changePositive ? (
              <TrendingUp className="h-4 w-4" />
            ) : (
              <TrendingDown className="h-4 w-4" />
            )}
            {changePositive ? "+" : ""}
            {change.toFixed(0)}% vs {formatPrice(valuation.retail_price)} retail
          </p>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-warm-300/60 flex flex-wrap items-center justify-between gap-2 text-[13px] text-warm-700">
        <ConfidenceBadge
          confidence={valuation.confidence}
          saleCount={valuation.sale_count}
          variant="light"
        />
        {valuation.last_updated && (
          <span className="tabular-nums">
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
