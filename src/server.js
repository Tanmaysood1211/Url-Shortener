require('dotenv').config();
const app = require('./app');
const { connectRedis } = require('./config/redisClient');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await connectRedis();
    app.listen(PORT, () => {
      console.log(`URL shortener running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
