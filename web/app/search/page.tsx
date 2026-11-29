"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ChevronLeft, SlidersHorizontal } from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { ProductCard } from "@/components/ProductCard";
import type { TrendingItem } from "@/lib/types";
import { getProductsByCategory, getTrending } from "@/lib/queries";

const PAGE_SIZE = 30;

const CATEGORIES = [
  "Bunnies",
  "Jungle & Safari",
  "Woodland Animals",
  "Farmyard",
  "Amuseables Food & Drink",
  "Dragons & Dinosaurs",
];

type SortOption = "price" | "appreciation" | "sales";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "price", label: "Highest Value" },
  { value: "appreciation", label: "Top Gainers" },
  { value: "sales", label: "Most Sales" },
];

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="rounded-card bg-white border border-warm-200 p-3.5 animate-pulse"
        >
          <div className="aspect-[4/3] rounded-[14px] bg-warm-100 mb-3.5" />
          <div className="h-4 w-2/3 rounded bg-warm-100" />
          <div className="mt-2 h-3 w-1/3 rounded bg-warm-100" />
          <div className="mt-4 pt-3 border-t border-warm-100 flex justify-between">
            <div className="h-3 w-16 rounded bg-warm-100" />
            <div className="h-4 w-12 rounded bg-warm-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = searchParams.get("category");
  const [sort, setSort] = useState<SortOption>("price");
  const [products, setProducts] = useState<TrendingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setLoading(true);
      try {
        if (category) {
          const items = await getProductsByCategory(
            category,
            sort,
            PAGE_SIZE,
            0,
          );
          if (cancelled) return;
          setProducts(items);
          setHasMore(items.length === PAGE_SIZE);
        } else {
          const trending = await getTrending(sort, 60);
          if (cancelled) return;
          setProducts(trending);
          setHasMore(false);
        }
      } catch (error) {
        if (cancelled) return;
        console.error("Failed to load products:", error);
        setProducts([]);
        setHasMore(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [category, sort]);

  async function handleLoadMore() {
    if (!category || loadingMore) return;
    setLoadingMore(true);
    try {
      const more = await getProductsByCategory(
        category,
        sort,
        PAGE_SIZE,
        products.length,
      );
      setProducts((prev) => [...prev, ...more]);
      setHasMore(more.length === PAGE_SIZE);
    } catch (error) {
      console.error("Failed to load more products:", error);
      setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  }

  function selectCategory(next: string | null) {
    if (!next) {
      router.push("/search");
    } else {
      router.push(`/search?category=${encodeURIComponent(next)}`);
    }
  }

  return (
    <main className="flex-1 w-full">
      {/* Header Banner */}
      <header className="bg-archival-hero border-b border-warm-200/80">
        <div className="max-w-6xl mx-auto px-6 pt-10 pb-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-warm-700 hover:text-warm-900 transition-colors mb-4"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Back to overview
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-warm-600">
                {category ? "Collection Archive" : "Full Market Index"}
              </p>
              <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-warm-900">
                {category ? category : "Explore Jellycats"}
              </h1>
              <p className="mt-1.5 text-sm text-warm-700">
                {loading
                  ? "Fetching latest market valuations..."
                  : products.length > 0
                    ? `Showing ${products.length} edition${products.length === 1 ? "" : "s"}`
                    : "No editions found"}
              </p>
            </div>

            <div className="w-full lg:w-[420px]">
              <SearchBar />
            </div>
          </div>
        </div>
      </header>

      {/* Filter & Sort Controls */}
      <section className="max-w-6xl mx-auto px-6 pt-6 pb-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-warm-200/80">
          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => selectCategory(null)}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                !category
                  ? "bg-warm-900 text-warm-50 shadow-xs"
                  : "bg-white border border-warm-200 text-warm-700 hover:border-warm-400 hover:text-warm-900"
              }`}
            >
              All Trending
            </button>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => selectCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-warm-900 text-warm-50 shadow-xs"
                      : "bg-white border border-warm-200 text-warm-700 hover:border-warm-400 hover:text-warm-900"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Sort Switcher */}
          <div className="inline-flex items-center gap-1.5 self-start md:self-auto flex-shrink-0">
            <SlidersHorizontal className="h-3.5 w-3.5 text-warm-600 mr-1" />
            <div className="inline-flex p-1 rounded-full bg-warm-100 border border-warm-200">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSort(opt.value)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    sort === opt.value
                      ? "bg-white text-warm-900 shadow-xs"
                      : "text-warm-700 hover:text-warm-900"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="px-6 pt-6 max-w-6xl mx-auto">
        {loading ? (
          <SkeletonGrid />
        ) : products.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((p) => (
                <ProductCard key={p.sku} item={p} />
              ))}
            </div>
            {hasMore && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="rounded-full bg-white border border-warm-300 hover:border-warm-900 hover:bg-warm-900 hover:text-warm-50 text-warm-900 px-8 py-3 text-sm font-medium transition-all disabled:opacity-50 card-elevated cursor-pointer"
                >
                  {loadingMore ? "Loading more..." : "Load more editions"}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-card bg-white border border-warm-200 px-8 py-14 text-center">
            <p className="font-serif text-lg text-warm-900">
              {category
                ? `No editions found in "${category}"`
                : "No editions found"}
            </p>
            <p className="mt-1 text-sm text-warm-700">
              Try switching categories or searching directly by name or SKU.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 w-full max-w-6xl mx-auto px-6 pt-12">
          <SkeletonGrid />
        </main>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}
