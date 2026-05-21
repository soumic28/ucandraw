import { useCanvasStore } from '../../store/canvasStore'
import type { ToolType } from '../../types'

type ToolDef = {
  id: ToolType
  label: string
  shortcut: string
  icon: React.ReactNode
}

const tools: ToolDef[] = [
  { id: 'select', label: 'Select', shortcut: 'V', icon: <SelectIcon /> },
  { id: 'hand', label: 'Hand', shortcut: 'H', icon: <HandIcon /> },
  { id: 'rectangle', label: 'Rectangle', shortcut: 'R', icon: <RectIcon /> },
  { id: 'circle', label: 'Circle', shortcut: 'O', icon: <CircleIcon /> },
  { id: 'pencil', label: 'Pencil', shortcut: 'P', icon: <PencilIcon /> },
  { id: 'arrow', label: 'Arrow', shortcut: 'A', icon: <ArrowIcon /> },
  { id: 'text', label: 'Text', shortcut: 'T', icon: <TextIcon /> },
  { id: 'eraser', label: 'Eraser', shortcut: 'E', icon: <EraserIcon /> },
]

export default function Toolbar() {
  const { activeTool, setActiveTool, strokeColor, fillColor, strokeWidth, setStrokeColor, setFillColor, setStrokeWidth, undo, redo } =
    useCanvasStore()

  return (
    <div className="fixed left-1/2 top-16 -translate-x-1/2 z-50 flex items-center gap-1 bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 px-2 py-1.5 transition-colors">
      {tools.map((tool) => (
        <button
          key={tool.id}
          title={`${tool.label} (${tool.shortcut})`}
          onClick={() => setActiveTool(tool.id)}
          className={`relative flex items-center justify-center w-9 h-9 rounded-lg transition-all text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white ${
            activeTool === tool.id ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 shadow-sm' : ''
          }`}
        >
          {tool.icon}
          <span className="absolute bottom-0.5 right-1 text-[8px] font-mono text-gray-400 dark:text-gray-500 leading-none">
            {tool.shortcut}
          </span>
        </button>
      ))}

      <div className="w-px h-7 bg-gray-200 dark:bg-gray-700 mx-1" />

      {/* Stroke color */}
      <label title="Stroke color" className="flex flex-col items-center cursor-pointer">
        <span className="text-[9px] text-gray-400 dark:text-gray-500 mb-0.5">Stroke</span>
        <input
          type="color"
          value={strokeColor}
          onChange={(e) => setStrokeColor(e.target.value)}
          className="w-6 h-6 rounded cursor-pointer border border-gray-300 dark:border-gray-600"
        />
      </label>

      {/* Fill color */}
      <label title="Fill color" className="flex flex-col items-center cursor-pointer mx-1">
        <span className="text-[9px] text-gray-400 dark:text-gray-500 mb-0.5">Fill</span>
        <input
          type="color"
          value={fillColor === 'transparent' ? '#ffffff' : fillColor}
          onChange={(e) => setFillColor(e.target.value)}
          className="w-6 h-6 rounded cursor-pointer border border-gray-300 dark:border-gray-600"
        />
      </label>

      {/* Transparent fill toggle */}
      <button
        title="Toggle transparent fill"
        onClick={() => setFillColor(fillColor === 'transparent' ? '#ffffff' : 'transparent')}
        className={`text-[10px] px-1.5 py-0.5 rounded border transition-colors ${
          fillColor === 'transparent'
            ? 'border-blue-400 text-blue-500 bg-blue-50 dark:bg-blue-900/30'
            : 'border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400'
        }`}
      >
        ∅
      </button>

      <div className="w-px h-7 bg-gray-200 dark:bg-gray-700 mx-1" />

      {/* Stroke width */}
      <label title="Stroke width" className="flex flex-col items-center cursor-pointer">
        <span className="text-[9px] text-gray-400 dark:text-gray-500 mb-0.5">Width</span>
        <select
          value={strokeWidth}
          onChange={(e) => setStrokeWidth(Number(e.target.value))}
          className="text-xs border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 rounded px-1 py-0.5 w-12 cursor-pointer"
        >
          {[1, 2, 3, 5, 8].map((w) => (
            <option key={w} value={w}>{w}px</option>
          ))}
        </select>
      </label>

      <div className="w-px h-7 bg-gray-200 dark:bg-gray-700 mx-1" />

      {/* Undo / Redo */}
      <button
        title="Undo (Ctrl+Z)"
        onClick={undo}
        className="flex items-center justify-center w-8 h-8 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
      >
        <UndoIcon />
      </button>
      <button
        title="Redo (Ctrl+Y)"
        onClick={redo}
        className="flex items-center justify-center w-8 h-8 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
      >
        <RedoIcon />
      </button>
    </div>
  )
}

// SVG Icons
function SelectIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 3l14 9-7 1-4 7z" />
    </svg>
  )
}
function HandIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" />
      <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2" />
      <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8" />
      <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
    </svg>
  )
}
function RectIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    </svg>
  )
}
function CircleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
    </svg>
  )
}
function PencilIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
  )
}
function TextIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="4 7 4 4 20 4 20 7" />
      <line x1="9" y1="20" x2="15" y2="20" />
      <line x1="12" y1="4" x2="12" y2="20" />
    </svg>
  )
}
function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="19" x2="19" y2="5" />
      <polyline points="12 5 19 5 19 12" />
    </svg>
  )
}
function EraserIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" />
      <path d="M22 21H7" />
      <path d="m5 11 9 9" />
    </svg>
  )
}
function UndoIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7v6h6" />
      <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
    </svg>
  )
}
function RedoIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 7v6h-6" />
      <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13" />
    </svg>
  )
}
