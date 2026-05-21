import { usePresenceStore } from '../../store/presenceStore'
import { useCanvasStore } from '../../store/canvasStore'

export default function CursorOverlay() {
  const { remoteUsers } = usePresenceStore()
  const { camera } = useCanvasStore()

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {remoteUsers.map((user) => {
        if (!user.cursor) return null
        // Convert canvas coords → screen coords
        const sx = user.cursor.x * camera.zoom + camera.x
        const sy = user.cursor.y * camera.zoom + camera.y
        return (
          <div
            key={user.userId}
            className="absolute flex flex-col items-start"
            style={{ left: sx, top: sy, transform: 'translate(0, 0)' }}
          >
            {/* Cursor arrow */}
            <svg width="16" height="20" viewBox="0 0 16 20" fill="none" className="drop-shadow-sm">
              <path d="M0 0L0 14L4 10L7 17L9 16L6 9L11 9Z" fill={user.color} stroke="white" strokeWidth="1" />
            </svg>
            {/* Name label */}
            <span
              className="mt-0.5 ml-3 text-[11px] font-medium text-white px-1.5 py-0.5 rounded-md whitespace-nowrap shadow-sm"
              style={{ backgroundColor: user.color }}
            >
              {user.name}
            </span>
          </div>
        )
      })}
    </div>
  )
}
