const { createClient } = require('redis');

const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redisClient.on('error', (err) => {
  // Log but don't crash the app — Redis is a cache, not the source of truth.
  // If it's down, the app should still work (just slower, hitting Postgres directly).
  console.error('Redis client error', err);
});

let isConnected = false;

async function connectRedis() {
  if (!isConnected) {
    await redisClient.connect();
    isConnected = true;
    console.log('Connected to Redis');
  }
}

module.exports = { redisClient, connectRedis };
