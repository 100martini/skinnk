# Skinny link? skinnk ↔

url shortener that actually shortens things.

## quickest start (docker)

```bash
make up
```

that's it. open `http://localhost:3001`. the first run creates a `.env` with a random database password.

## production

1. point a domain's DNS (A/AAAA record) at your server
2. edit `.env`:
   ```bash
   DOMAIN=sknk.example.com
   BASE_URL=https://sknk.example.com
   ```
3. run:
   ```bash
   make prod
   ```

caddy sits in front and handles https certificates automatically. the app itself only listens on `127.0.0.1:3001`, so it's never exposed without tls.

what you get out of the box:

- links belong to the browser that made them. each browser gets a random private token (stored in localStorage) and only sees and manages its own links. clearing site data means losing access to those links (the links keep working)
- strict content security policy, hsts and the rest of helmet's headers
- non-root container, health checks, graceful shutdown, log rotation
- hashed static assets cached for a year, html never cached
- 302 redirects with `no-store`, so every click is counted and expired links stop working immediately
- no visitor ip addresses stored. dedup happens in memory

## features

- REST API with full CRUD for links
- 301 redirects with click tracking
- 7-day analytics with daily breakdown and top referrers
- QR code generation (png and svg)
- server-side url and slug validation
- auto-generated 6-char slugs (nanoid)
- link expiry with configurable TTL (1-90 days)
- graveyard cron that auto-deletes expired links after 7 day grace period
- click deduplication (same IP, same link, 60 second window, in memory only)
- per-browser link ownership
- per-IP creation rate limit (10 links/minute)
- global API rate limiting (100 req/15min)
- optional admin API key (x-api-key header) that can see and manage every link
- branded 404/410 error pages for dead and expired links
- bulk delete (up to 50 at once)

## manual start

### backend

```bash
cd src
npm install
cp .env.example .env
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

### frontend

```bash
cd src/client
npm install
npm run dev
```

## api access

every `/api` request (except qr codes) needs an `x-skinnk-owner` header: any random string of 32 to 128 letters, digits, `-` or `_`. it acts as your identity, so keep it secret. the web ui generates one for you.

```bash
curl -X POST http://localhost:3001/api/links \
  -H "Content-Type: application/json" \
  -H "x-skinnk-owner: $(openssl rand -hex 32)" \
  -d '{"url":"https://example.com","expiresInDays":7}'
```

set `API_KEY` in `.env` to get an admin key: requests with a matching `x-api-key` header can see and manage every link. a wrong key gets a 403.

## makefile commands

| command | what it does |
|---|---|
| `make up` | build and start everything (local) |
| `make prod` | start with https via caddy |
| `make down` | stop and remove containers |
| `make restart` | restart the api |
| `make logs` | tail api logs |
| `make seed` | seed test data |
| `make test` | create a link and list all links |
| `make health` | check if the api is alive |
| `make shell` | open a shell in the api container |
| `make db-shell` | open psql in the database |
| `make clean` | nuke everything including data |
| `make status` | show container status |

## api

| method | endpoint | what |
|---|---|---|
| POST | /api/links | create a link (10/min per IP) |
| GET | /api/links | list links (paginated, searchable) |
| GET | /api/links/:slug | get one link |
| GET | /api/links/:slug/stats | analytics (clicks, referrers, 7d breakdown) |
| GET | /api/links/:slug/qr | qr code (png or svg) |
| PATCH | /api/links/:slug | update destination or expiry |
| DELETE | /api/links/:slug | delete a link |
| POST | /api/links/bulk-delete | delete multiple links |
| GET | /api/stats | global stats |
| GET | /:slug | redirect (302) + track click |
| GET | /health | health check |

## tech

express, prisma, postgresql, react, vite, nanoid, qrcode, helmet, docker

---

But the question is, does size really matter?
