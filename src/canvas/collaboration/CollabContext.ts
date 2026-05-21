import { createContext, useContext } from 'react'

type CollabCtx = {
  emitCursor: (x: number, y: number) => void
  emitCursorLeave: () => void
}

export const CollabContext = createContext<CollabCtx>({
  emitCursor: () => {},
  emitCursorLeave: () => {},
})

export const useCollab = () => useContext(CollabContext)
