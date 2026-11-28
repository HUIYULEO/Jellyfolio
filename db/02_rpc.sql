-- Jellyfolio RPC functions
-- Shared business logic for Web (supabase-js) and iOS (supabase-swift).
-- Run after 01 schema.sql, once products / ebay_sales / price_snapshots are populated.

-- ============================================================
-- Helper: confidence tier from sale_count
-- ============================================================
CREATE OR REPLACE FUNCTION confidence_from_count(cnt int)
RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
    WHEN cnt >= 10 THEN 'high'
    WHEN cnt >= 5  THEN 'medium'
    ELSE 'low'
  END
$$;

-- ============================================================
-- search_products — home page search dropdown
-- Supports SKU prefix, substring, multi-word out-of-order, and pg_trgm fuzzy match.
-- ============================================================
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_products_name_trgm
  ON products USING GIN (name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_products_base_name_trgm
  ON products USING GIN (base_name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_products_categories
  ON products USING GIN (categories);

CREATE OR REPLACE FUNCTION search_products(q text, lim int DEFAULT 8)
RETURNS TABLE (
  sku text,
  name text,
  base_name text,
  size text,
  color text,
  is_retired boolean,
  image_url text,
  has_valuation boolean,
  median_price numeric
)
LANGUAGE sql STABLE AS $$
  WITH params AS (
    SELECT
      trim(q) AS q_clean,
      regexp_split_to_array(trim(q), '\s+') AS tokens
  )
  SELECT
    p.sku,
    p.name,
    p.base_name,
    p.size,
    p.color,
    p.is_retired,
    p.image_url,
    (s.median_price IS NOT NULL) AS has_valuation,
    s.median_price
  FROM products p
  CROSS JOIN params
  LEFT JOIN LATERAL (
    SELECT median_price
    FROM price_snapshots
    WHERE sku = p.sku AND period_type = '90d'
    ORDER BY period_start DESC
    LIMIT 1
  ) s ON TRUE
  WHERE params.q_clean <> ''
    AND (
      p.sku ILIKE params.q_clean || '%'
      OR p.name ILIKE '%' || params.q_clean || '%'
      OR p.base_name ILIKE '%' || params.q_clean || '%'
      OR NOT EXISTS (
        SELECT 1
        FROM unnest(params.tokens) AS tok
        WHERE tok <> ''
          AND p.name NOT ILIKE '%' || tok || '%'
          AND COALESCE(p.base_name, '') NOT ILIKE '%' || tok || '%'
      )
      OR similarity(p.name, params.q_clean) >= 0.25
      OR word_similarity(params.q_clean, p.name) >= 0.45
    )
  ORDER BY
    (s.median_price IS NOT NULL) DESC,
    (p.sku ILIKE params.q_clean || '%' OR p.name ILIKE params.q_clean || '%') DESC,
    (
      NOT EXISTS (
        SELECT 1
        FROM unnest(params.tokens) AS tok
        WHERE tok <> ''
          AND p.name NOT ILIKE '%' || tok || '%'
          AND COALESCE(p.base_name, '') NOT ILIKE '%' || tok || '%'
      )
    ) DESC,
    GREATEST(
      similarity(p.name, params.q_clean),
      word_similarity(params.q_clean, p.name)
    ) DESC,
    p.name ASC
  LIMIT GREATEST(LEAST(lim, 20), 1)
$$;

-- ============================================================
-- get_valuation — product detail page hero card
-- Returns jsonb so variants nest naturally and the web/app layer
-- can pass it through with a single round trip.
-- ============================================================
CREATE OR REPLACE FUNCTION get_valuation(p_sku text)
RETURNS jsonb
LANGUAGE plpgsql STABLE AS $$
DECLARE
  prod           products%ROWTYPE;
  snap           price_snapshots%ROWTYPE;
  latest_sale_at timestamptz;
  nwt_med        numeric;
  nwt_cnt        int;
  vars           jsonb;
BEGIN
  SELECT * INTO prod FROM products WHERE sku = p_sku;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT * INTO snap
  FROM price_snapshots
  WHERE sku = p_sku AND period_type = '90d'
  ORDER BY period_start DESC
  LIMIT 1;

  SELECT MAX(ended_at) INTO latest_sale_at
  FROM ebay_sales
  WHERE sku = p_sku;

  SELECT
    percentile_cont(0.5) WITHIN GROUP (ORDER BY sold_price),
    COUNT(*)
  INTO nwt_med, nwt_cnt
  FROM ebay_sales
  WHERE sku = p_sku
    AND condition = 'NWT'
    AND latest_sale_at IS NOT NULL
    AND ended_at >= latest_sale_at - INTERVAL '90 days';

  SELECT COALESCE(jsonb_agg(v ORDER BY v->>'size'), '[]'::jsonb) INTO vars
  FROM (
    SELECT jsonb_build_object(
      'sku',          p2.sku,
      'name',         p2.name,
      'size',         p2.size,
      'median_price', s2.median_price,
      'sale_count',   s2.sale_count,
      'confidence',   confidence_from_count(COALESCE(s2.sale_count, 0))
    ) AS v
    FROM products p2
    LEFT JOIN LATERAL (
      SELECT median_price, sale_count
      FROM price_snapshots
      WHERE sku = p2.sku AND period_type = '90d'
      ORDER BY period_start DESC
      LIMIT 1
    ) s2 ON TRUE
    WHERE p2.base_name = prod.base_name
      AND p2.sku <> p_sku
  ) t;

  RETURN jsonb_build_object(
    'sku',               p_sku,
    'median_price',      snap.median_price,
    'avg_price',         snap.avg_price,
    'min_price',         snap.min_price,
    'max_price',         snap.max_price,
    'sale_count',        snap.sale_count,
    'nwt_median',        nwt_med,
    'nwt_count',         nwt_cnt,
    'confidence',        confidence_from_count(COALESCE(snap.sale_count, 0)),
    'currency',          'USD',
    'period',            '90d',
    'last_updated',      snap.created_at,
    'retail_price',      prod.retail_price,
    'retail_change_pct', CASE
      WHEN prod.retail_price IS NULL
        OR prod.retail_price = 0
        OR snap.median_price IS NULL THEN NULL
      ELSE ROUND(((snap.median_price - prod.retail_price) / prod.retail_price * 100)::numeric, 1)
    END,
    'variants',          vars
  );
END;
$$;

-- ============================================================
-- get_sales — sales history list + scatter chart source
-- ============================================================
CREATE OR REPLACE FUNCTION get_sales(p_sku text, lim int DEFAULT 20, off int DEFAULT 0)
RETURNS TABLE (
  item_id    text,
  sold_price numeric,
  condition  text,
  ended_at   timestamptz,
  title      text,
  url        text
)
LANGUAGE sql STABLE AS $$
  SELECT item_id, sold_price, condition, ended_at, title, url
  FROM ebay_sales
  WHERE sku = p_sku
  ORDER BY ended_at DESC
  LIMIT GREATEST(LEAST(lim, 100), 1)
  OFFSET GREATEST(off, 0)
$$;

-- ============================================================
-- get_trending — home page trending grid
-- sort: 'price' (default) | 'sales' | 'appreciation'
-- ============================================================
DROP FUNCTION IF EXISTS get_trending(text, integer);

CREATE OR REPLACE FUNCTION get_trending(p_sort text DEFAULT 'price', lim int DEFAULT 6)
RETURNS TABLE (
  sku              text,
  name             text,
  size             text,
  is_retired       boolean,
  image_url        text,
  median_price     numeric,
  sale_count       int,
  retail_price     numeric,
  appreciation_pct numeric,
  categories       text[]
)
LANGUAGE sql STABLE AS $$
  WITH latest_snap AS (
    SELECT DISTINCT ON (sku) sku, median_price, sale_count
    FROM price_snapshots
    WHERE period_type = '90d'
    ORDER BY sku, period_start DESC
  )
  SELECT
    p.sku,
    p.name,
    p.size,
    p.is_retired,
    p.image_url,
    s.median_price,
    s.sale_count,
    p.retail_price,
    CASE
      WHEN p.retail_price IS NULL OR p.retail_price = 0 THEN NULL
      ELSE ROUND(((s.median_price - p.retail_price) / p.retail_price * 100)::numeric, 1)
    END AS appreciation_pct,
    p.categories
  FROM latest_snap s
  JOIN products p ON p.sku = s.sku
  WHERE s.sale_count >= 5
    AND (p_sort <> 'appreciation' OR (p.retail_price IS NOT NULL AND p.retail_price > 0))
  ORDER BY
    CASE p_sort
      WHEN 'sales'        THEN s.sale_count::numeric
      WHEN 'appreciation' THEN ((s.median_price - p.retail_price) / p.retail_price * 100)
      ELSE s.median_price
    END DESC NULLS LAST
  LIMIT lim
$$;

-- ============================================================
-- get_stats — landing page stats bar (live counts, cache later)
-- ============================================================
CREATE OR REPLACE FUNCTION get_stats()
RETURNS jsonb
LANGUAGE sql STABLE AS $$
  SELECT jsonb_build_object(
    'total_products',          (SELECT COUNT(*) FROM products),
    'products_with_valuation', (SELECT COUNT(DISTINCT sku) FROM price_snapshots WHERE sale_count >= 5),
    'total_sales_tracked',     (SELECT COUNT(*) FROM ebay_sales),
    'retired_products',        (SELECT COUNT(*) FROM products WHERE is_retired = true),
    'last_data_update',        (SELECT MAX(created_at) FROM price_snapshots)
  )
$$;

-- ============================================================
-- get_products_by_category — category page listing + pagination
-- ============================================================
CREATE OR REPLACE FUNCTION get_products_by_category(
  p_category text,
  p_sort text DEFAULT 'price',
  lim int DEFAULT 30,
  off int DEFAULT 0
)
RETURNS TABLE (
  sku              text,
  name             text,
  size             text,
  is_retired       boolean,
  image_url        text,
  median_price     numeric,
  sale_count       int,
  retail_price     numeric,
  appreciation_pct numeric,
  categories       text[]
)
LANGUAGE sql STABLE AS $$
  WITH latest_snap AS (
    SELECT DISTINCT ON (sku) sku, median_price, sale_count
    FROM price_snapshots
    WHERE period_type = '90d'
    ORDER BY sku, period_start DESC
  )
  SELECT
    p.sku,
    p.name,
    p.size,
    p.is_retired,
    p.image_url,
    s.median_price,
    s.sale_count,
    p.retail_price,
    CASE
      WHEN p.retail_price IS NULL OR p.retail_price = 0 OR s.median_price IS NULL THEN NULL
      ELSE ROUND(((s.median_price - p.retail_price) / p.retail_price * 100)::numeric, 1)
    END AS appreciation_pct,
    p.categories
  FROM products p
  LEFT JOIN latest_snap s ON s.sku = p.sku
  WHERE p.categories @> ARRAY[p_category]
  ORDER BY
    (s.median_price IS NOT NULL) DESC,
    CASE p_sort
      WHEN 'sales'        THEN s.sale_count::numeric
      WHEN 'appreciation' THEN CASE
        WHEN p.retail_price IS NULL OR p.retail_price = 0 OR s.median_price IS NULL THEN NULL
        ELSE ((s.median_price - p.retail_price) / p.retail_price * 100)
      END
      ELSE s.median_price
    END DESC NULLS LAST,
    p.name ASC
  LIMIT GREATEST(LEAST(lim, 100), 1)
  OFFSET GREATEST(off, 0)
$$;
