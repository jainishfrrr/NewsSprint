# NewsSprint

A guest-first news reader: React, React Router, Bootstrap 5 and a small Express server that keeps API keys off the client.

## Setup

Needs Node.js 20.12 or newer.

```bash
npm install
cp .env.example .env     # then add your keys
```

Development uses two terminals:

```bash
npm run server           # API on http://localhost:5050
npm start                # app on http://localhost:3000, /api is proxied
```

Production (one process serves the app and the API):

```bash
npm run serve            # builds, then serves on http://localhost:5050
```

This app now needs a Node host. A static-only host will show the pages but no news.

## Environment variables (`.env`, server only)

| Name | Required | Purpose |
| --- | --- | --- |
| `GNEWS_API_KEY` | yes | News from [GNews](https://gnews.io) |
| `AI_API_KEY` | for summaries | Key for an OpenAI-compatible chat completions API |
| `AI_BASE_URL` | for summaries | e.g. `https://api.openai.com/v1` |
| `AI_MODEL` | for summaries | A model name your provider offers |
| `API_PORT` | no | Default `5050` (`PORT` from a host takes priority) |
| `NEWS_CACHE_MINUTES` | no | Default `30` |
| `GNEWS_MIN_INTERVAL_MS` | no | Default `1100`; lower it on a paid GNews plan |

Without a key the related screen shows a setup message. `.env` is ignored by git. Never prefix a secret with `REACT_APP_`.

**Rotate your GNews key.** Earlier versions of this project had it written into the page source, so treat that key as public.

## Pages

`/` home, `/general` `/world` `/nation` `/business` `/technology` `/sports` `/entertainment` `/science` `/health`,
`/trending`, `/search`, `/feed`, `/bookmarks`, `/article/:id`, `/article/:id/summary`, `/stats`, `/settings`.

## Limitations

- **GNews free plan:** 100 requests a day, 1 per second, 10 articles per request, 12-hour delay, 30 days of history, excerpts only, non-commercial use. The server caches and queues requests, but a busy day can still use up the quota; older cached results are then shown.
- **Trending** is NewsSprint's own score (60% coverage shared across publishers, 40% freshness), not a global popularity ranking. "Popular on NewsSprint" counts opens in server memory and resets on restart.
- **AI summaries** are written from the headline, description and excerpt, not the full article. They are cached on the server and in the browser.
- **Notifications** work only while a NewsSprint tab is open (checked every 30 minutes). There is no background push; that would need VAPID keys, stored subscriptions and a scheduler. Browsers allow notifications only on HTTPS or localhost.
- **Guest data** (theme, country, bookmarks, interests, statistics) lives in this browser's `localStorage` and does not sync between devices.
- **Shared article links** resolve only while the server still remembers the article (it is kept in memory).
- Behind a reverse proxy, rate limits apply to the proxy's address unless you configure Express `trust proxy`.

## Project layout

```
server/            Express API: GNews client, AI summaries, limits
src/services/      The single frontend API client
src/context/       Theme, country, bookmarks, interests, statistics, alerts
src/hooks/         News loading, article lookup, notifications, storage
src/components/    Shared UI
src/pages/         One file per page (all nine categories share CategoryPage)
src/utils/         Trending, recommendation and statistics logic
```

## Tests

```bash
npm test                 # frontend
npm run test:server      # API, against a local stand-in for GNews and the AI provider
```
