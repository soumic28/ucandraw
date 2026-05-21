import * as Y from 'yjs'

type Presence = {
  userId: string
  name: string
  color: string
  cursor: { x: number; y: number } | null
}

type Room = {
  doc: Y.Doc
  presence: Map<string, Presence>
}

const rooms = new Map<string, Room>()

export function getOrCreateRoom(projectId: string): Room {
  let room = rooms.get(projectId)
  if (!room) {
    room = { doc: new Y.Doc(), presence: new Map() }
    rooms.set(projectId, room)
  }
  return room
}

export function deleteRoomIfEmpty(projectId: string) {
  const room = rooms.get(projectId)
  if (room && room.presence.size === 0) {
    room.doc.destroy()
    rooms.delete(projectId)
  }
}

export function getRoom(projectId: string): Room | undefined {
  return rooms.get(projectId)
}

const USER_COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b',
  '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16',
]

let colorIndex = 0
export function nextColor(): string {
  return USER_COLORS[colorIndex++ % USER_COLORS.length]
}
