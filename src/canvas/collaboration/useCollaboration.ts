import { useEffect, useRef, useCallback } from 'react'
import { io, type Socket } from 'socket.io-client'
import * as Y from 'yjs'
import { useCanvasStore } from '../../store/canvasStore'
import { usePresenceStore } from '../../store/presenceStore'
import type { Shape } from '../../types'

const WS_URL = import.meta.env.VITE_WS_URL ?? 'http://localhost:3001'

// Guest name from localStorage or random
function getGuestName(): string {
  const stored = localStorage.getItem('ucandraw-username')
  if (stored) return stored
  const name = `User ${Math.floor(Math.random() * 9000) + 1000}`
  localStorage.setItem('ucandraw-username', name)
  return name
}

export function useCollaboration() {
  const socketRef = useRef<Socket | null>(null)
  const docRef = useRef<Y.Doc | null>(null)
  const isApplyingRemote = useRef(false)

  const { projectId, shapes, addShapes } = useCanvasStore()
  const { setMyIdentity, setConnected, setRemoteUsers, updateCursor, removeCursor } = usePresenceStore()

  // Emit cursor position (called from CanvasStage on mousemove)
  const emitCursor = useCallback((x: number, y: number) => {
    if (socketRef.current && projectId) {
      socketRef.current.emit('cursor:move', { projectId, x, y })
    }
  }, [projectId])

  const emitCursorLeave = useCallback(() => {
    if (socketRef.current && projectId) {
      socketRef.current.emit('cursor:leave', { projectId })
    }
  }, [projectId])

  useEffect(() => {
    if (!projectId) return

    // Create Yjs doc
    const doc = new Y.Doc()
    docRef.current = doc
    const yShapes = doc.getArray<Shape>('shapes')

    // Connect socket
    const socket = io(WS_URL, {
      transports: ['websocket'],   // polling times out behind Cloudflare proxy (100s limit)
      upgrade: false,
    })
    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('room:join', { projectId, name: getGuestName() })
    })

    socket.on('disconnect', () => setConnected(false))

    // Receive initial Yjs doc state from server
    socket.on('yjs:init', ({ update, userId, color }: { update: number[]; userId: string; color: string }) => {
      setMyIdentity(userId, color)
      isApplyingRemote.current = true
      Y.applyUpdate(doc, new Uint8Array(update))
      isApplyingRemote.current = false

      // Hydrate canvasStore from the server's doc (only if doc has shapes)
      if (yShapes.length > 0) {
        useCanvasStore.getState().addShapes(yShapes.toArray())
      }
    })

    // Receive incremental Yjs update from another user
    socket.on('yjs:update', ({ update }: { update: number[] }) => {
      isApplyingRemote.current = true
      Y.applyUpdate(doc, new Uint8Array(update))
      isApplyingRemote.current = false
    })

    // Presence
    socket.on('presence:update', (users: ReturnType<typeof usePresenceStore.getState>['remoteUsers']) => {
      setRemoteUsers(users)
    })

    // Cursors
    socket.on('cursor:move', ({ userId, x, y }: { userId: string; x: number; y: number }) => {
      updateCursor(userId, x, y)
    })
    socket.on('cursor:leave', ({ userId }: { userId: string }) => {
      removeCursor(userId)
    })

    // Watch local Yjs doc changes → push to server
    const handleDocUpdate = (update: Uint8Array, origin: unknown) => {
      if (origin === 'remote') return // don't echo back
      socket.emit('yjs:update', { projectId, update: Array.from(update) })
    }
    doc.on('update', handleDocUpdate)

    // Watch Yjs shapes array changes → sync to canvasStore
    yShapes.observe(() => {
      if (!isApplyingRemote.current) return
      // Remote update arrived — replace canvasStore shapes with Yjs truth
      const latest = yShapes.toArray()
      useCanvasStore.setState({ shapes: latest })
    })

    return () => {
      doc.off('update', handleDocUpdate)
      doc.destroy()
      socket.disconnect()
      setConnected(false)
      docRef.current = null
      socketRef.current = null
    }
  }, [projectId, setMyIdentity, setConnected, setRemoteUsers, updateCursor, removeCursor, addShapes])

  // Push local shape changes into Yjs doc so they get broadcast
  const pushShapesToYjs = useCallback(() => {
    const doc = docRef.current
    if (!doc || isApplyingRemote.current) return
    const yShapes = doc.getArray<Shape>('shapes')
    doc.transact(() => {
      yShapes.delete(0, yShapes.length)
      yShapes.insert(0, shapes)
    }, 'local')
  }, [shapes])

  useEffect(() => {
    if (projectId) pushShapesToYjs()
  }, [shapes, projectId, pushShapesToYjs])

  return { emitCursor, emitCursorLeave }
}
