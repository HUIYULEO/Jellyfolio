import type { Sale } from "@/lib/types";
import { formatPrice, formatShortDate } from "@/lib/format";

function conditionStyle(condition: string | null) {
  if (!condition) return "bg-warm-200 text-warm-700";
  const c = condition.toLowerCase();
  if (c === "new" || c === "nwt" || c === "bnwt")
    return "bg-moss/10 text-moss";
  return "bg-warm-200 text-warm-700";
}

export function RecentSales({ sales }: { sales: Sale[] }) {
  if (!sales || sales.length === 0) {
    return (
      <div>
        <h3 className="text-sm font-medium text-warm-900 mb-3">Recent sales</h3>
        <p className="text-warm-700 text-sm rounded-card bg-white border border-warm-200 px-5 py-5">
          No recent sales tracked yet.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-warm-900 mb-3">Recent sales</h3>
      <ul className="rounded-card bg-white border border-warm-200 overflow-hidden divide-y divide-warm-200">
        {sales.map((s) => (
          <li
            key={s.item_id}
            className="flex items-center justify-between gap-3 px-5 py-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-warm-900 font-medium tabular-nums">
                {formatPrice(s.sold_price)}
              </span>
              {s.condition && (
                <span
                  className={`text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-badge ${conditionStyle(
                    s.condition
                  )}`}
                >
                  {s.condition}
                </span>
              )}
            </div>
            <span className="text-xs text-warm-700">{formatShortDate(s.ended_at)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
