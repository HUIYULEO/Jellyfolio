import { supabase } from "./supabase";
import type {
  SearchResult,
  Valuation,
  Sale,
  TrendingItem,
  Stats,
  Product,
} from "./types";

export async function searchProducts(
  q: string,
  limit = 8,
): Promise<SearchResult[]> {
  if (!q || q.trim().length < 2) return [];
  const { data, error } = await supabase.rpc("search_products", {
    q: q.trim(),
    lim: limit,
  });
  if (error) throw error;
  return (data ?? []) as SearchResult[];
}

export async function getValuation(sku: string): Promise<Valuation | null> {
  const { data, error } = await supabase.rpc("get_valuation", { p_sku: sku });
  if (error) throw error;
  return (data ?? null) as Valuation | null;
}

export async function getSales(
  sku: string,
  limit = 20,
  offset = 0,
): Promise<Sale[]> {
  const { data, error } = await supabase.rpc("get_sales", {
    p_sku: sku,
    lim: limit,
    off: offset,
  });
  if (error) throw error;
  return (data ?? []) as Sale[];
}

export async function getTrending(
  sort: "price" | "sales" | "appreciation" = "price",
  limit = 6,
): Promise<TrendingItem[]> {
  const { data, error } = await supabase.rpc("get_trending", {
    p_sort: sort,
    lim: limit,
  });
  if (error) throw error;
  return (data ?? []) as TrendingItem[];
}

export async function getProductsByCategory(
  category: string,
  sort: "price" | "sales" | "appreciation" = "price",
  limit = 30,
  offset = 0,
): Promise<TrendingItem[]> {
  const { data, error } = await supabase.rpc("get_products_by_category", {
    p_category: category,
    p_sort: sort,
    lim: limit,
    off: offset,
  });

  if (error) {
    // Graceful fallback before db/03_p0_optimizations.sql is applied in Supabase.
    if (error.code === "PGRST202") {
      if (offset > 0) return [];
      const trending = await getTrending(sort, 100);
      return trending
        .filter((p) => (p.categories ?? []).includes(category))
        .slice(0, limit);
    }
    throw error;
  }

  return (data ?? []) as TrendingItem[];
}

export async function getStats(): Promise<Stats | null> {
  const { data, error } = await supabase.rpc("get_stats");
  if (error) throw error;
  return (data ?? null) as Stats | null;
}

export async function getProduct(sku: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select(
      "sku, name, base_name, size, color, dimensions, material, inner_filling, eye_type, is_retired, retired_at, retail_price, categories, description, image_url",
    )
    .eq("sku", sku)
    .maybeSingle();
  if (error) throw error;
  return (data ?? null) as Product | null;
}
