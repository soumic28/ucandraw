# Excalidraw-like Collaborative Whiteboard Platform

## Full System Architecture & Engineering Blueprint

---

# 1. Project Vision

Build a scalable collaborative infinite canvas platform similar to:

* Excalidraw
* Miro
* Figma

Core capabilities:

* Infinite canvas
* Real-time collaboration
* Multiplayer presence
* Shape editing
* Zoom/pan
* Export system
* Persistent projects
* Live cursors
* Offline sync
* Version history

---

# 2. Recommended Final Tech Stack

## Frontend

| Technology         | Purpose                     |
| ------------------ | --------------------------- |
| React + TypeScript | Main frontend               |
| Vite               | Build tooling               |
| TailwindCSS        | Styling                     |
| Zustand            | State management            |
| React Konva        | Canvas rendering            |
| RoughJS            | Hand-drawn sketch rendering |
| React Query        | API state                   |
| Framer Motion      | UI animations               |
| Yjs                | Real-time CRDT syncing      |

---

## Backend

| Technology | Purpose             |
| ---------- | ------------------- |
| Node.js    | Runtime             |
| Fastify    | Backend framework   |
| PostgreSQL | Main database       |
| Redis      | Presence & caching  |
| Socket.IO  | Real-time transport |
| Drizzle     | ORM                 |
| BullMQ     | Background jobs     |

---

## Infrastructure

| Service          | Purpose          |
| ---------------- | ---------------- |
| Vercel           | Frontend hosting |
| Railway / Render | Backend hosting  |
| Supabase / Neon  | PostgreSQL       |
| Cloudflare R2    | File storage     |
| Docker           | Containerization |

---

# 3. High-Level Architecture

```text
                        ┌────────────────────┐
                        │     Frontend       │
                        │ React + Konva App  │
                        └─────────┬──────────┘
                                  │
                     REST + WebSocket Layer
                                  │
             ┌────────────────────┴──────────────────┐
             │                                       │
     ┌───────▼────────┐                    ┌────────▼────────┐
     │  API Server    │                    │  Realtime Node  │
     │ Fastify + REST │                    │ Socket.IO + Yjs │
     └───────┬────────┘                    └────────┬────────┘
             │                                       │
             │                                       │
     ┌───────▼────────┐                    ┌────────▼────────┐
     │ PostgreSQL DB  │                    │      Redis      │
     │ Drizzle ORM     │                    │ Presence Cache  │
     └────────────────┘                    └─────────────────┘
```

---

# 4. Frontend Architecture

## Folder Structure

```bash
src/
│
├── app/
│   ├── routes/
│   ├── layouts/
│   └── providers/
│
├── canvas/
│   ├── engine/
│   ├── renderer/
│   ├── tools/
│   ├── shapes/
│   ├── hooks/
│   ├── utils/
│   ├── selection/
│   ├── history/
│   └── collaboration/
│
├── components/
│   ├── toolbar/
│   ├── sidebar/
│   ├── modals/
│   └── ui/
│
├── store/
│   ├── canvasStore.ts
│   ├── toolStore.ts
│   ├── historyStore.ts
│   └── presenceStore.ts
│
├── services/
│   ├── api/
│   ├── websocket/
│   └── auth/
│
├── lib/
├── hooks/
├── types/
└── pages/
```

---

# 5. Canvas Rendering Engine

## Rendering Pipeline

```text
User Input
   ↓
Canvas Event System
   ↓
Tool Processor
   ↓
Shape State Update
   ↓
Renderer Engine
   ↓
Konva Layer Draw
```

---

## Recommended Rendering Layers

```text
Stage
 ├── Background Layer
 ├── Grid Layer
 ├── Shapes Layer
 ├── Selection Layer
 ├── Cursor Layer
 └── UI Overlay Layer
```

---

# 6. Shape System Architecture

## Shape Base Type

```ts
type BaseShape = {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  rotation: number;
  stroke: string;
  fill: string;
  strokeWidth: number;
  createdBy: string;
  createdAt: number;
};
```

---

## Shape Variants

```ts
type RectangleShape = BaseShape & {
  width: number;
  height: number;
};

type CircleShape = BaseShape & {
  radius: number;
};

type PencilShape = BaseShape & {
  points: number[];
};
```

---

# 7. Infinite Canvas System

## Core Camera Model

```ts
camera = {
  x: number;
  y: number;
  zoom: number;
}
```

---

## Why Camera System Matters

DO NOT:

* Move all shapes

DO:

* Move viewport transform

Professional tools like:

* Figma
* Excalidraw

all use camera transforms.

---

# 8. Tool Engine Architecture

## Tools

```text
- Select Tool
- Hand Tool
- Rectangle Tool
- Circle Tool
- Arrow Tool
- Pencil Tool
- Text Tool
- Eraser Tool
```

---

## Tool Flow

```text
Mouse Down
   ↓
Tool Controller
   ↓
Shape Generator
   ↓
Canvas Store Update
   ↓
Renderer Update
```

---

# 9. State Management Design

## Zustand Store Structure

```ts
type CanvasStore = {
  shapes: Shape[];
  selectedIds: string[];
  camera: Camera;
  activeTool: ToolType;

  addShape: () => void;
  updateShape: () => void;
  removeShape: () => void;
};
```

---

# 10. Undo / Redo System

## Command Pattern

```text
Action Performed
   ↓
Push To History Stack
   ↓
Undo Pops Stack
   ↓
Redo Pushes Again
```

---

## Recommended Architecture

```ts
history = {
  past: [],
  present: {},
  future: []
}
```

---

# 11. Multiplayer Architecture

## Recommended Stack

| Technology    | Purpose     |
| ------------- | ----------- |
| Yjs           | CRDT sync   |
| Socket.IO     | Transport   |
| Redis         | Presence    |
| Awareness API | Cursor sync |

---

# 12. Realtime Collaboration Flow

```text
User Draws
   ↓
Local State Updates Instantly
   ↓
Yjs Document Updates
   ↓
WebSocket Broadcast
   ↓
Other Clients Sync
```

---

# 13. Why Yjs Is Important

Traditional sync causes:

* conflicts
* overwrites
* race conditions

Yjs solves:

* offline editing
* merge conflicts
* simultaneous editing

---

# 14. Backend Folder Structure

```bash
server/
│
├── src/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── projects/
│   │   ├── canvas/
│   │   ├── collaboration/
│   │   └── export/
│   │
│   ├── websocket/
│   ├── plugins/
│   ├── db/
│   ├── middleware/
│   └── utils/
```

---

# 15. Database Design

## Users

```sql
users
- id
- email
- name
- avatar
- created_at
```

---

## Projects

```sql
projects
- id
- title
- owner_id
- created_at
- updated_at
```

---

## Project Members

```sql
project_members
- id
- project_id
- user_id
- role
```

---

## Shapes

```sql
shapes
- id
- project_id
- type
- data (jsonb)
- created_at
```

---

# 16. WebSocket Event Architecture

## Events

```text
canvas:update
shape:create
shape:update
shape:delete
cursor:move
presence:update
room:join
room:leave
```

---

# 17. Performance Optimization

## MUST HAVE Optimizations

### Viewport Culling

Render only visible shapes.

---

### requestAnimationFrame

Throttle rendering loop.

---

### Spatial Indexing

Use:

* QuadTrees
* R-Trees

for fast selection.

---

### Layered Rendering

Avoid redrawing entire canvas.

---

# 18. Export System

## Export Formats

* PNG
* SVG
* JSON
* PDF

---

## Architecture

```text
Canvas State
   ↓
Serializer
   ↓
Export Engine
   ↓
Blob Download
```

---

# 19. Authentication System

## Recommended

### Better Auth

[Better Auth](https://www.better-auth.com?utm_source=chatgpt.com)

OR

### Auth.js

[Auth.js](https://authjs.dev?utm_source=chatgpt.com)

---

# 20. Deployment Architecture

## Frontend

Deploy on:

* [Vercel](https://vercel.com?utm_source=chatgpt.com)

---

## Backend

Deploy on:

* [Railway](https://railway.app?utm_source=chatgpt.com)
* [Render](https://render.com?utm_source=chatgpt.com)

---

## Database

* [Supabase](https://supabase.com?utm_source=chatgpt.com)
* [Neon](https://neon.tech?utm_source=chatgpt.com)

---

# 21. Scaling Strategy

## Initial MVP

Single Node Server

---

## Growth Phase

```text
Frontend CDN
     ↓
Load Balancer
     ↓
Realtime Servers
     ↓
Redis Pub/Sub
     ↓
Database Cluster
```

---

# 22. Production Engineering Concepts

You MUST understand:

* Canvas coordinate systems
* Affine transforms
* CRDTs
* WebSockets
* Event batching
* GPU rendering
* Spatial indexing
* Virtualization
* Optimistic updates

---

# 23. Recommended MVP Roadmap

## Phase 1 — Canvas Core

* Infinite canvas
* Rectangle tool
* Circle tool
* Pencil tool
* Select tool

---

## Phase 2 — Editing

* Resize
* Rotate
* Undo/redo
* Keyboard shortcuts

---

## Phase 3 — Persistence

* Save projects
* Load projects
* Export/import

---

## Phase 4 — Collaboration

* WebSocket rooms
* Live cursors
* Multiplayer sync

---

## Phase 5 — Advanced

* AI diagrams
* Comments
* Voice
* Version history

---

# 24. Suggested Libraries

## Canvas

* react-konva
* roughjs

---

## Utilities

* nanoid
* lodash
* immer

---

## Backend

* fastify
* Drizzle
* zod

---

## Realtime

* yjs
* socket.io

---

# 25. Final Recommended Stack

## Frontend

```text
React
TypeScript
Vite
Tailwind
Zustand
React Konva
RoughJS
React Query
```

---

## Backend

```text
Node.js
Fastify
PostgreSQL
Drizzle
Socket.IO
Redis
```

---

## Infrastructure

```text
Vercel
Railway
Supabase
Cloudflare R2
Docker
```

---

# 26. Biggest Mistakes To Avoid

❌ Using DOM instead of canvas

❌ Re-rendering everything

❌ Adding multiplayer too early

❌ No viewport optimization

❌ Using Redux for heavy canvas rendering

❌ Storing everything in React state

---

# 27. Suggested Development Order

```text
1. Local Canvas
2. Shape System
3. Selection System
4. Camera System
5. History
6. Persistence
7. WebSockets
8. Multiplayer
9. Scaling
```

---

# 28. Final Engineering Recommendation

For YOU specifically:

Start with:

* React Konva
* Zustand
* Fastify
* PostgreSQL

Do NOT start with:

* microservices
* kubernetes
* distributed systems

Build:
1 solid monolith first.

Then scale gradually.

That’s exactly how successful collaborative products evolve initially.
