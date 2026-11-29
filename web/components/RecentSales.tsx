import { ExternalLink } from "lucide-react";
import type { Sale } from "@/lib/types";
import { formatPrice, formatShortDate } from "@/lib/format";

function conditionStyle(condition: string | null) {
  if (!condition) return "bg-warm-100 text-warm-700 border-warm-200";
  const c = condition.toLowerCase();
  if (c === "new" || c === "nwt" || c === "bnwt")
    return "bg-moss-soft text-moss border-moss/20";
  return "bg-warm-100 text-warm-700 border-warm-200";
}

export function RecentSales({ sales }: { sales: Sale[] }) {
  if (!sales || sales.length === 0) {
    return (
      <div>
        <h3 className="font-serif text-lg font-semibold text-warm-900 mb-3">
          Recent Sales
        </h3>
        <p className="text-warm-700 text-sm rounded-card bg-white border border-warm-200/90 px-5 py-6 card-elevated">
          No recent verified online market sales tracked yet.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-baseline justify-between mb-3">
        <h3 className="font-serif text-lg font-semibold text-warm-900">
          Recent Verified Sales
        </h3>
        <span className="font-mono text-[11px] text-warm-600">
          Latest {sales.length} online sales
        </span>
      </div>
      <ul className="rounded-card bg-white border border-warm-200/90 overflow-hidden divide-y divide-warm-100 card-elevated">
        {sales.map((s) => {
          const rowContent = (
            <>
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-sm text-warm-900 font-semibold tabular-nums flex-shrink-0 w-16">
                  {formatPrice(s.sold_price)}
                </span>
                {s.condition && (
                  <span
                    className={`font-mono text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full border flex-shrink-0 ${conditionStyle(
                      s.condition,
                    )}`}
                  >
                    {s.condition}
                  </span>
                )}
                {s.title && (
                  <span className="hidden sm:inline text-xs text-warm-700 truncate">
                    {s.title}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="font-mono text-xs text-warm-700/80">
                  {formatShortDate(s.ended_at)}
                </span>
                {s.url && (
                  <ExternalLink className="h-3.5 w-3.5 text-warm-400 group-hover:text-warm-700 transition-colors" />
                )}
              </div>
            </>
          );

          return (
            <li key={s.item_id}>
              {s.url ? (
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-warm-50 transition-colors"
                >
                  {rowContent}
                </a>
              ) : (
                <div className="flex items-center justify-between gap-3 px-5 py-3.5">
                  {rowContent}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
