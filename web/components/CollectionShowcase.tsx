"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import type { TrendingItem } from "@/lib/types";

export interface CollectionGroup {
  name: string;
  items: TrendingItem[];
}

export function CollectionShowcase({
  collections,
}: {
  collections: CollectionGroup[];
}) {
  const validCollections = collections.filter((c) => c.items.length > 0);
  const [selectedName, setSelectedName] = useState(
    validCollections[0]?.name ?? "",
  );

  if (validCollections.length === 0) return null;

  const active =
    validCollections.find((c) => c.name === selectedName) ??
    validCollections[0];

  return (
    <section className="bg-warm-100/80 border-y border-warm-200 py-16 sm:py-20">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
              Browse by collection
            </h2>
            <p className="mt-1 text-[15px] text-warm-700">
              Select a Jellycat family to compare current secondary market
              valuations.
            </p>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 text-[15px] font-medium text-warm-900 hover:text-warm-600 transition-colors duration-150"
          >
            Explore full catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Connected underline collection tabs */}
        <div
          role="tablist"
          aria-label="Jellycat collections"
          className="mt-7 flex items-center gap-6 overflow-x-auto border-b border-warm-200"
        >
          {validCollections.map((col) => {
            const isActive = col.name === active.name;
            return (
              <button
                key={col.name}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedName(col.name)}
                className={`pb-3.5 text-[15px] border-b-2 -mb-px transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "border-warm-900 text-warm-900 font-semibold"
                    : "border-transparent text-warm-700 hover:text-warm-900 font-medium"
                }`}
              >
                {col.name}
              </button>
            );
          })}
        </div>

        {/* Curated 4-column gallery spread for active collection */}
        <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {active.items.slice(0, 8).map((item) => (
            <ProductCard key={`${active.name}-${item.sku}`} item={item} />
          ))}
        </div>

        <div className="mt-8 flex justify-end">
          <Link
            href={`/search?category=${encodeURIComponent(active.name)}`}
            className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-warm-900 hover:text-warm-600 transition-colors duration-150"
          >
            View all {active.name} editions
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
