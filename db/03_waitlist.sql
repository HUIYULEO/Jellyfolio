-- Waitlist — email capture from the landing page.
-- Anonymous inserts allowed (public form), no reads exposed to anon/authenticated.
-- Admin reads via service_role key (bypasses RLS).

CREATE TABLE IF NOT EXISTS waitlist (
    id          BIGSERIAL PRIMARY KEY,
    email       TEXT NOT NULL UNIQUE,
    source      TEXT,            -- e.g. 'home_cta', 'product_detail_cta'
    referrer    TEXT,             -- optional, document.referrer
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_waitlist_created_at ON waitlist(created_at DESC);

ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can join waitlist"
    ON waitlist FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);
