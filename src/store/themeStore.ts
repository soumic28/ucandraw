import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'light' | 'dark'

type ThemeStore = {
  theme: Theme
  toggleTheme: () => void
  setTheme: (t: Theme) => void
}

export const DEFAULT_STROKE: Record<Theme, string> = {
  light: '#1e1e1e',
  dark: '#e2e8f0',
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      theme: 'light',
      toggleTheme: () =>
        set((state) => {
          const next = state.theme === 'light' ? 'dark' : 'light'
          applyTheme(next)
          syncStrokeToTheme(next)
          return { theme: next }
        }),
      setTheme: (t) => {
        applyTheme(t)
        syncStrokeToTheme(t)
        set({ theme: t })
      },
    }),
    { name: 'ucandraw-theme' }
  )
)

function applyTheme(theme: Theme) {
  if (theme === 'dark') {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }
}

// Lazily imported to avoid circular deps — canvasStore imports nothing from themeStore
function syncStrokeToTheme(theme: Theme) {
  // Dynamic import keeps the module graph acyclic
  import('./canvasStore').then(({ useCanvasStore }) => {
    const { strokeColor, setStrokeColor } = useCanvasStore.getState()
    // Only reset if the user is still using the opposite default (not a custom color)
    const oppositeDefault = DEFAULT_STROKE[theme === 'dark' ? 'light' : 'dark']
    if (strokeColor === oppositeDefault) {
      setStrokeColor(DEFAULT_STROKE[theme])
    }
  })
}

// Apply persisted theme on module load (before React renders)
const stored = localStorage.getItem('ucandraw-theme')
if (stored) {
  try {
    const parsed = JSON.parse(stored) as { state?: { theme?: Theme } }
    if (parsed?.state?.theme) applyTheme(parsed.state.theme)
  } catch { /* ignore */ }
}

export function getInitialStroke(): string {
  const stored = localStorage.getItem('ucandraw-theme')
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as { state?: { theme?: Theme } }
      const theme = parsed?.state?.theme
      if (theme) return DEFAULT_STROKE[theme]
    } catch { /* ignore */ }
  }
  return DEFAULT_STROKE.light
}
