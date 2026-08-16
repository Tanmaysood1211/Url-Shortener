const express = require('express');
const rateLimit = require('express-rate-limit');
const { createShortUrl, redirectToOriginal } = require('../controllers/urlController');

const router = express.Router();

// Rate limit only the creation endpoint — the redirect endpoint should stay
// fast and open since that's the "hot path" real users hit via shared links.
const createLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '30', 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later' }
});

router.post('/api/shorten', createLimiter, createShortUrl);
router.get('/:code', redirectToOriginal);

module.exports = router;
