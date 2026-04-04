# MoodScape Generator

MoodScape Generator is a monorepo for a mood-driven ambient music experience. The main app lives in `artifacts/moodscape` and uses the free iTunes Search API to load preview tracks by mood.

## What’s inside

- `artifacts/moodscape` - the frontend MoodScape experience
- `artifacts/api-server` - the Express API server
- `lib/api-client-react` - generated React API client utilities
- `lib/api-zod` - generated Zod schemas and API helpers
- `db` - database schema package
- `scripts` - workspace scripts

## Run locally

Install dependencies first:

```bash
pnpm install
```

Start the frontend:

```bash
pnpm -C artifacts/moodscape run dev
```

Start the API server:

```bash
pnpm -C artifacts/api-server run dev
```

The frontend runs on `http://localhost:5173` by default and the API runs on `http://localhost:3000`.

## Verify it works

Open the MoodScape app and confirm:

1. A mood can be selected.
2. Tracks load from the music API.
3. Playback controls work.
4. Liked songs persist and can be played from the liked list.

You can also check the API health endpoint:

```bash
Invoke-WebRequest -Uri http://localhost:3000/api/healthz -UseBasicParsing | Select-Object -ExpandProperty Content
```

## Notes

- This workspace is configured for `pnpm`.
- The music player uses iTunes preview URLs, so playback is limited to preview clips.
- The favicon is a custom SVG stored in `artifacts/moodscape/public/favicon.svg`.