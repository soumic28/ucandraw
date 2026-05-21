import { useEffect, useState } from 'react'
import { projectsApi, type ProjectMeta } from '../../services/api/projects'
import { useCanvasStore } from '../../store/canvasStore'
import type { Shape } from '../../types'

type Props = { onClose: () => void }

export default function ProjectsPanel({ onClose }: Props) {
  const [projects, setProjects] = useState<ProjectMeta[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { loadProject } = useCanvasStore()

  useEffect(() => {
    projectsApi.list()
      .then(setProjects)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const handleOpen = async (id: string) => {
    try {
      const project = await projectsApi.get(id)
      loadProject(project.id, project.title, project.shapes as Shape[])
      onClose()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load project')
    }
  }

  const handleNew = async () => {
    try {
      const project = await projectsApi.create('Untitled')
      loadProject(project.id, project.title, [])
      onClose()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to create project')
    }
  }

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('Delete this project?')) return
    await projectsApi.delete(id)
    setProjects((p) => p.filter((proj) => proj.id !== id))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-120 max-h-140 flex flex-col border border-gray-100 dark:border-gray-700 transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Projects</h2>
          <button
            onClick={onClose}
            className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors text-xl leading-none"
          >
            &times;
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-3 px-3 py-2 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {loading && <p className="text-center text-gray-400 py-8 text-sm">Loading...</p>}
          {!loading && projects.length === 0 && (
            <p className="text-center text-gray-400 dark:text-gray-500 py-8 text-sm">No projects yet. Create one below.</p>
          )}
          {projects.map((p) => (
            <button
              key={p.id}
              onClick={() => handleOpen(p.id)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-blue-200 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all group text-left"
            >
              <div>
                <p className="font-medium text-gray-800 dark:text-gray-100 text-sm">{p.title}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                  {new Date(p.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={(e) => handleDelete(p.id, e)}
                className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 dark:hover:text-red-400 transition-all text-sm px-2 py-1 rounded"
              >
                Delete
              </button>
            </button>
          ))}
        </div>

        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700">
          <button
            onClick={handleNew}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-xl transition-colors text-sm"
          >
            New Project
          </button>
        </div>
      </div>
    </div>
  )
}
