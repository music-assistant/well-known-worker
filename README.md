# music-assistant.io well-known Worker

Cloudflare Worker that serves `music-assistant.io/.well-known/*` from
`www.music-assistant.io`.

## Why

The website is hosted on Netlify, which 301-redirects the bare domain
(`music-assistant.io`) to `www.music-assistant.io`. App-link verification does
not follow redirects:

- iOS fetches `/.well-known/apple-app-site-association` (via Apple's CDN)
- Android fetches `/.well-known/assetlinks.json` (via Google Digital Asset Links)

So deeplinks on the bare domain failed to open the Music Assistant app, while
`www` links worked. This Worker answers bare-domain well-known requests with
the exact same files served on `www`, returning a 200 instead of the 301. The
files themselves still live in the website repo, so there is a single source
of truth.

Everything else on the bare domain keeps redirecting to `www` as before.

## Where it runs

- Cloudflare account: Open Home Foundation
- Zone: `music-assistant.io`
- Worker name: `music-assistant-well-known`
- Route: `music-assistant.io/.well-known/*` (bare domain only)
- `workers.dev` subdomain: disabled

First deployed 2026-11-30.

## Deploy

Node 26 (pinned in `.mise.toml`), pnpm, and wrangler logged into the Open Home
Foundation account (`pnpm exec wrangler whoami`). Wrangler is a project dev
dependency, no global install needed.

```sh
pnpm install
pnpm run check    # wrangler deploy --dry-run
pnpm run deploy   # wrangler deploy
pnpm run tail     # live request logs
```

## Verify

```sh
# Both should be 200 + application/json, no location header
curl -sI https://music-assistant.io/.well-known/apple-app-site-association
curl -sI https://music-assistant.io/.well-known/assetlinks.json

# Bare homepage should still 301 to www
curl -sI https://music-assistant.io/
```

Validators:

- Android: https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://music-assistant.io&relation=delegate_permission/common.handle_all_urls
  (pass = `statements` containing `io.music_assistant.client`; Google caches
  results for around 10 minutes)
- iOS: https://app-site-association.cdn-apple.com/a/v1/music-assistant.io
  (pass = 200 with the JSON; Apple's CDN also caches)

Devices only re-verify app links on app install or update.

## Rollback

```sh
pnpm exec wrangler delete music-assistant-well-known
```

This removes the Worker and its route; the bare domain goes back to Netlify's
301 for well-known files.
