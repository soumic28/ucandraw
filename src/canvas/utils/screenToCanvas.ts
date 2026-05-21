import type { Camera } from '../../types'

export function screenToCanvas(
  screenX: number,
  screenY: number,
  camera: Camera,
  stageOffset: { x: number; y: number } = { x: 0, y: 0 }
) {
  return {
    x: (screenX - stageOffset.x - camera.x) / camera.zoom,
    y: (screenY - stageOffset.y - camera.y) / camera.zoom,
  }
}

export function canvasToScreen(canvasX: number, canvasY: number, camera: Camera) {
  return {
    x: canvasX * camera.zoom + camera.x,
    y: canvasY * camera.zoom + camera.y,
  }
}
