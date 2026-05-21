import { create } from 'zustand'

export type RemoteUser = {
  userId: string
  name: string
  color: string
  cursor: { x: number; y: number } | null
}

type PresenceStore = {
  remoteUsers: RemoteUser[]
  myUserId: string | null
  myColor: string | null
  isConnected: boolean
  setRemoteUsers: (users: RemoteUser[]) => void
  updateCursor: (userId: string, x: number, y: number) => void
  removeCursor: (userId: string) => void
  setMyIdentity: (userId: string, color: string) => void
  setConnected: (v: boolean) => void
}

export const usePresenceStore = create<PresenceStore>((set) => ({
  remoteUsers: [],
  myUserId: null,
  myColor: null,
  isConnected: false,

  setRemoteUsers: (users) =>
    set((state) => ({
      remoteUsers: users.filter((u) => u.userId !== state.myUserId),
    })),

  updateCursor: (userId, x, y) =>
    set((state) => ({
      remoteUsers: state.remoteUsers.map((u) =>
        u.userId === userId ? { ...u, cursor: { x, y } } : u
      ),
    })),

  removeCursor: (userId) =>
    set((state) => ({
      remoteUsers: state.remoteUsers.map((u) =>
        u.userId === userId ? { ...u, cursor: null } : u
      ),
    })),

  setMyIdentity: (userId, color) => set({ myUserId: userId, myColor: color }),
  setConnected: (v) => set({ isConnected: v }),
}))
