import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getStats, getTrending } from "@/lib/queries";
import { SearchBar } from "@/components/SearchBar";
import { ProductImage } from "@/components/ProductImage";
import { TrendingSpotlight } from "@/components/TrendingSpotlight";
import {
  CollectionShowcase,
  type CollectionGroup,
} from "@/components/CollectionShowcase";
import { WaitlistForm } from "@/components/WaitlistForm";
import { formatPrice } from "@/lib/format";
import type { TrendingItem } from "@/lib/types";

export const revalidate = 3600;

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
      getTrending("appreciation", 8).catch(() => []),
      getTrending("sales", 8).catch(() => []),
    ]);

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

  const collections: CollectionGroup[] = FEATURED_CATEGORIES.map((name) => ({
    name,
    items: productsByCategory[name],
  }));

  const heroPreviewLots = trendingByAppreciation.slice(0, 3);

  return (
    <main className="flex-1 w-full">
      {/* Sunlit Jellycat Sky-Blue Opening Stage reaching y = 0 behind borderless Navbar */}
      <section className="relative overflow-hidden bg-sky-stage -mt-16 pt-28 pb-16 sm:pt-36 sm:pb-20 border-b border-warm-200">
        <div className="relative max-w-5xl mx-auto px-6 text-center">
          <h1
            className="font-serif font-semibold tracking-[-0.035em] text-warm-900 leading-[1.02] max-w-4xl mx-auto"
            style={{ fontSize: "clamp(2.6rem, 6vw, 4.75rem)" }}
          >
            What is your Jellycat collection worth?
          </h1>

          <p className="mt-5 text-[15px] text-warm-700 max-w-xl mx-auto leading-relaxed">
            {stats
              ? `Verified 90-day resale medians and retirement premiums across ${stats.total_products.toLocaleString()} editions and ${stats.total_sales_tracked.toLocaleString()} completed sales.`
              : "Verified 90-day resale medians, retirement premiums, and sales history across thousands of Jellycat editions."}
          </p>

          <div className="mt-9 flex justify-center">
            <SearchBar showSuggestions variant="light" />
          </div>

          {/* Crisp White Highlighted Editions right inside the opening sky stage */}
          {heroPreviewLots.length > 0 && (
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-left max-w-4xl mx-auto">
              {heroPreviewLots.map((item) => (
                <Link
                  key={item.sku}
                  href={`/product/${item.sku}`}
                  className="group flex items-center gap-3.5 rounded-2xl bg-white/90 hover:bg-white border border-white/80 hover:border-warm-300 p-3 card-elevated card-elevated-hover"
                >
                  <div className="relative h-14 w-14 rounded-xl bg-warm-100 overflow-hidden flex-shrink-0">
                    <ProductImage
                      src={item.image_url}
                      alt={item.name}
                      sizes="56px"
                      className="object-contain p-1.5"
                      compact
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-[15px] font-semibold text-warm-900 truncate group-hover:text-warm-500 transition-colors duration-150">
                      {item.name}
                    </p>
                    <div className="mt-0.5 flex items-baseline gap-2 tabular-nums">
                      <span className="text-[15px] font-semibold text-warm-900">
                        {formatPrice(item.median_price)}
                      </span>
                      {item.appreciation_pct !== null &&
                        item.appreciation_pct > 0 && (
                          <span className="text-[13px] font-semibold text-moss">
                            +{Math.round(item.appreciation_pct)}%
                          </span>
                        )}
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-warm-400 group-hover:text-warm-500 flex-shrink-0 transition-colors duration-150" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Asymmetric Market Index: #1 Featured Lot + #2-#8 Ledger */}
      <TrendingSpotlight
        byPrice={trendingByPrice.slice(0, 8)}
        byAppreciation={trendingByAppreciation}
        bySales={trendingBySales}
      />

      {/* Full-Bleed Soft Mist Interactive Collection Gallery */}
      <CollectionShowcase collections={collections} />

      {/* Luminous Ocean-Teal iOS Waitlist Spread */}
      <section className="mt-20 px-6 max-w-5xl mx-auto">
        <div className="relative overflow-hidden rounded-3xl bg-ocean-cta text-white px-8 py-12 sm:px-14 sm:py-16 shadow-xl">
          <div className="relative max-w-xl mx-auto text-center">
            <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-white">
              Track your shelf value in one snap
            </h2>
            <p className="mt-3 text-[15px] text-sky-100/90 leading-relaxed">
              Portfolio totals, retirement alerts, and instant plush
              identification. Join the waitlist for early access to JellyFolio
              for iOS.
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
