"use client";

import { useState } from "react";
import { Flame, TrendingUp, Crown } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import type { TrendingItem } from "@/lib/types";

type TabKey = "price" | "appreciation" | "sales";

const TABS: {
  key: TabKey;
  label: string;
  subtitle: string;
  icon: typeof Crown;
}[] = [
  {
    key: "price",
    label: "Most Valuable",
    subtitle: "Highest 90-day median online market resale prices",
    icon: Crown,
  },
  {
    key: "appreciation",
    label: "Top Gainers",
    subtitle: "Biggest percentage surge above original retail",
    icon: TrendingUp,
  },
  {
    key: "sales",
    label: "Most Traded",
    subtitle: "Highest collector demand by recent sales volume",
    icon: Flame,
  },
];

export function TrendingSpotlight({
  byPrice,
  byAppreciation,
  bySales,
}: {
  byPrice: TrendingItem[];
  byAppreciation: TrendingItem[];
  bySales: TrendingItem[];
}) {
  const [active, setActive] = useState<TabKey>("price");

  const dataMap: Record<TabKey, TrendingItem[]> = {
    price: byPrice,
    appreciation: byAppreciation,
    sales: bySales,
  };

  const activeTab = TABS.find((t) => t.key === active) ?? TABS[0];
  const items = dataMap[active] ?? [];

  if (byPrice.length === 0 && byAppreciation.length === 0 && bySales.length === 0) {
    return null;
  }

  return (
    <section className="mt-16 px-6 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-warm-600">
            Market Pulse
          </p>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-warm-900">
            Trending on the Secondary Market
          </h2>
          <p className="mt-1 text-sm text-warm-700">{activeTab.subtitle}</p>
        </div>

        <div
          role="tablist"
          aria-label="Market spotlight rankings"
          className="inline-flex p-1 rounded-full bg-warm-100 border border-warm-200 self-start md:self-auto"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.key === active;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActive(tab.key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
                  isActive
                    ? "bg-warm-900 text-warm-50 shadow-sm"
                    : "text-warm-700 hover:text-warm-900"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.slice(0, 6).map((item, idx) => (
          <ProductCard key={`${active}-${item.sku}`} item={item} rank={idx + 1} />
        ))}
      </div>
    </section>
  );
}
