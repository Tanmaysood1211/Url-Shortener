-- URL shortener schema
-- Design notes:
--   * short_code is the public-facing lookup key -> UNIQUE + indexed for fast reads
--   * id is a bigserial, used internally to derive the base62 short_code deterministically
--   * click_count is denormalized here for simplicity; move to a separate
--     click_events table later if you want per-click analytics (referrer, IP, timestamp)

CREATE TABLE IF NOT EXISTS urls (
    id BIGSERIAL PRIMARY KEY,
    short_code VARCHAR(12) NOT NULL UNIQUE,
    original_url TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ,
    click_count BIGINT NOT NULL DEFAULT 0
);

-- short_code is already UNIQUE (which creates an index), but we make it explicit
-- since this is the hottest lookup path in the whole app (every redirect hits it)
CREATE UNIQUE INDEX IF NOT EXISTS idx_urls_short_code ON urls (short_code);

-- Useful if you later add "list my recent links" type features
CREATE INDEX IF NOT EXISTS idx_urls_created_at ON urls (created_at DESC);
