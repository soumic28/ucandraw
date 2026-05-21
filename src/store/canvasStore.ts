import { create } from 'zustand'
import { nanoid } from 'nanoid'
import type { Shape, Camera, ToolType } from '../types'
import { getInitialStroke } from './themeStore'

type HistoryEntry = Shape[]

type CanvasStore = {
  shapes: Shape[]
  selectedIds: string[]
  clipboard: Shape[]
  camera: Camera
  activeTool: ToolType
  strokeColor: string
  fillColor: string
  strokeWidth: number
  history: { past: HistoryEntry[]; future: HistoryEntry[] }
  projectId: string | null
  projectTitle: string
  isSaving: boolean

  addShape: (shape: Record<string, unknown>) => void
  addShapes: (shapes: Shape[]) => void
  updateShape: (id: string, updates: Partial<Shape>) => void
  removeShape: (id: string) => void
  removeShapes: (ids: string[]) => void
  setSelectedIds: (ids: string[]) => void
  setCamera: (camera: Partial<Camera>) => void
  setActiveTool: (tool: ToolType) => void
  setStrokeColor: (color: string) => void
  setFillColor: (color: string) => void
  setStrokeWidth: (width: number) => void
  copySelected: () => void
  pasteClipboard: () => void
  undo: () => void
  redo: () => void
  setProjectId: (id: string | null) => void
  setProjectTitle: (title: string) => void
  setIsSaving: (v: boolean) => void
  loadProject: (id: string, title: string, shapes: Shape[]) => void
}

export const useCanvasStore = create<CanvasStore>((set, get) => ({
  shapes: [],
  selectedIds: [],
  clipboard: [],
  camera: { x: 0, y: 0, zoom: 1 },
  activeTool: 'select',
  strokeColor: getInitialStroke(),
  fillColor: 'transparent',
  strokeWidth: 2,
  history: { past: [], future: [] },
  projectId: null,
  projectTitle: 'Untitled',
  isSaving: false,

  addShape: (shapeData) => {
    const shape = { ...shapeData, id: nanoid(), createdAt: Date.now() } as Shape
    set((state) => ({
      shapes: [...state.shapes, shape],
      history: { past: [...state.history.past, [...state.shapes]].slice(-50), future: [] },
    }))
  },

  addShapes: (newShapes) => {
    set((state) => ({
      shapes: [...state.shapes, ...newShapes],
      history: { past: [...state.history.past, [...state.shapes]].slice(-50), future: [] },
    }))
  },

  updateShape: (id, updates) => {
    set((state) => ({
      shapes: state.shapes.map((s) => (s.id === id ? ({ ...s, ...updates } as Shape) : s)),
    }))
  },

  removeShape: (id) => {
    set((state) => ({
      shapes: state.shapes.filter((s) => s.id !== id),
      selectedIds: state.selectedIds.filter((sid) => sid !== id),
      history: { past: [...state.history.past, [...state.shapes]].slice(-50), future: [] },
    }))
  },

  removeShapes: (ids) => {
    set((state) => ({
      shapes: state.shapes.filter((s) => !ids.includes(s.id)),
      selectedIds: state.selectedIds.filter((sid) => !ids.includes(sid)),
      history: { past: [...state.history.past, [...state.shapes]].slice(-50), future: [] },
    }))
  },

  setSelectedIds: (ids) => set({ selectedIds: ids }),
  setCamera: (camera) => set((state) => ({ camera: { ...state.camera, ...camera } })),
  setActiveTool: (tool) => set({ activeTool: tool, selectedIds: [] }),
  setStrokeColor: (color) => set({ strokeColor: color }),
  setFillColor: (color) => set({ fillColor: color }),
  setStrokeWidth: (width) => set({ strokeWidth: width }),

  copySelected: () => {
    const { shapes, selectedIds } = get()
    const copied = shapes.filter((s) => selectedIds.includes(s.id))
    set({ clipboard: copied })
  },

  pasteClipboard: () => {
    const { clipboard } = get()
    if (!clipboard.length) return
    const OFFSET = 20
    const pasted = clipboard.map((s) => ({
      ...s,
      id: nanoid(),
      x: s.x + OFFSET,
      y: s.y + OFFSET,
      createdAt: Date.now(),
    })) as Shape[]
    set((state) => ({
      shapes: [...state.shapes, ...pasted],
      selectedIds: pasted.map((s) => s.id),
      clipboard: pasted,
      history: { past: [...state.history.past, [...state.shapes]].slice(-50), future: [] },
    }))
  },

  undo: () => {
    set((state) => {
      const past = [...state.history.past]
      const previous = past.pop()
      if (!previous) return state
      return {
        shapes: previous,
        selectedIds: [],
        history: {
          past,
          future: [state.shapes, ...state.history.future].slice(0, 50),
        },
      }
    })
  },

  redo: () => {
    set((state) => {
      const future = [...state.history.future]
      const next = future.shift()
      if (!next) return state
      return {
        shapes: next,
        selectedIds: [],
        history: {
          past: [...state.history.past, state.shapes].slice(-50),
          future,
        },
      }
    })
  },
  setProjectId: (id) => set({ projectId: id }),
  setProjectTitle: (title) => set({ projectTitle: title }),
  setIsSaving: (v) => set({ isSaving: v }),
  loadProject: (id, title, loadedShapes) => set({
    projectId: id,
    projectTitle: title,
    shapes: loadedShapes,
    selectedIds: [],
    history: { past: [], future: [] },
  }),
}))

export const generateId = () => nanoid()
