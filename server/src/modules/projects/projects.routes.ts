import type { FastifyInstance } from 'fastify'
import { eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { projects, shapes } from '../../db/schema.js'
import { z } from 'zod'

const createProjectBody = z.object({
  title: z.string().optional(),
})

const updateProjectBody = z.object({
  title: z.string().optional(),
  shapes: z.array(z.record(z.string(), z.unknown())).optional(),
})

export async function projectRoutes(app: FastifyInstance) {
  // List all projects
  app.get('/projects', async () => {
    return db.select().from(projects).orderBy(projects.updatedAt)
  })

  // Get single project with shapes
  app.get<{ Params: { id: string } }>('/projects/:id', async (req, reply) => {
    const project = await db.select().from(projects).where(eq(projects.id, req.params.id))
    if (!project.length) return reply.notFound('Project not found')

    const projectShapes = await db.select().from(shapes).where(eq(shapes.projectId, req.params.id))
    return { ...project[0], shapes: projectShapes.map((s) => s.data) }
  })

  // Create project
  app.post('/projects', async (req, reply) => {
    const body = createProjectBody.parse(req.body)
    const [project] = await db.insert(projects).values({ title: body.title ?? 'Untitled' }).returning()
    reply.code(201)
    return project
  })

  // Update project (title + full shapes snapshot)
  app.put<{ Params: { id: string } }>('/projects/:id', async (req, reply) => {
    const body = updateProjectBody.parse(req.body)

    const existing = await db.select().from(projects).where(eq(projects.id, req.params.id))
    if (!existing.length) return reply.notFound('Project not found')

    await db.update(projects)
      .set({ title: body.title ?? existing[0].title, updatedAt: new Date() })
      .where(eq(projects.id, req.params.id))

    if (body.shapes !== undefined) {
      // Replace all shapes for this project
      await db.delete(shapes).where(eq(shapes.projectId, req.params.id))
      if (body.shapes.length > 0) {
        await db.insert(shapes).values(
          body.shapes.map((s) => ({
            projectId: req.params.id,
            type: String(s.type ?? 'unknown'),
            data: s,
          }))
        )
      }
    }

    const updated = await db.select().from(projects).where(eq(projects.id, req.params.id))
    return updated[0]
  })

  // Delete project
  app.delete<{ Params: { id: string } }>('/projects/:id', async (req, reply) => {
    const existing = await db.select().from(projects).where(eq(projects.id, req.params.id))
    if (!existing.length) return reply.notFound('Project not found')
    await db.delete(projects).where(eq(projects.id, req.params.id))
    reply.code(204)
  })
}
