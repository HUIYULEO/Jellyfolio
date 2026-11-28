"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Search, Loader2, X, ArrowRight } from "lucide-react";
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
}: {
  showSuggestions?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounced search. Cancel stale requests via a cancellation flag.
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

  // Click outside closes the dropdown.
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
    <div ref={containerRef} className="relative w-full max-w-xl">
      <div className="flex items-center gap-3 rounded-full bg-white border border-warm-200 px-5 py-3.5 card-elevated focus-within:border-warm-500 focus-within:ring-4 focus-within:ring-warm-500/15 transition-all">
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
          className="flex-1 bg-transparent outline-none text-sm sm:text-base text-warm-900 placeholder:text-warm-400"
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
            className="p-1 rounded-full text-warm-400 hover:text-warm-700 hover:bg-warm-100 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {showSuggestions && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-warm-700/75">Try:</span>
          {QUICK_SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => {
                setQuery(term);
                inputRef.current?.focus();
              }}
              className="px-3 py-1 rounded-full bg-white/80 border border-warm-200 text-warm-700 hover:border-warm-400 hover:text-warm-900 hover:bg-white transition-colors"
            >
              {term}
            </button>
          ))}
        </div>
      )}

      {open && results.length > 0 && (
        <ul className="absolute top-[60px] left-0 right-0 rounded-card bg-white border border-warm-200 shadow-xl overflow-hidden z-20 divide-y divide-warm-100">
          {results.map((r) => (
            <li key={r.sku}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setQuery("");
                  router.push(`/product/${r.sku}`);
                }}
                className="group w-full flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-warm-50 text-left transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-10 w-10 rounded-xl bg-warm-100 border border-warm-200/70 overflow-hidden flex-shrink-0">
                    {r.image_url ? (
                      <Image
                        src={r.image_url}
                        alt={r.name}
                        fill
                        sizes="40px"
                        className="object-contain p-1"
                      />
                    ) : null}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-medium text-warm-900 truncate group-hover:text-warm-600 transition-colors">
                      {r.name}
                    </span>
                    <span className="text-xs text-warm-700/80 truncate">
                      {r.size ? `${r.size} · ` : ""}
                      <span className="font-mono text-[11px]">{r.sku}</span>
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 flex-shrink-0">
                  {r.is_retired && (
                    <span className="font-mono text-[10px] uppercase tracking-wide bg-coral-soft text-coral px-2 py-0.5 rounded-full">
                      Retired
                    </span>
                  )}
                  {r.median_price !== null ? (
                    <span className="font-mono text-sm text-warm-900 font-semibold tabular-nums">
                      {formatPrice(r.median_price)}
                    </span>
                  ) : (
                    <span className="text-xs text-warm-400">No data</span>
                  )}
                  <ArrowRight className="h-3.5 w-3.5 text-warm-400 group-hover:text-warm-700 group-hover:translate-x-0.5 transition-all" />
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {showEmpty && (
        <div className="absolute top-[60px] left-0 right-0 rounded-card bg-white border border-warm-200 shadow-xl px-5 py-4 text-warm-700 text-sm z-20">
          No matches for &quot;{query}&quot;. Try a shorter keyword or SKU.
        </div>
      )}
    </div>
  );
}
