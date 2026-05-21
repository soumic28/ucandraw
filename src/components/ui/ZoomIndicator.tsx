import { useCanvasStore } from '../../store/canvasStore'

export default function ZoomIndicator() {
  const { camera, setCamera } = useCanvasStore()
  const pct = Math.round(camera.zoom * 100)

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-1 bg-white dark:bg-gray-900 rounded-lg shadow border border-gray-200 dark:border-gray-700 px-2 py-1 transition-colors">
      <button
        title="Zoom out"
        onClick={() => setCamera({ zoom: Math.max(0.1, camera.zoom / 1.2) })}
        className="w-6 h-6 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-sm font-medium transition-colors"
      >
        −
      </button>
      <button
        title="Reset zoom"
        onClick={() => setCamera({ x: 0, y: 0, zoom: 1 })}
        className="text-xs font-mono text-gray-600 dark:text-gray-300 px-1 min-w-10.5 text-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded py-0.5 transition-colors"
      >
        {pct}%
      </button>
      <button
        title="Zoom in"
        onClick={() => setCamera({ zoom: Math.min(20, camera.zoom * 1.2) })}
        className="w-6 h-6 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-sm font-medium transition-colors"
      >
        +
      </button>
    </div>
  )
}
