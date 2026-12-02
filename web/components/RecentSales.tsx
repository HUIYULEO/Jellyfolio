import { ExternalLink } from "lucide-react";
import type { Sale } from "@/lib/types";
import { formatPrice, formatShortDate } from "@/lib/format";

function conditionStyle(condition: string | null) {
  if (!condition) return "bg-warm-100 text-warm-700";
  const c = condition.toLowerCase();
  if (c === "new" || c === "nwt" || c === "bnwt") {
    return "bg-moss-soft text-moss";
  }
  return "bg-warm-100 text-warm-700";
}

export function RecentSales({ sales }: { sales: Sale[] }) {
  if (!sales || sales.length === 0) {
    return (
      <div>
        <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900 mb-4">
          Recent verified sales
        </h2>
        <p className="text-warm-700 text-[15px] rounded-2xl bg-white border border-warm-200 px-5 py-6 card-elevated">
          No recent verified online market sales tracked yet.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
          Recent verified sales
        </h2>
        <span className="text-[13px] text-warm-700 tabular-nums">
          Latest {sales.length} sales
        </span>
      </div>
      <ul className="rounded-2xl bg-white border border-warm-200 overflow-hidden divide-y divide-warm-100 card-elevated">
        {sales.map((s) => {
          const rowContent = (
            <>
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-[15px] text-warm-900 font-semibold tabular-nums flex-shrink-0 w-16">
                  {formatPrice(s.sold_price)}
                </span>
                {s.condition && (
                  <span
                    className={`text-[13px] font-medium px-2 py-0.5 rounded-md flex-shrink-0 ${conditionStyle(
                      s.condition,
                    )}`}
                  >
                    {s.condition}
                  </span>
                )}
                {s.title && (
                  <span className="hidden sm:inline text-[13px] text-warm-700 truncate">
                    {s.title}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[13px] text-warm-700 tabular-nums">
                  {formatShortDate(s.ended_at)}
                </span>
                {s.url && (
                  <ExternalLink className="h-3.5 w-3.5 text-warm-400 group-hover:text-warm-900 transition-colors duration-150" />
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
                  className="group flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-warm-50 transition-colors duration-150"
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
