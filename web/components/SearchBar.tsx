"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, X, ArrowRight } from "lucide-react";
import { ProductImage } from "@/components/ProductImage";
import { searchProducts } from "@/lib/queries";
import { formatPrice } from "@/lib/format";
import type { SearchResult } from "@/lib/types";

const QUICK_SUGGESTIONS = [
  "Beige Bunny",
  "Bartholomew Bear",
  "Croissant",
  "Sky Dragon",
];

export function SearchBar({
  showSuggestions = false,
  variant = "light",
}: {
  showSuggestions?: boolean;
  variant?: "light" | "dark";
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isDark = variant === "dark";

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const data = await searchProducts(query);
        if (cancelled) return;
        setResults(data);
        setOpen(true);
      } catch (e) {
        if (cancelled) return;
        console.error(e);
        setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 260);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const showEmpty =
    open && query.trim().length >= 2 && results.length === 0 && !loading;

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl">
      <div
        className={`flex items-center gap-3 rounded-full bg-white px-5 py-3.5 transition-[border-color,box-shadow] duration-200 ${
          isDark
            ? "border border-white/20 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.55)] focus-within:border-warm-500 focus-within:ring-4 focus-within:ring-warm-500/25"
            : "border border-warm-200 card-elevated focus-within:border-warm-500 focus-within:ring-4 focus-within:ring-warm-500/15"
        }`}
      >
        {loading ? (
          <Loader2 className="h-5 w-5 text-warm-500 flex-shrink-0 animate-spin" />
        ) : (
          <Search className="h-5 w-5 text-warm-500 flex-shrink-0" />
        )}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Search by name, color, or SKU (e.g. beige bunny)..."
          className="flex-1 bg-transparent outline-none text-[15px] text-warm-900 placeholder:text-warm-400"
          autoComplete="off"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              setResults([]);
              setOpen(false);
              inputRef.current?.focus();
            }}
            className="p-1 rounded-full text-warm-400 hover:text-warm-900 hover:bg-warm-100 transition-colors duration-150 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {showSuggestions && (
        <p
          className={`mt-3.5 text-[13px] text-center ${
            isDark ? "text-warm-200/75" : "text-warm-700"
          }`}
        >
          Popular lookups:{" "}
          {QUICK_SUGGESTIONS.map((term, idx) => (
            <span key={term}>
              <button
                type="button"
                onClick={() => {
                  setQuery(term);
                  inputRef.current?.focus();
                }}
                className={`underline underline-offset-4 transition-colors duration-150 cursor-pointer ${
                  isDark
                    ? "text-warm-50 decoration-warm-500/60 hover:text-[#d4ac63] hover:decoration-[#d4ac63]"
                    : "text-warm-900 decoration-warm-300 hover:text-warm-600 hover:decoration-warm-500"
                }`}
              >
                {term}
              </button>
              {idx < QUICK_SUGGESTIONS.length - 1 ? ", " : ""}
            </span>
          ))}
        </p>
      )}

      {open && results.length > 0 && (
        <ul className="absolute top-[60px] left-0 right-0 rounded-2xl bg-white border border-warm-200 shadow-2xl overflow-hidden z-40 divide-y divide-warm-100 text-left">
          {results.map((r) => (
            <li key={r.sku}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setQuery("");
                  router.push(`/product/${r.sku}`);
                }}
                className="group w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-warm-50 text-left transition-colors duration-150 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-10 w-10 rounded-xl bg-warm-100 overflow-hidden flex-shrink-0">
                    <ProductImage
                      src={r.image_url}
                      alt={r.name}
                      sizes="40px"
                      className="object-contain p-1"
                      compact
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[15px] font-medium text-warm-900 truncate group-hover:text-warm-600 transition-colors duration-150">
                      {r.name}
                    </span>
                    <span className="text-[13px] text-warm-700 truncate tabular-nums">
                      {r.size ? `${r.size}, ` : ""}
                      {r.sku}
                      {r.is_retired ? (
                        <span className="text-coral font-medium">
                          {" "}
                          · Retired
                        </span>
                      ) : null}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 flex-shrink-0">
                  {r.median_price !== null ? (
                    <span className="text-[15px] text-warm-900 font-semibold tabular-nums">
                      {formatPrice(r.median_price)}
                    </span>
                  ) : (
                    <span className="text-[13px] text-warm-400">No data</span>
                  )}
                  <ArrowRight className="h-4 w-4 text-warm-400 group-hover:text-warm-900 group-hover:translate-x-0.5 transition-[transform,color] duration-150" />
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {showEmpty && (
        <div className="absolute top-[60px] left-0 right-0 rounded-2xl bg-white border border-warm-200 shadow-2xl px-5 py-4 text-warm-700 text-[15px] text-left z-40">
          No matches for &quot;{query}&quot;. Try a shorter keyword or SKU.
        </div>
      )}
    </div>
  );
}
