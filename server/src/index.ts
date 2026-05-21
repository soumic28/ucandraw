import 'dotenv/config'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import sensible from '@fastify/sensible'
import { projectRoutes } from './modules/projects/projects.routes.js'
import { setupWebSocket } from './websocket/index.js'

const app = Fastify({ logger: { level: 'info' } })

const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173'

await app.register(cors, {
  origin: corsOrigin,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
})

await app.register(sensible)

// Keep-alive endpoint — ping this every 14 min via cron-job.org to prevent Render sleep
app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString(), uptime: process.uptime() }))

await app.register(projectRoutes, { prefix: '/api' })

app.setErrorHandler((error: { validation?: unknown; statusCode?: number; message: string }, _req, reply) => {
  app.log.error(error)
  if (error.validation) {
    return reply.status(400).send({ error: 'Validation error', details: error.message })
  }
  reply.status(error.statusCode ?? 500).send({ error: error.message })
})

const port = Number(process.env.PORT ?? 3001)

// Start server and attach Socket.IO to the same HTTP server
await app.listen({ port, host: '0.0.0.0' })
const httpServer = app.server
setupWebSocket(httpServer, corsOrigin)

console.log(`Server running on http://localhost:${port}`)
console.log(`WebSocket ready on ws://localhost:${port}`)
