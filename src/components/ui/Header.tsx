import { useState, useCallback, useRef } from 'react'
import { useCanvasStore } from '../../store/canvasStore'
import { useThemeStore } from '../../store/themeStore'
import { projectsApi } from '../../services/api/projects'
import { globalStageRef } from '../../store/stageRef'
import { exportToPNG, exportToJSON, exportToSVG } from '../../canvas/utils/exportCanvas'
import ProjectsPanel from '../modals/ProjectsPanel'
import PresenceAvatars from './PresenceAvatars'

export default function Header() {
  const { projectId, projectTitle, shapes, isSaving, setProjectTitle, setIsSaving, setProjectId } = useCanvasStore()
  const { theme, toggleTheme } = useThemeStore()
  const [showProjects, setShowProjects] = useState(false)
  const [showExport, setShowExport] = useState(false)
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleInput, setTitleInput] = useState(projectTitle)
  const exportRef = useRef<HTMLDivElement>(null)

  const handleSave = useCallback(async () => {
    if (isSaving) return
    setIsSaving(true)
    try {
      if (projectId) {
        await projectsApi.save(projectId, projectTitle, shapes)
      } else {
        const project = await projectsApi.create(projectTitle)
        setProjectId(project.id)
        await projectsApi.save(project.id, projectTitle, shapes)
      }
    } catch (e) {
      console.error('Save failed', e)
    } finally {
      setIsSaving(false)
    }
  }, [projectId, projectTitle, shapes, isSaving, setIsSaving, setProjectId])

  const commitTitle = () => {
    setEditingTitle(false)
    setProjectTitle(titleInput.trim() || 'Untitled')
  }

  const doExport = (type: 'png' | 'svg' | 'json') => {
    setShowExport(false)
    const stage = globalStageRef.current
    const name = projectTitle.replace(/\s+/g, '_').toLowerCase()
    if (type === 'png' && stage) exportToPNG(stage, `${name}.png`)
    if (type === 'svg' && stage) exportToSVG(stage, `${name}.svg`)
    if (type === 'json') exportToJSON(shapes, `${name}.json`)
  }

  return (
    <>
      <div className="fixed top-0 left-0 right-0 h-12 z-40 flex items-center justify-between px-4 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm transition-colors">
        {/* Logo */}
        <div className="flex items-center gap-2 min-w-25">
          <span className="text-blue-500 dark:text-blue-400 font-bold text-lg tracking-tight select-none">uCanDraw</span>
        </div>

        {/* Title */}
        <div className="absolute left-1/2 -translate-x-1/2">
          {editingTitle ? (
            <input
              autoFocus
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTitle()
                if (e.key === 'Escape') { setTitleInput(projectTitle); setEditingTitle(false) }
              }}
              className="text-sm font-medium text-gray-800 dark:text-gray-100 text-center border-b border-blue-400 outline-none bg-transparent w-48"
            />
          ) : (
            <button
              onClick={() => { setTitleInput(projectTitle); setEditingTitle(true) }}
              className="text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {projectTitle}
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <PresenceAvatars />
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-300"
          >
            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
          </button>

          {/* Export dropdown */}
          <div className="relative" ref={exportRef}>
            <button
              onClick={() => setShowExport((v) => !v)}
              className="text-xs text-gray-600 dark:text-gray-300 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Export ▾
            </button>
            {showExport && (
              <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl shadow-lg overflow-hidden z-50 w-36">
                {(['png', 'svg', 'json'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => doExport(fmt)}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 uppercase font-medium transition-colors"
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setShowProjects(true)}
            className="text-xs text-gray-600 dark:text-gray-300 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Projects
          </button>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="text-xs font-medium bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-3 py-1.5 rounded-lg transition-colors"
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {showProjects && <ProjectsPanel onClose={() => setShowProjects(false)} />}
    </>
  )
}

function SunIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}
