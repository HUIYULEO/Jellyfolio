"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { SearchBar } from "@/components/SearchBar";
import { ProductCard } from "@/components/ProductCard";
import type { TrendingItem } from "@/lib/types";
import { getProductsByCategory, getTrending } from "@/lib/queries";

const PAGE_SIZE = 30;

function SearchPageContent() {
  const searchParams = useSearchParams();
  const category = searchParams.get("category");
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
          const items = await getProductsByCategory(category, "price", PAGE_SIZE, 0);
          if (cancelled) return;
          setProducts(items);
          setHasMore(items.length === PAGE_SIZE);
        } else {
          const trending = await getTrending("price", 60);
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
  }, [category]);

  async function handleLoadMore() {
    if (!category || loadingMore) return;
    setLoadingMore(true);
    try {
      const more = await getProductsByCategory(
        category,
        "price",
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

  return (
    <main className="flex-1 w-full">
      {/* Header */}
      <header className="pt-12 pb-8 px-6">
        <div className="max-w-6xl mx-auto">
          <Link
            href="/"
            className="inline-block text-sm text-warm-600 hover:text-warm-900 font-medium transition-colors mb-4"
          >
            ← Back to home
          </Link>
          <h1 className="text-2xl font-bold text-warm-900">
            {category ? `${category}` : "Search"}
          </h1>
          <p className="mt-2 text-sm text-warm-700">
            {products.length > 0
              ? `${products.length} items found`
              : "No items found"}
          </p>
        </div>
      </header>

      {/* Search Bar */}
      <section className="px-6 flex justify-center mb-8">
        <SearchBar />
      </section>

      {/* Products Grid */}
      <section className="px-6 max-w-6xl mx-auto">
        {loading ? (
          <p className="text-center text-warm-700">Loading...</p>
        ) : products.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((p) => (
                <ProductCard key={p.sku} item={p} />
              ))}
            </div>
            {hasMore && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="rounded-pill bg-white border border-warm-200 hover:border-warm-500 text-warm-900 px-6 py-2.5 text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {loadingMore ? "Loading..." : "Load more"}
                </button>
              </div>
            )}
          </>
        ) : (
          <p className="text-center text-warm-700">
            {category
              ? `No products found in "${category}"`
              : "No products found"}
          </p>
        )}
      </section>

      <footer className="mt-16 mb-8 text-center text-xs text-warm-400">
        Data from real eBay sales · Not affiliated with Jellycat Limited
      </footer>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 w-full px-6 pt-12">
          <p className="text-center text-warm-700">Loading...</p>
        </main>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}
