-- Jellyfolio Database Schema (Supabase / PostgreSQL)

-- ============================================================
-- 1. products — 产品主表
-- ============================================================
CREATE TABLE products (
    sku             TEXT PRIMARY KEY,
    name            TEXT NOT NULL,
    base_name       TEXT,
    is_retired      BOOLEAN DEFAULT FALSE,
    released_at     DATE,
    retired_at      DATE,
    retail_price    DECIMAL(10,2),
    size            TEXT,
    dimensions      TEXT,
    material        TEXT,
    inner_filling   TEXT,
    eye_type        TEXT,
    color           TEXT,
    categories      TEXT[],
    description     TEXT,
    image_url       TEXT,
    jj_url          TEXT,
    detail_scraped  BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_products_base_name ON products(base_name);
CREATE INDEX idx_products_is_retired ON products(is_retired);

-- ============================================================
-- 2. ebay_sales — eBay 成交记录
-- ============================================================
CREATE TABLE ebay_sales (
    item_id         TEXT PRIMARY KEY,
    sku             TEXT REFERENCES products(sku),
    search_query    TEXT,
    title           TEXT,
    condition       TEXT,
    listing_type    TEXT,
    sold_price      DECIMAL(10,2),
    sold_currency   TEXT,
    shipping_price  DECIMAL(10,2),
    shipping_type   TEXT,
    total_price     DECIMAL(10,2),
    ended_at        TIMESTAMPTZ,
    url             TEXT,
    scraped_at      TIMESTAMPTZ
);

CREATE INDEX idx_ebay_sales_sku_ended ON ebay_sales(sku, ended_at DESC);
CREATE INDEX idx_ebay_sales_query_ended ON ebay_sales(search_query, ended_at DESC);

-- ============================================================
-- 3. price_snapshots — 价格趋势快照
-- ============================================================
CREATE TABLE price_snapshots (
    id              SERIAL PRIMARY KEY,
    sku             TEXT REFERENCES products(sku),
    search_query    TEXT,
    period_type     TEXT NOT NULL,
    period_start    DATE NOT NULL,
    avg_price       DECIMAL(10,2),
    median_price    DECIMAL(10,2),
    min_price       DECIMAL(10,2),
    max_price       DECIMAL(10,2),
    sale_count      INTEGER,
    currency        TEXT DEFAULT 'USD',
    created_at      TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT chk_sku_or_query CHECK (sku IS NOT NULL OR search_query IS NOT NULL)
);

CREATE UNIQUE INDEX uq_price_snapshots
ON price_snapshots (
    COALESCE(sku, ''),
    COALESCE(search_query, ''),
    period_type,
    period_start,
    currency
);

CREATE INDEX idx_snapshots_sku_period ON price_snapshots(sku, period_type, period_start DESC);

-- ============================================================
-- 4. user_collections — 用户收藏
-- ============================================================
CREATE TABLE user_collections (
    id              SERIAL PRIMARY KEY,
    user_id         UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    sku             TEXT REFERENCES products(sku),
    purchase_price  DECIMAL(10,2),
    purchase_date   DATE,
    notes           TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT uq_user_sku UNIQUE (user_id, sku)
);

CREATE INDEX idx_user_collections_user ON user_collections(user_id);

-- ============================================================
-- updated_at 自动更新触发器
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- RLS (行级安全) — user_collections
-- ============================================================
ALTER TABLE user_collections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own collections"
    ON user_collections FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own collections"
    ON user_collections FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own collections"
    ON user_collections FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own collections"
    ON user_collections FOR DELETE
    USING (auth.uid() = user_id);
