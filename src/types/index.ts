export * from './shapes'

export type ToolType = 'select' | 'hand' | 'rectangle' | 'circle' | 'pencil' | 'text' | 'arrow' | 'eraser'

export type Camera = {
  x: number
  y: number
  zoom: number
}
