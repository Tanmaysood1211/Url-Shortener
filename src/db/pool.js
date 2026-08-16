const { Pool } = require('pg');

// A connection pool (not a single client) is what lets us handle many
// concurrent requests without opening/closing a TCP connection to Postgres
// on every single query. Express request handlers just borrow a client
// from the pool, run their query, and return it.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,                     // max simultaneous clients in the pool
  idleTimeoutMillis: 30000,    // close idle clients after 30s
  connectionTimeoutMillis: 5000
});

pool.on('error', (err) => {
  // Fires on idle client errors (e.g. dropped connections) — log, don't crash.
  console.error('Unexpected PostgreSQL pool error', err);
});

module.exports = pool;
