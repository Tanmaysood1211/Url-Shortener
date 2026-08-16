// Base62 encoding: turns a numeric DB id into a short, URL-safe string.
// Using the id (not a random string) guarantees uniqueness for free —
// no collision checks, no retries needed on insert.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const BASE = ALPHABET.length; // 62

function encode(num) {
  if (num === 0) return ALPHABET[0];
  let result = '';
  let n = num;
  while (n > 0) {
    result = ALPHABET[n % BASE] + result;
    n = Math.floor(n / BASE);
  }
  return result;
}

function decode(str) {
  let num = 0;
  for (const char of str) {
    num = num * BASE + ALPHABET.indexOf(char);
  }
  return num;
}

module.exports = { encode, decode };
