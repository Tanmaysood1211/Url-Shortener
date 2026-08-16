const { z } = require('zod');

// Validates the body of POST /api/shorten
const createUrlSchema = z.object({
  url: z
    .string({ required_error: 'url is required' })
    .trim()
    .url({ message: 'Must be a valid URL, e.g. https://example.com/page' })
    .max(2048, { message: 'URL is too long' })
});

module.exports = { createUrlSchema };
