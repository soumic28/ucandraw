import CanvasStage from './canvas/CanvasStage'
import Toolbar from './components/toolbar/Toolbar'
import ZoomIndicator from './components/ui/ZoomIndicator'
import Header from './components/ui/Header'
import CursorOverlay from './canvas/collaboration/CursorOverlay'
import { CollabContext } from './canvas/collaboration/CollabContext'
import { useKeyboardShortcuts } from './canvas/hooks/useKeyboardShortcuts'
import { useCollaboration } from './canvas/collaboration/useCollaboration'

function AppInner() {
  useKeyboardShortcuts()
  const { emitCursor, emitCursorLeave } = useCollaboration()

  return (
    <CollabContext.Provider value={{ emitCursor, emitCursorLeave }}>
      <div className="w-screen h-screen overflow-hidden bg-gray-50 dark:bg-gray-950 select-none transition-colors">
        <Header />
        <div className="absolute inset-0 top-12">
          <CanvasStage />
          <CursorOverlay />
        </div>
        <Toolbar />
        <ZoomIndicator />
      </div>
    </CollabContext.Provider>
  )
}

export default function App() {
  return <AppInner />
}
