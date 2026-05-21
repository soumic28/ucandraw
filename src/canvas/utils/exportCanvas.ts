import type Konva from 'konva'
import type { Shape } from '../../types'

export function exportToPNG(stage: Konva.Stage, filename = 'canvas.png') {
  const dataURL = stage.toDataURL({ pixelRatio: 2, mimeType: 'image/png' })
  triggerDownload(dataURL, filename)
}

export function exportToJSON(shapes: Shape[], filename = 'canvas.json') {
  const json = JSON.stringify({ version: 1, shapes }, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  triggerDownload(url, filename)
  URL.revokeObjectURL(url)
}

export function exportToSVG(stage: Konva.Stage, filename = 'canvas.svg') {
  // Konva doesn't have a native SVG export, so we use the PNG data URL embedded in an SVG
  const { width, height } = stage.size()
  const dataURL = stage.toDataURL({ pixelRatio: 2 })
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><image href="${dataURL}" width="${width}" height="${height}"/></svg>`
  const blob = new Blob([svg], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(blob)
  triggerDownload(url, filename)
  URL.revokeObjectURL(url)
}

function triggerDownload(href: string, filename: string) {
  const a = document.createElement('a')
  a.href = href
  a.download = filename
  a.click()
}
