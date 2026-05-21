# Deployment Reference

All credentials and environment setup for uCanDraw production deployment.

---

## Services

| Layer | Service | URL |
|-------|---------|-----|
| Frontend | Cloudflare Pages | `https://ucandraw.soumicsarkar.workers.dev` |
| Backend | Fly.io | `https://ucandraw.fly.dev` *(confirm after first deploy)* |
| Database | Neon PostgreSQL | `ep-dry-waterfall-ap0w7ed7-pooler.c-7.us-east-1.aws.neon.tech` |
| Cache | Upstash Redis | `organic-marten-132716.upstash.io` |

---

## Fly.io — Backend Secrets

Set via dashboard (**ucandraw app → Secrets**) or CLI:

```bash
fly secrets set \
  DATABASE_URL="postgresql://neondb_owner:npg_kMASm6yU0Bew@ep-dry-waterfall-ap0w7ed7-pooler.c-7.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require" \
  REDIS_URL="rediss://default:gQAAAAAAAgZsAAIgcDEwODI1ZDZjN2YzNTg0MzU2YTAyYWUxNzI2ZDhkYjEyNQ@organic-marten-132716.upstash.io:6379" \
  CORS_ORIGIN="https://ucandraw.soumicsarkar.workers.dev"
```

| Secret | Value |
|--------|-------|
| `DATABASE_URL` | `postgresql://neondb_owner:npg_kMASm6yU0Bew@ep-dry-waterfall-ap0w7ed7-pooler.c-7.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require` |
| `REDIS_URL` | `rediss://default:gQAAAAAAAgZsAAIgcDEwODI1ZDZjN2YzNTg0MzU2YTAyYWUxNzI2ZDhkYjEyNQ@organic-marten-132716.upstash.io:6379` |
| `CORS_ORIGIN` | `https://ucandraw.soumicsarkar.workers.dev` |

> **Note:** `rediss://` (double-s) = TLS. Upstash requires TLS in production.

These are already baked into `server/fly.toml` as comments for reference.

---

## Cloudflare Pages — Frontend Environment Variables

Set at: **Pages project → Settings → Environment Variables → Production**

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | `https://ucandraw.fly.dev/api` |
| `VITE_WS_URL` | `https://ucandraw.fly.dev` |

After adding, click **Save and Deploy** (or trigger a new deploy) so Vite bakes the URLs into the bundle.

---

## One-time: Push DB Schema

Run once after the first successful Fly.io deploy:

```bash
# Option A — Fly CLI
fly ssh console --app ucandraw --command "npm run db:push"

# Option B — Fly dashboard
# App → Monitoring → Console → type: npm run db:push
```

This pushes the Drizzle schema (`projects` + `shapes` tables) to Neon.

---

## Local Development

`server/.env` (already configured — do not commit changes to this file):

```env
DATABASE_URL=postgres://ucandraw:ucandraw_secret@localhost:5432/ucandraw
REDIS_URL=redis://localhost:6380
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

`.env.local` at repo root (already configured):

```env
VITE_API_URL=http://localhost:3001/api
VITE_WS_URL=http://localhost:3001
```

Start local containers:

```bash
docker compose up -d
```

---

## Fly.io Deploy Settings

When deploying via Fly.io dashboard from GitHub:

| Field | Value |
|-------|-------|
| App name | `ucandraw` |
| Branch | `main` |
| Current Working Directory | `server` |
| Config path | `fly.toml` |

`server/fly.toml` is committed to the repo — Fly resolves it as `server/fly.toml`.

---

## Checklist

- [ ] Fly.io deploy succeeds (green build)
- [ ] Fly.io secrets set (`DATABASE_URL`, `REDIS_URL`, `CORS_ORIGIN`)
- [ ] DB schema pushed via `npm run db:push`
- [ ] Cloudflare Pages env vars set (`VITE_API_URL`, `VITE_WS_URL`)
- [ ] Cloudflare Pages redeploy triggered
- [ ] Test: open `https://ucandraw.soumicsarkar.workers.dev` → create a project → draw a shape → save
- [ ] Test: open same project in two tabs → confirm live cursors and shape sync
