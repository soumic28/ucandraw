# uCanDraw

A collaborative infinite canvas platform built with React, Konva, Fastify, and Drizzle ORM — inspired by Excalidraw, Figma, and Miro.

---

## Features

### Canvas
- Infinite canvas with smooth zoom and pan
- Dot-grid background that scales with zoom
- Camera-based viewport (shapes never move, only the view does)

### Drawing Tools
| Tool | Shortcut | Description |
|------|----------|-------------|
| Select | `V` | Click to select, Shift+click for multi-select, drag handles to resize/rotate |
| Hand | `H` | Pan the canvas by dragging |
| Rectangle | `R` | Click and drag to draw rectangles |
| Circle | `O` | Click and drag to draw ellipses |
| Arrow | `A` | Click and drag to draw directional arrows |
| Pencil | `P` | Freehand drawing with smooth curves |
| Text | `T` | Click to place editable text |
| Eraser | `E` | Click shapes to delete them |

### Editing
- Resize and rotate any shape with transform handles
- Nudge selected shapes with arrow keys (Shift for bigger steps)
- Copy / Paste (`Ctrl+C` / `Ctrl+V`) with automatic offset
- Cut (`Ctrl+X`)
- Select all (`Ctrl+A`)
- Delete selected shapes (`Delete` / `Backspace`)
- Undo / Redo (`Ctrl+Z` / `Ctrl+Y`)

### Style Controls
- Stroke color picker
- Fill color picker with transparent toggle (`∅`)
- Stroke width selector (1–8px)

### Persistence
- Save projects to PostgreSQL via REST API
- Load and switch between projects
- Editable project title (click to rename inline)

### Export
- **PNG** — high-res (2×) raster export
- **SVG** — vector export
- **JSON** — raw canvas state for backup or import

### Theming
- Light and dark mode
- Toggle with the moon/sun button in the header
- Preference persisted in `localStorage` — survives page refresh
- Canvas background, grid, toolbar, modals all theme-aware
- Default stroke color automatically adapts (dark on light, light on dark)

### Real-time Collaboration (Phase 4)
- Open the same project in multiple browser tabs or share with others
- Live cursors — see every collaborator's cursor with their name label in a unique color
- Presence avatars in the header show who's currently online with a green connected dot
- Shape changes sync across all connected clients via Yjs CRDT (conflict-free merging)
- Socket.IO WebSocket transport — auto-reconnects on network drops
- Room-based isolation — each project is its own room; users only see collaborators in the same project

---

## Tech Stack

### Frontend
| Package | Purpose |
|---------|---------|
| React 19 + TypeScript | UI framework |
| Vite 8 | Build tooling |
| Tailwind CSS v4 | Styling |
| Zustand | State management (canvas, history, theme, presence) |
| React Konva + Konva | Canvas rendering |
| Yjs | CRDT for conflict-free collaborative state |
| socket.io-client | WebSocket transport |
| Nanoid | Shape ID generation |

### Backend
| Package | Purpose |
|---------|---------|
| Fastify | HTTP server |
| Socket.IO | WebSocket server (collaboration rooms) |
| Yjs | Server-side CRDT document per room |
| Drizzle ORM | Database queries and schema |
| `postgres` | PostgreSQL driver |
| ioredis | Redis client (presence / caching) |
| Zod | Request validation |
| tsx | TypeScript execution for dev |

### Infrastructure
| Service | Purpose |
|---------|---------|
| PostgreSQL 16 | Primary database |
| Redis 7 | Presence & caching (Phase 4) |
| Docker Compose | Local dev containers |

---

## Project Structure

```
ucandraw/
├── src/                        # Frontend (React)
│   ├── canvas/
│   │   ├── CanvasStage.tsx     # Main Konva stage, all drawing logic + cursor emit
│   │   ├── collaboration/
│   │   │   ├── useCollaboration.ts  # Yjs + Socket.IO sync hook
│   │   │   ├── CollabContext.ts     # React context for cursor emitters
│   │   │   └── CursorOverlay.tsx    # Remote cursor rendering
│   │   ├── hooks/
│   │   │   └── useKeyboardShortcuts.ts
│   │   └── utils/
│   │       ├── screenToCanvas.ts
│   │       └── exportCanvas.ts
│   ├── components/
│   │   ├── toolbar/Toolbar.tsx
│   │   ├── ui/
│   │   │   ├── Header.tsx           # Title, Save, Export, Theme toggle
│   │   │   ├── ZoomIndicator.tsx
│   │   │   └── PresenceAvatars.tsx  # Online user avatars in header
│   │   └── modals/
│   │       └── ProjectsPanel.tsx
│   ├── services/api/
│   │   └── projects.ts         # REST API client
│   ├── store/
│   │   ├── canvasStore.ts      # Shapes, history, camera, clipboard
│   │   ├── presenceStore.ts    # Remote users & cursor positions
│   │   ├── themeStore.ts       # Light/dark theme with persistence
│   │   └── stageRef.ts         # Shared Konva stage ref for export
│   └── types/
│       ├── shapes.ts
│       └── index.ts
│
├── server/                     # Backend (Fastify + Socket.IO)
│   └── src/
│       ├── index.ts            # Server entry + Socket.IO mount
│       ├── db/
│       │   ├── index.ts        # Drizzle client
│       │   └── schema.ts       # projects + shapes tables
│       ├── websocket/
│       │   ├── index.ts        # Socket.IO event handlers
│       │   └── rooms.ts        # Yjs doc + presence per room
│       └── modules/projects/
│           └── projects.routes.ts  # CRUD API
│
├── docker-compose.yml          # PostgreSQL + Redis containers
└── .gitignore
```

---

## Deployment

### Recommended free-tier stack (no credit card anywhere)

| Layer | Service | Free tier | Credit card? |
|-------|---------|-----------|--------------|
| Frontend | Cloudflare Pages | Unlimited | No |
| Backend | **Render** | 750 hrs/month | No |
| PostgreSQL | Neon | 10 GB, never sleeps | No |
| Redis | Upstash | 10k req/day, never sleeps | No |
| Keep-alive | cron-job.org | Free pings | No |

> **Render sleeps after 15 min of inactivity.** We solve this by adding a free cron ping every 14 min via cron-job.org — the server stays awake as long as there's traffic.

---

### Step 1 — PostgreSQL on Neon (2 min)

1. Sign up at [neon.tech](https://neon.tech) — GitHub login works
2. **New Project** → give it a name → click **Create project**
3. On the dashboard copy the **Connection string** — looks like:
   ```
   postgresql://user:password@ep-xyz.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
4. Save it — this becomes `DATABASE_URL`

---

### Step 2 — Redis on Upstash (2 min)

1. Sign up at [upstash.com](https://upstash.com) — GitHub login works
2. **Create Database** → pick a name → region closest to your Railway region → **Create**
3. Copy the **Redis URL** from the **Details** tab — it starts with `rediss://`
4. Save it — this becomes `REDIS_URL`

---

### Step 3 — Backend on Render (5 min)

1. Sign up at [render.com](https://render.com) — GitHub login, no credit card
2. **New → Web Service → Connect GitHub repo**
3. Settings:

   | Setting | Value |
   |---------|-------|
   | Root directory | `server` |
   | Runtime | Docker |
   | Branch | `main` |

4. Under **Environment Variables** add:

   | Variable | Value |
   |----------|-------|
   | `DATABASE_URL` | Paste from Neon |
   | `REDIS_URL` | Paste from Upstash |
   | `PORT` | `3001` |
   | `NODE_ENV` | `production` |
   | `CORS_ORIGIN` | `https://<your-app>.pages.dev` *(fill in after step 4)* |

5. Click **Create Web Service** — Render builds and gives you a URL like `https://ucandraw-server.onrender.com`
6. Open **Render Shell** tab and run once:
   ```bash
   npm run db:push
   ```

### Step 3b — Keep-alive ping (2 min, prevents Render sleep)

1. Go to [cron-job.org](https://cron-job.org) — free, no card, GitHub login
2. **CREATE CRONJOB**:

   | Field | Value |
   |-------|-------|
   | URL | `https://ucandraw-server.onrender.com/health` |
   | Schedule | Every **14 minutes** |
   | Request method | GET |

3. Save — that's it. The server now stays awake 24/7.

---

### Step 4 — Frontend on Cloudflare Pages (3 min)

1. Push this repo to GitHub
2. Go to [Cloudflare Pages](https://pages.cloudflare.com) → **Create application → Connect to Git**
3. Build settings:

   | Setting | Value |
   |---------|-------|
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Root directory | *(leave blank)* |

4. **Settings → Environment Variables → Production**:

   | Variable | Value |
   |----------|-------|
   | `VITE_API_URL` | `https://ucandraw-server.onrender.com/api` |
   | `VITE_WS_URL` | `https://ucandraw-server.onrender.com` |

5. Trigger a redeploy — Cloudflare bakes the env vars into the Vite bundle at build time
6. Copy your Pages URL (e.g. `https://ucandraw.pages.dev`) and paste it into Railway's `CORS_ORIGIN` variable

The `public/_redirects` and `public/_headers` files are already in the repo — Cloudflare picks them up automatically.

---

### WebSocket note
Cloudflare's proxy has a 100-second timeout on HTTP long-polling. The app already uses `transports: ['websocket']` only, so WebSockets work fine through Cloudflare with no extra config.

---

## Getting Started (local)

### Prerequisites
- Node.js 20+
- Docker Desktop

### 1. Start the database containers

```bash
docker compose up -d
```

This starts:
- PostgreSQL on `localhost:5432`
- Redis on `localhost:6379`

### 2. Set up the backend

```bash
cd server
cp .env.example .env
npm install
npm run db:push   # push schema to PostgreSQL
npm run dev       # starts on http://localhost:3001
```

### 3. Start the frontend

```bash
# from the root ucandraw/ directory
npm install
npm run dev       # starts on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173).

---

## Environment Variables

**`server/.env`**
```env
DATABASE_URL=postgres://ucandraw:ucandraw_secret@localhost:5432/ucandraw
REDIS_URL=redis://localhost:6379
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

**Frontend** (optional — create `.env.local` at root)
```env
VITE_API_URL=http://localhost:3001/api
VITE_WS_URL=http://localhost:3001
```

---

## API Reference

### REST
| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/projects` | List all projects |
| `POST` | `/api/projects` | Create a new project |
| `GET` | `/api/projects/:id` | Get project with all shapes |
| `PUT` | `/api/projects/:id` | Update title and/or shapes snapshot |
| `DELETE` | `/api/projects/:id` | Delete project and all its shapes |
| `GET` | `/health` | Health check |

### WebSocket Events (Socket.IO)
| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `room:join` | client → server | `{ projectId, name }` | Join a collaboration room |
| `yjs:init` | server → client | `{ update, userId, color }` | Full Yjs doc state on join |
| `yjs:update` | both | `{ projectId, update }` | Incremental Yjs CRDT update |
| `cursor:move` | client → server | `{ projectId, x, y }` | Canvas cursor position |
| `cursor:move` | server → client | `{ userId, x, y, color }` | Another user's cursor |
| `cursor:leave` | both | `{ projectId? / userId }` | Cursor left canvas |
| `presence:update` | server → client | `RemoteUser[]` | Full presence list |

---

## Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Select tool | `V` |
| Hand tool | `H` |
| Rectangle | `R` |
| Circle | `O` |
| Arrow | `A` |
| Pencil | `P` |
| Text | `T` |
| Eraser | `E` |
| Undo | `Ctrl+Z` |
| Redo | `Ctrl+Y` or `Ctrl+Shift+Z` |
| Copy | `Ctrl+C` |
| Paste | `Ctrl+V` |
| Cut | `Ctrl+X` |
| Select all | `Ctrl+A` |
| Delete selected | `Delete` / `Backspace` |
| Nudge | `Arrow keys` |
| Nudge (large) | `Shift+Arrow keys` |
| Cancel / Select | `Escape` |

---

## Roadmap

- [x] Phase 1 — Infinite canvas, core drawing tools
- [x] Phase 2 — Arrow tool, copy/paste, keyboard nudge
- [x] Phase 3 — Persistence (Fastify + Drizzle + PostgreSQL), export (PNG/SVG/JSON)
- [x] Theming — Light / dark mode (theme-aware stroke defaults)
- [x] Phase 4 — Real-time collaboration (Socket.IO + Yjs CRDT + live cursors + presence avatars)
- [ ] Phase 5 — Auth, version history, comments, AI diagrams

---

## License

MIT
