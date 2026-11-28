-- Valuation aggregation: populate price_snapshots (period_type='90d').
--
-- Computes median/avg/min/max/count per SKU over the last 90 days of ebay_sales,
-- with IQR outlier filter [Q1 - 1.5*IQR, Q3 + 1.5*IQR] to drop mis-matched listings
-- and extreme anomalies. period_start is the "as of" date (end of rolling window).
--
-- Usage:
--   SELECT refresh_price_snapshots_90d();     -- manual refresh
--
-- Schedule (Supabase dashboard → Database → Extensions → enable pg_cron, then):
--   SELECT cron.schedule('valuation-90d', '0 6 * * *', $$SELECT refresh_price_snapshots_90d();$$);

CREATE OR REPLACE FUNCTION refresh_price_snapshots_90d()
RETURNS int
LANGUAGE plpgsql AS $$
DECLARE
  snapshot_date DATE := CURRENT_DATE;
  inserted_rows int;
BEGIN
  -- Idempotent re-run: wipe same-day snapshot before inserting.
  DELETE FROM price_snapshots
  WHERE period_type = '90d'
    AND period_start = snapshot_date
    AND currency = 'USD';

  WITH recent AS (
    SELECT sku, sold_price
    FROM ebay_sales
    WHERE sku IS NOT NULL
      AND sold_price IS NOT NULL
      AND sold_price > 0
      AND ended_at > NOW() - INTERVAL '90 days'
  ),
  iqr AS (
    SELECT sku,
           percentile_cont(0.25) WITHIN GROUP (ORDER BY sold_price) AS q1,
           percentile_cont(0.75) WITHIN GROUP (ORDER BY sold_price) AS q3
    FROM recent
    GROUP BY sku
    HAVING COUNT(*) >= 4
  ),
  filtered AS (
    SELECT r.sku, r.sold_price
    FROM recent r
    LEFT JOIN iqr i USING (sku)
    WHERE i.sku IS NULL
       OR r.sold_price BETWEEN (i.q1 - 1.5 * (i.q3 - i.q1))
                           AND (i.q3 + 1.5 * (i.q3 - i.q1))
  ),
  agg AS (
    SELECT sku,
           ROUND(percentile_cont(0.5) WITHIN GROUP (ORDER BY sold_price)::numeric, 2) AS median_price,
           ROUND(AVG(sold_price)::numeric, 2) AS avg_price,
           MIN(sold_price) AS min_price,
           MAX(sold_price) AS max_price,
           COUNT(*)::int   AS sale_count
    FROM filtered
    GROUP BY sku
  )
  INSERT INTO price_snapshots
    (sku, period_type, period_start, avg_price, median_price, min_price, max_price, sale_count, currency)
  SELECT sku, '90d', snapshot_date, avg_price, median_price, min_price, max_price, sale_count, 'USD'
  FROM agg;

  GET DIAGNOSTICS inserted_rows = ROW_COUNT;
  RETURN inserted_rows;
END;
$$;
