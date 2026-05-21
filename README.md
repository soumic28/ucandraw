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

## Getting Started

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
