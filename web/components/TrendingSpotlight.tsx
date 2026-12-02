"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Crown, Flame, TrendingUp } from "lucide-react";
import { ProductImage } from "@/components/ProductImage";
import { formatPrice } from "@/lib/format";
import type { TrendingItem } from "@/lib/types";

type TabKey = "price" | "appreciation" | "sales";

const TABS: {
  key: TabKey;
  label: string;
  leadLabel: string;
  subtitle: string;
  icon: typeof Crown;
}[] = [
  {
    key: "price",
    label: "Most valuable",
    leadLabel: "Top valued edition",
    subtitle: "Highest 90-day median resale prices across verified sales.",
    icon: Crown,
  },
  {
    key: "appreciation",
    label: "Top gainers",
    leadLabel: "Highest retail premium",
    subtitle: "Largest percentage appreciation above original retail MSRP.",
    icon: TrendingUp,
  },
  {
    key: "sales",
    label: "Most traded",
    leadLabel: "Most active edition",
    subtitle: "Highest collector turnover by verified 90-day sales volume.",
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
  const lead = items[0];
  const ledger = items.slice(1, 8);

  if (
    byPrice.length === 0 &&
    byAppreciation.length === 0 &&
    bySales.length === 0
  ) {
    return null;
  }

  return (
    <section className="py-16 sm:py-20 px-6 max-w-6xl mx-auto">
      {/* Header + Segmented Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-warm-200">
        <div>
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
            Secondary market index
          </h2>
          <p className="mt-1 text-[15px] text-warm-700">{activeTab.subtitle}</p>
        </div>

        <div
          role="tablist"
          aria-label="Market index rankings"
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
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 cursor-pointer ${
                  isActive
                    ? "bg-warm-900 text-warm-50 shadow-xs"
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

      {/* Asymmetric Auction Layout: Featured #1 Lot (5 cols) + Market Ledger #2-#8 (7 cols) */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {lead && (
          <Link
            href={`/product/${lead.sku}`}
            className="group lg:col-span-5 flex flex-col justify-between rounded-2xl bg-white border border-warm-200 p-6 card-elevated card-elevated-hover hover:border-warm-300"
          >
            <div>
              <div className="flex items-baseline justify-between gap-3 mb-4">
                <span className="text-[13px] font-semibold text-warm-600">
                  #1 {activeTab.leadLabel}
                </span>
                <span className="text-[13px] text-warm-700 tabular-nums">
                  SKU {lead.sku}
                </span>
              </div>

              <div className="relative aspect-[4/3] rounded-xl bg-warm-100/80 overflow-hidden mb-5">
                <ProductImage
                  src={lead.image_url}
                  alt={lead.name}
                  sizes="(min-width: 1024px) 38vw, 90vw"
                  className="object-contain p-5 transition-transform duration-300 ease-out group-hover:scale-[1.05]"
                />
              </div>

              <h3 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900 group-hover:text-warm-600 transition-colors duration-150 leading-snug">
                {lead.name}
              </h3>

              <p className="mt-1.5 text-[15px] text-warm-700">
                {lead.size ?? "Standard edition"}
                {lead.is_retired ? (
                  <span className="text-coral font-semibold"> · Retired</span>
                ) : (
                  <span className="text-moss font-medium"> · Active</span>
                )}
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-warm-200 flex items-end justify-between gap-4">
              <div>
                <p className="text-[13px] text-warm-700">90-day median</p>
                <div className="mt-0.5 flex items-baseline gap-2.5">
                  <span className="font-serif text-2xl font-semibold text-warm-900 tabular-nums">
                    {formatPrice(lead.median_price)}
                  </span>
                  {lead.appreciation_pct !== null && lead.appreciation_pct > 0 && (
                    <span className="text-[15px] font-semibold text-moss tabular-nums">
                      +{Math.round(lead.appreciation_pct)}%
                    </span>
                  )}
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-warm-900 group-hover:text-warm-600 transition-colors duration-150">
                View dossier
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        )}

        {/* Right: Structured Auction Ledger Rows (#2 through #8) */}
        <div className="lg:col-span-7 flex flex-col rounded-2xl bg-white border border-warm-200 overflow-hidden card-elevated">
          <div className="grid grid-cols-12 items-center px-5 py-3 bg-warm-100/70 border-b border-warm-200 text-[13px] font-medium text-warm-700">
            <span className="col-span-7 sm:col-span-6">Edition</span>
            <span className="hidden sm:block sm:col-span-3 text-right">
              90d volume
            </span>
            <span className="col-span-5 sm:col-span-3 text-right">
              Median value
            </span>
          </div>

          <ul className="divide-y divide-warm-100 flex-1 flex flex-col justify-between">
            {ledger.map((item, idx) => {
              const rank = idx + 2;
              const hasGain =
                item.appreciation_pct !== null && item.appreciation_pct > 0;

              return (
                <li key={`${active}-${item.sku}`} className="flex-1 flex">
                  <Link
                    href={`/product/${item.sku}`}
                    className="group w-full grid grid-cols-12 items-center gap-3 px-5 py-3 hover:bg-warm-50 transition-colors duration-150"
                  >
                    <div className="col-span-7 sm:col-span-6 flex items-center gap-3 min-w-0">
                      <span className="w-5 text-[13px] font-semibold text-warm-400 tabular-nums flex-shrink-0">
                        {rank}
                      </span>
                      <div className="relative h-11 w-11 rounded-lg bg-warm-100 overflow-hidden flex-shrink-0">
                        <ProductImage
                          src={item.image_url}
                          alt={item.name}
                          sizes="44px"
                          className="object-contain p-1"
                          compact
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-serif text-[15px] font-semibold text-warm-900 truncate group-hover:text-warm-600 transition-colors duration-150">
                          {item.name}
                        </p>
                        <p className="text-[13px] text-warm-700 truncate">
                          {item.size ?? item.sku}
                          {item.is_retired && (
                            <span className="text-coral font-medium">
                              {" "}
                              · Retired
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="hidden sm:block sm:col-span-3 text-right text-[13px] text-warm-700 tabular-nums">
                      {item.sale_count ? `${item.sale_count} sales` : "Tracked"}
                    </div>

                    <div className="col-span-5 sm:col-span-3 flex items-center justify-end gap-2">
                      <div className="text-right">
                        <p className="text-[15px] font-semibold text-warm-900 tabular-nums">
                          {formatPrice(item.median_price)}
                        </p>
                        {hasGain && (
                          <p className="text-[13px] font-semibold text-moss tabular-nums">
                            +{Math.round(item.appreciation_pct as number)}%
                          </p>
                        )}
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-warm-400 group-hover:text-warm-900 flex-shrink-0 transition-colors duration-150" />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
