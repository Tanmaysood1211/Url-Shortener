![Project Banner](./banner.png)

🔗 High-Performance URL Shortener

A backend URL shortening service built with **Node.js**, **Express**, **PostgreSQL**, and **Redis** — designed to handle high-traffic redirects with low-latency caching.

**Created by Tanmay Sood**

## Features

- 🔗 Shorten any long URL into a compact, unique short code
- ⚡ Redis caching layer (cache-aside pattern) for fast redirects, falling back to PostgreSQL on cache misses
- 🔢 Base62-encoded short codes derived from auto-increment IDs — collision-free by design
- 🛡️ Input validation (Zod) and rate limiting to prevent abuse
- 📊 Click tracking on every redirect
- 🐳 Fully Dockerized Postgres + Redis for a one-command local setup

## Tech Stack

`Node.js` · `Express` · `PostgreSQL` · `Redis` · `Zod` · `Docker`

## Getting Started

```bash
cp .env.example .env
docker compose up -d
npm install
npm run migrate
npm run dev
```

Server runs at `http://localhost:3000`.

## API Reference

**Create a short URL**
