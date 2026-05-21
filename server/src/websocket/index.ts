import { Server as SocketIOServer } from 'socket.io'
import type { Server as HttpServer } from 'node:http'
import * as Y from 'yjs'
import { getOrCreateRoom, deleteRoomIfEmpty, nextColor } from './rooms.js'
import { nanoid } from 'nanoid'

export function setupWebSocket(httpServer: HttpServer, corsOrigin: string) {
  const io = new SocketIOServer(httpServer, {
    cors: { origin: corsOrigin, methods: ['GET', 'POST'] },
    transports: ['websocket'],
    allowUpgrades: false,
  })

  io.on('connection', (socket) => {
    let currentProjectId: string | null = null
    const userId = nanoid(8)
    const userColor = nextColor()

    // Join a project room
    socket.on('room:join', ({ projectId, name }: { projectId: string; name: string }) => {
      if (currentProjectId) {
        socket.leave(currentProjectId)
        const prev = getOrCreateRoom(currentProjectId)
        prev.presence.delete(userId)
        socket.to(currentProjectId).emit('presence:update', buildPresenceList(currentProjectId))
        deleteRoomIfEmpty(currentProjectId)
      }

      currentProjectId = projectId
      socket.join(projectId)

      const room = getOrCreateRoom(projectId)
      room.presence.set(userId, { userId, name, color: userColor, cursor: null })

      // Send the full current Yjs doc state to the new joiner
      const fullUpdate = Y.encodeStateAsUpdate(room.doc)
      socket.emit('yjs:init', { update: Array.from(fullUpdate), userId, color: userColor })

      // Send current presence to new joiner
      socket.emit('presence:update', buildPresenceList(projectId))

      // Announce new joiner to the room
      socket.to(projectId).emit('presence:update', buildPresenceList(projectId))
    })

    // Receive a Yjs update from a client, apply and broadcast
    socket.on('yjs:update', ({ projectId, update }: { projectId: string; update: number[] }) => {
      const room = getOrCreateRoom(projectId)
      const uint8 = new Uint8Array(update)
      Y.applyUpdate(room.doc, uint8)
      // Relay to everyone else in the room
      socket.to(projectId).emit('yjs:update', { update, userId })
    })

    // Cursor movement
    socket.on('cursor:move', ({ projectId, x, y }: { projectId: string; x: number; y: number }) => {
      const room = getOrCreateRoom(projectId)
      const user = room.presence.get(userId)
      if (user) {
        user.cursor = { x, y }
        socket.to(projectId).emit('cursor:move', { userId, x, y, color: userColor })
      }
    })

    // Cursor leave (mouse left canvas)
    socket.on('cursor:leave', ({ projectId }: { projectId: string }) => {
      const room = getOrCreateRoom(projectId)
      const user = room.presence.get(userId)
      if (user) user.cursor = null
      socket.to(projectId).emit('cursor:leave', { userId })
    })

    socket.on('disconnect', () => {
      if (!currentProjectId) return
      const room = getOrCreateRoom(currentProjectId)
      room.presence.delete(userId)
      socket.to(currentProjectId).emit('presence:update', buildPresenceList(currentProjectId))
      socket.to(currentProjectId).emit('cursor:leave', { userId })
      deleteRoomIfEmpty(currentProjectId)
    })
  })

  return io
}

function buildPresenceList(projectId: string) {
  const room = getOrCreateRoom(projectId)
  return Array.from(room.presence.values())
}
