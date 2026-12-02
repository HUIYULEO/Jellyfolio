"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { ProductCard } from "@/components/ProductCard";
import type { TrendingItem } from "@/lib/types";
import { getProductsByCategory, getTrending } from "@/lib/queries";

const PAGE_SIZE = 32;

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
  { value: "price", label: "Highest value" },
  { value: "appreciation", label: "Top gainers" },
  { value: "sales", label: "Most sales" },
];

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl bg-white border border-warm-200 p-2.5 animate-pulse"
        >
          <div className="aspect-square rounded-xl bg-warm-100 mb-3" />
          <div className="h-4 w-2/3 rounded bg-warm-100" />
          <div className="mt-1.5 h-3.5 w-1/3 rounded bg-warm-100" />
          <div className="mt-3 pt-2 border-t border-warm-100 flex justify-between">
            <div className="h-4 w-12 rounded bg-warm-200" />
            <div className="h-3.5 w-10 rounded bg-warm-100" />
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
      {/* Bright Sky-Blue Header Banner bleeding cleanly behind borderless Navbar */}
      <header className="relative overflow-hidden bg-sky-stage border-b border-warm-200 -mt-16 pt-24 pb-10">
        <div className="relative max-w-6xl mx-auto px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-warm-700 hover:text-warm-900 transition-colors duration-150 mb-4"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Back to overview
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h1
                className="font-serif font-semibold tracking-[-0.03em] text-warm-900 leading-[1.08]"
                style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
              >
                {category ? category : "Explore catalog"}
              </h1>
              <p className="mt-2 text-[15px] text-warm-700 tabular-nums">
                {loading
                  ? "Loading latest market valuations..."
                  : products.length > 0
                    ? `Showing ${products.length} edition${products.length === 1 ? "" : "s"}`
                    : "No editions found"}
              </p>
            </div>

            <div className="w-full lg:w-[420px]">
              <SearchBar variant="light" />
            </div>
          </div>
        </div>
      </header>

      {/* Connected Tab Bar & Segmented Sort Controls */}
      <section className="max-w-6xl mx-auto px-6 pt-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-warm-200">
          <div
            role="tablist"
            aria-label="Filter by collection"
            className="flex items-center gap-6 overflow-x-auto -mb-px"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!category}
              onClick={() => selectCategory(null)}
              className={`pb-3.5 text-[13px] font-medium border-b-2 transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                !category
                  ? "border-warm-900 text-warm-900 font-semibold"
                  : "border-transparent text-warm-700 hover:text-warm-900"
              }`}
            >
              All trending
            </button>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectCategory(cat)}
                  className={`pb-3.5 text-[13px] font-medium border-b-2 transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    active
                      ? "border-warm-900 text-warm-900 font-semibold"
                      : "border-transparent text-warm-700 hover:text-warm-900"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div
            role="radiogroup"
            aria-label="Sort editions"
            className="inline-flex p-1 rounded-full bg-warm-100 border border-warm-200 self-start md:self-auto mb-3 md:mb-2 flex-shrink-0"
          >
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={sort === opt.value}
                onClick={() => setSort(opt.value)}
                className={`px-3 py-1 rounded-full text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 whitespace-nowrap cursor-pointer ${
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
      </section>

      {/* Products Grid */}
      <section className="px-6 pt-6 max-w-6xl mx-auto">
        {loading ? (
          <SkeletonGrid />
        ) : products.length > 0 ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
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
                  className="rounded-full bg-warm-900 hover:bg-warm-800 text-warm-50 px-7 py-2.5 text-[15px] font-medium transition-colors duration-150 disabled:opacity-50 cursor-pointer"
                >
                  {loadingMore ? "Loading more..." : "Load more editions"}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl bg-white border border-warm-200 px-8 py-14 text-center">
            <p className="font-serif text-[15px] font-semibold text-warm-900">
              {category
                ? `No editions found in "${category}"`
                : "No editions found"}
            </p>
            <p className="mt-1.5 text-[15px] text-warm-700">
              Try switching collections or searching directly by name or SKU.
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
