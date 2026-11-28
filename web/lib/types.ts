/**
 * Types mirror the RPC return shapes in db/02_rpc.sql.
 * Keep these in sync when SQL changes.
 */

export type Confidence = "high" | "medium" | "low";

export type SearchResult = {
  sku: string;
  name: string;
  base_name: string | null;
  size: string | null;
  color: string | null;
  is_retired: boolean;
  image_url: string | null;
  has_valuation: boolean;
  median_price: number | null;
};

export type Variant = {
  sku: string;
  name: string;
  size: string | null;
  median_price: number | null;
  sale_count: number | null;
  confidence: Confidence;
};

export type Valuation = {
  sku: string;
  median_price: number | null;
  avg_price: number | null;
  min_price: number | null;
  max_price: number | null;
  sale_count: number | null;
  nwt_median: number | null;
  nwt_count: number | null;
  confidence: Confidence;
  currency: string;
  period: string;
  last_updated: string | null;
  retail_price: number | null;
  retail_change_pct: number | null;
  variants: Variant[];
};

export type Sale = {
  item_id: string;
  sold_price: number | null;
  condition: string | null;
  ended_at: string;
  title: string;
  url: string | null;
};

export type TrendingItem = {
  sku: string;
  name: string;
  size: string | null;
  is_retired: boolean;
  image_url: string | null;
  median_price: number | null;
  sale_count: number | null;
  retail_price: number | null;
  appreciation_pct: number | null;
  categories: string[] | null;
};

export type Stats = {
  total_products: number;
  products_with_valuation: number;
  total_sales_tracked: number;
  retired_products: number;
  last_data_update: string | null;
};

export type Product = {
  sku: string;
  name: string;
  base_name: string | null;
  size: string | null;
  color: string | null;
  dimensions: string | null;
  material: string | null;
  inner_filling: string | null;
  eye_type: string | null;
  is_retired: boolean;
  retired_at: string | null;
  retail_price: number | null;
  categories: string[] | null;
  description: string | null;
  image_url: string | null;
};
