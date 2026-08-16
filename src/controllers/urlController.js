const pool = require('../db/pool');
const { redisClient } = require('../config/redisClient');
const base62 = require('../utils/base62');
const { createUrlSchema } = require('../validators/urlValidator');

const CACHE_TTL = parseInt(process.env.CACHE_TTL_SECONDS || '86400', 10);
const cacheKey = (code) => `short_url:${code}`;

/**
 * WRITE PATH — POST /api/shorten
 * 1. Validate the incoming URL
 * 2. Insert a row (without a short_code yet) to get an auto-increment id
 * 3. Derive the short_code from that id via base62 encoding
 * 4. Update the row with the final short_code
 * 5. Return the short URL to the client
 */
async function createShortUrl(req, res) {
  const parsed = createUrlSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Validation failed',
      details: parsed.error.issues.map((i) => i.message)
    });
  }

  const { url } = parsed.data;

  try {
    // Insert first to get the auto-increment id, then derive the code from it.
    // This guarantees uniqueness with zero collision-retry logic.
    const insertResult = await pool.query(
      `INSERT INTO urls (short_code, original_url) VALUES ('', $1) RETURNING id`,
      [url]
    );
    const id = insertResult.rows[0].id;
    const shortCode = base62.encode(id);

    await pool.query(`UPDATE urls SET short_code = $1 WHERE id = $2`, [shortCode, id]);

    const shortUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/${shortCode}`;
    return res.status(201).json({ shortCode, shortUrl, originalUrl: url });
  } catch (err) {
    console.error('createShortUrl error:', err.message);
    return res.status(500).json({ error: 'Failed to create short URL' });
  }
}

/**
 * READ PATH — GET /:code
 * 1. Check Redis first (cache-aside pattern)
 * 2. On cache HIT: redirect immediately, no DB hit
 * 3. On cache MISS: query Postgres, populate the cache for next time, then redirect
 * 4. Click count is incremented asynchronously (doesn't block the redirect)
 */
async function redirectToOriginal(req, res) {
  const { code } = req.params;

  try {
    // 1. Try cache first
    const cached = await redisClient.get(cacheKey(code));
    if (cached) {
      incrementClickCount(code); // fire-and-forget, don't await
      return res.redirect(302, cached);
    }

    // 2. Cache miss -> hit Postgres
    const result = await pool.query(
      `SELECT original_url FROM urls WHERE short_code = $1`,
      [code]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Short URL not found' });
    }

    const { original_url: originalUrl } = result.rows[0];

    // 3. Populate cache for next time (don't block the redirect on this)
    redisClient.set(cacheKey(code), originalUrl, { EX: CACHE_TTL }).catch((err) =>
      console.error('Redis SET failed:', err.message)
    );

    incrementClickCount(code); // fire-and-forget

    return res.redirect(302, originalUrl);
  } catch (err) {
    console.error('redirectToOriginal error:', err.message);
    return res.status(500).json({ error: 'Something went wrong' });
  }
}

// Fire-and-forget click counter — we don't want analytics writes to slow down redirects
function incrementClickCount(code) {
  pool
    .query(`UPDATE urls SET click_count = click_count + 1 WHERE short_code = $1`, [code])
    .catch((err) => console.error('Click count update failed:', err.message));
}

module.exports = { createShortUrl, redirectToOriginal };
