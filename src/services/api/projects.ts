const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api'

export type ProjectMeta = {
  id: string
  title: string
  createdAt: string
  updatedAt: string
}

export type ProjectWithShapes = ProjectMeta & {
  shapes: Record<string, unknown>[]
}

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`)
  if (res.status === 204) return undefined as T
  return res.json()
}

export const projectsApi = {
  list: () => req<ProjectMeta[]>('/projects'),
  get: (id: string) => req<ProjectWithShapes>(`/projects/${id}`),
  create: (title?: string) => req<ProjectMeta>('/projects', { method: 'POST', body: JSON.stringify({ title }) }),
  save: (id: string, title: string, shapes: unknown[]) =>
    req<ProjectMeta>(`/projects/${id}`, { method: 'PUT', body: JSON.stringify({ title, shapes }) }),
  delete: (id: string) => req<void>(`/projects/${id}`, { method: 'DELETE' }),
}
