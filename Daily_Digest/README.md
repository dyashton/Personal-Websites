# Daily Digest

A private, GitHub-inspired reader for the daily research, news, and technology updates sent by Grokbot.

## Stack

- React + Vite
- Cloudflare Workers (static assets and API in one deployment)
- Cloudflare D1 (SQLite)

## Local development

1. Create a D1 database and copy its ID into `wrangler.jsonc`:

   ```sh
   npm run db:create
   ```

2. Apply the schema locally:

   ```sh
   npm run db:migrate:local
   ```

3. Create `.dev.vars` from `.dev.vars.example`:

   ```text
   INGEST_TOKEN=replace-with-a-long-random-token
   ```

4. Start the app:

   ```sh
   npm run dev
   ```

The UI reads from `GET /api/items`. A new local database starts empty and displays the built-in empty state until an item is ingested.

## Grokbot API

The ingestion and correction routes require the token configured as `INGEST_TOKEN`:

```sh
curl -X POST http://localhost:5173/api/items \
  -H "Authorization: Bearer replace-with-a-long-random-token" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "comp-chem",
    "title": "A useful paper",
    "summary": "A short explanation of why this is relevant.",
    "url": "https://example.com/paper",
    "source": "Example Journal",
    "publishedAt": "2026-09-20T08:00:00Z",
    "tags": ["molecular-dynamics", "methods"]
  }'
```

Allowed categories are `comp-chem`, `daily-news`, and `tech-radar`. The source URL is unique, so retries are safe and return `409` when the item already exists.

For the reader, the API supports:

- `GET /api/items?category=comp-chem&q=search&date=2026-09-20&page=1&limit=20`
- `GET /api/items/:id`
- `PATCH /api/items/:id` (token required)
- `DELETE /api/items/:id` (token required)

## Deploy to Cloudflare

The repository is configured for a single Cloudflare Workers deployment. It serves the React SPA from Workers Assets and routes `/api/*` to the Worker.

1. Authenticate Wrangler:

   ```sh
   npx wrangler login
   ```

2. Create the production D1 database and put the returned ID in `wrangler.jsonc`:

   ```sh
   npm run db:create
   ```

3. Apply the schema remotely:

   ```sh
   npm run db:migrate:remote
   ```

4. Set the production ingestion secret interactively:

   ```sh
   npx wrangler secret put INGEST_TOKEN
   ```

5. Validate and deploy:

   ```sh
   npm run deploy:dry
   npm run deploy
   ```

Do not commit `.dev.vars`, `.dev.vars.example` values containing real secrets, or the production token.
