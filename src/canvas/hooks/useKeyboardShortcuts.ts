import { useEffect } from 'react'
import { useCanvasStore } from '../../store/canvasStore'

const NUDGE = 1
const NUDGE_BIG = 10

export function useKeyboardShortcuts() {
  const store = useCanvasStore()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return

      const ctrl = e.ctrlKey || e.metaKey

      // Undo / Redo
      if (ctrl && e.key === 'z' && !e.shiftKey) { e.preventDefault(); store.undo(); return }
      if (ctrl && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); store.redo(); return }

      // Copy / Paste / Cut
      if (ctrl && e.key === 'c') { e.preventDefault(); store.copySelected(); return }
      if (ctrl && e.key === 'v') { e.preventDefault(); store.pasteClipboard(); return }
      if (ctrl && e.key === 'x') {
        e.preventDefault()
        store.copySelected()
        store.removeShapes(store.selectedIds)
        return
      }

      // Select all
      if (ctrl && e.key === 'a') {
        e.preventDefault()
        store.setSelectedIds(store.shapes.map((s) => s.id))
        return
      }

      // Delete
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (store.selectedIds.length > 0) store.removeShapes(store.selectedIds)
        return
      }

      // Nudge selected shapes with arrow keys
      if (store.selectedIds.length > 0 && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
        const dist = e.shiftKey ? NUDGE_BIG : NUDGE
        const dx = e.key === 'ArrowLeft' ? -dist : e.key === 'ArrowRight' ? dist : 0
        const dy = e.key === 'ArrowUp' ? -dist : e.key === 'ArrowDown' ? dist : 0
        store.selectedIds.forEach((id) => {
          const shape = store.shapes.find((s) => s.id === id)
          if (shape) store.updateShape(id, { x: shape.x + dx, y: shape.y + dy })
        })
        return
      }

      // Tool shortcuts
      if (!ctrl) {
        switch (e.key) {
          case 'v': store.setActiveTool('select'); break
          case 'h': store.setActiveTool('hand'); break
          case 'r': store.setActiveTool('rectangle'); break
          case 'o': store.setActiveTool('circle'); break
          case 'p': store.setActiveTool('pencil'); break
          case 't': store.setActiveTool('text'); break
          case 'a': store.setActiveTool('arrow'); break
          case 'e': store.setActiveTool('eraser'); break
          case 'Escape': store.setActiveTool('select'); break
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [store])
}
