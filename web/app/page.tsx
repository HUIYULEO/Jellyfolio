import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { getStats, getTrending } from "@/lib/queries";
import { SearchBar } from "@/components/SearchBar";
import { ProductCard } from "@/components/ProductCard";
import { TrendingSpotlight } from "@/components/TrendingSpotlight";
import { WaitlistForm } from "@/components/WaitlistForm";
import type { TrendingItem } from "@/lib/types";

// Stats / trending refresh hourly (data only changes after the daily ingest job).
export const revalidate = 3600;

// 主要展示的类别（按频率降序）
const FEATURED_CATEGORIES = [
  "Bunnies",
  "Jungle & Safari",
  "Woodland Animals",
  "Farmyard",
  "Amuseables Food & Drink",
  "Dragons & Dinosaurs",
];

export default async function Home() {
  const [stats, trendingByPrice, trendingByAppreciation, trendingBySales] =
    await Promise.all([
      getStats().catch(() => null),
      getTrending("price", 100).catch(() => []),
      getTrending("appreciation", 6).catch(() => []),
      getTrending("sales", 6).catch(() => []),
    ]);

  // 按类别分组产品，去重
  const productsByCategory: Record<string, TrendingItem[]> = {};
  const seenSkus = new Set<string>();

  for (const category of FEATURED_CATEGORIES) {
    productsByCategory[category] = [];
  }

  for (const product of trendingByPrice) {
    if (seenSkus.has(product.sku)) continue;

    const categories = product.categories || [];
    for (const category of FEATURED_CATEGORIES) {
      if (categories.includes(category)) {
        productsByCategory[category].push(product);
        seenSkus.add(product.sku);
        break;
      }
    }
  }

  return (
    <main className="flex-1 w-full">
      {/* Editorial Hero Section */}
      <section className="relative overflow-hidden bg-archival-hero border-b border-warm-200/70">
        <div className="bg-paper-grain">
          <div className="max-w-5xl mx-auto px-6 pt-14 pb-16 sm:pt-20 sm:pb-20 text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/85 border border-warm-200 px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-warm-700 shadow-xs mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-moss" />
              Verified Online Market Sales Index
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-warm-900 leading-[1.08] max-w-3xl mx-auto">
              Find the{" "}
              <span className="italic font-medium text-warm-600">
                hidden value
              </span>{" "}
              in your Jellycat collection
            </h1>

            <p className="mt-5 text-base sm:text-lg text-warm-700 max-w-xl mx-auto leading-relaxed">
              Real-world resale valuations, retirement premiums, and recent
              transaction history across thousands of plush editions.
            </p>

            {/* Search */}
            <div className="mt-8 flex justify-center">
              <SearchBar showSuggestions />
            </div>

            {/* Archival Stats Ledger */}
            {stats && (
              <div className="mt-10 max-w-2xl mx-auto grid grid-cols-3 divide-x divide-warm-200/90 rounded-2xl bg-white/80 backdrop-blur-sm border border-warm-200/80 py-4 px-2 card-elevated">
                <div className="px-2 sm:px-4">
                  <p className="font-serif text-xl sm:text-2xl font-semibold text-warm-900 tabular-nums">
                    {stats.total_products.toLocaleString()}
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-warm-700">
                    Editions Cataloged
                  </p>
                </div>
                <div className="px-2 sm:px-4">
                  <p className="font-serif text-xl sm:text-2xl font-semibold text-coral tabular-nums">
                    {stats.retired_products.toLocaleString()}
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-warm-700">
                    Retired Designs
                  </p>
                </div>
                <div className="px-2 sm:px-4">
                  <p className="font-serif text-xl sm:text-2xl font-semibold text-moss tabular-nums">
                    {stats.total_sales_tracked.toLocaleString()}
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-warm-700">
                    Verified Sales
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Market Pulse Spotlight */}
      <TrendingSpotlight
        byPrice={trendingByPrice.slice(0, 6)}
        byAppreciation={trendingByAppreciation}
        bySales={trendingBySales}
      />

      {/* Curated Category Shelves */}
      <section className="mt-20 px-6 max-w-6xl mx-auto">
        <div className="mb-10 pb-5 border-b border-warm-200 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-warm-600">
              Curated Shelves
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-warm-900">
              Browse by Collection
            </h2>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-warm-700 hover:text-warm-900 transition-colors"
          >
            Explore full catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="space-y-16">
          {FEATURED_CATEGORIES.map((category, idx) => {
            const categoryProducts = productsByCategory[category];

            if (categoryProducts.length === 0) return null;

            return (
              <div
                key={category}
                className="animate-in fade-in slide-in-from-bottom-4 duration-500"
                style={{
                  animationDelay: `${idx * 70}ms`,
                }}
              >
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div className="flex items-center gap-3 min-w-0">
                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-warm-900 truncate">
                      {category}
                    </h3>
                    <span className="hidden sm:inline-block h-px w-12 bg-warm-300" />
                  </div>
                  <Link
                    href={`/search?category=${encodeURIComponent(category)}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-warm-100 hover:bg-warm-200/80 border border-warm-200 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-warm-800 transition-colors whitespace-nowrap"
                  >
                    View all
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {categoryProducts.slice(0, 3).map((p) => (
                    <ProductCard key={p.sku} item={p} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bold Contrast Dark Espresso App Waitlist CTA */}
      <section className="mt-24 px-6 max-w-5xl mx-auto">
        <div className="relative overflow-hidden rounded-[28px] bg-warm-900 text-warm-50 px-8 py-12 sm:px-14 sm:py-16 shadow-xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-warm-500/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-moss/15 blur-3xl"
          />

          <div className="relative max-w-xl mx-auto text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-warm-300 mb-4">
              <Sparkles className="h-3 w-3 text-warm-400" />
              Coming Soon · iOS
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-semibold tracking-tight text-warm-50">
              Track your shelf value in one snap
            </h2>
            <p className="mt-3 text-sm sm:text-base text-warm-300/90 leading-relaxed">
              Portfolio totals, retirement alerts, and instant plush recognition
              — get early access when JellyFolio for iOS launches.
            </p>
            <div className="mt-7 max-w-md mx-auto">
              <WaitlistForm source="home_cta" variant="dark" />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
