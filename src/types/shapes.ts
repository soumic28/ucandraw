export type ShapeType = 'rectangle' | 'circle' | 'pencil' | 'text' | 'arrow'

export type BaseShape = {
  id: string
  type: ShapeType
  x: number
  y: number
  rotation: number
  stroke: string
  fill: string
  strokeWidth: number
  opacity: number
  createdAt: number
}

export type RectangleShape = BaseShape & {
  type: 'rectangle'
  width: number
  height: number
}

export type CircleShape = BaseShape & {
  type: 'circle'
  radiusX: number
  radiusY: number
}

export type PencilShape = BaseShape & {
  type: 'pencil'
  points: number[]
}

export type TextShape = BaseShape & {
  type: 'text'
  text: string
  fontSize: number
  fontFamily: string
}

export type ArrowShape = BaseShape & {
  type: 'arrow'
  points: number[]
}

export type Shape = RectangleShape | CircleShape | PencilShape | TextShape | ArrowShape
