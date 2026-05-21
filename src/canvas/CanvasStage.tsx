import { useRef, useState, useCallback, useEffect } from 'react'
import { Stage, Layer, Rect, Ellipse, Line, Text, Transformer, Group, Arrow } from 'react-konva'
import type Konva from 'konva'
import { useCanvasStore } from '../store/canvasStore'
import { useThemeStore } from '../store/themeStore'
import type { Shape, RectangleShape, CircleShape, PencilShape, TextShape, ArrowShape } from '../types'
import { screenToCanvas } from './utils/screenToCanvas'
import { globalStageRef } from '../store/stageRef'
import { useCollab } from './collaboration/CollabContext'

function getCSSVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

const MIN_ZOOM = 0.1
const MAX_ZOOM = 20
const ZOOM_SENSITIVITY = 0.001

type DrawingState = {
  isDrawing: boolean
  startX: number
  startY: number
  currentId: string | null
}

export default function CanvasStage() {
  const stageRef = globalStageRef as React.RefObject<Konva.Stage>
  const transformerRef = useRef<Konva.Transformer>(null)
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight })
  const { theme } = useThemeStore()
  const { emitCursor, emitCursorLeave } = useCollab()

  const {
    shapes,
    selectedIds,
    camera,
    activeTool,
    strokeColor,
    fillColor,
    strokeWidth,
    addShape,
    updateShape,
    setSelectedIds,
    setCamera,
  } = useCanvasStore()

  const drawing = useRef<DrawingState>({ isDrawing: false, startX: 0, startY: 0, currentId: null })
  const [pencilPoints, setPencilPoints] = useState<number[]>([])
  const isPanning = useRef(false)
  const lastPan = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const handleResize = () => setSize({ width: window.innerWidth, height: window.innerHeight })
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (!transformerRef.current || !stageRef.current) return
    const stage = stageRef.current
    const nodes = selectedIds
      .map((id) => stage.findOne(`#${id}`))
      .filter((n): n is Konva.Node => !!n)
    transformerRef.current.nodes(nodes)
  }, [selectedIds, shapes])

  const getCanvasPos = useCallback(() => {
    const stage = stageRef.current
    if (!stage) return { x: 0, y: 0 }
    const pos = stage.getPointerPosition()
    if (!pos) return { x: 0, y: 0 }
    return screenToCanvas(pos.x, pos.y, camera)
  }, [camera])

  const handleWheel = useCallback(
    (e: Konva.KonvaEventObject<WheelEvent>) => {
      e.evt.preventDefault()
      const stage = stageRef.current
      if (!stage) return
      const pointer = stage.getPointerPosition()
      if (!pointer) return

      if (e.evt.ctrlKey || e.evt.metaKey) {
        const scaleBy = 1 - e.evt.deltaY * ZOOM_SENSITIVITY * 5
        const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, camera.zoom * scaleBy))
        const mouseX = (pointer.x - camera.x) / camera.zoom
        const mouseY = (pointer.y - camera.y) / camera.zoom
        setCamera({ zoom: newZoom, x: pointer.x - mouseX * newZoom, y: pointer.y - mouseY * newZoom })
      } else {
        setCamera({ x: camera.x - e.evt.deltaX, y: camera.y - e.evt.deltaY })
      }
    },
    [camera, setCamera]
  )

  const handleMouseDown = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      const pos = getCanvasPos()
      const isStage = e.target === e.target.getStage() || e.target.getClassName() === 'Stage'

      if (activeTool === 'select') {
        if (isStage) setSelectedIds([])
        return
      }

      if (activeTool === 'hand') {
        isPanning.current = true
        lastPan.current = { x: e.evt.clientX, y: e.evt.clientY }
        return
      }

      if (activeTool === 'eraser') {
        if (!isStage) {
          const id = e.target.id()
          if (id) useCanvasStore.getState().removeShape(id)
        }
        return
      }

      if (['rectangle', 'circle', 'pencil', 'text', 'arrow'].includes(activeTool)) {
        drawing.current = { isDrawing: true, startX: pos.x, startY: pos.y, currentId: null }

        if (activeTool === 'pencil') {
          setPencilPoints([pos.x, pos.y])
          addShape({ type: 'pencil', x: 0, y: 0, rotation: 0, stroke: strokeColor, fill: 'transparent', strokeWidth, opacity: 1, points: [pos.x, pos.y] })
          drawing.current.currentId = useCanvasStore.getState().shapes.at(-1)?.id ?? null
        }

        if (activeTool === 'arrow') {
          addShape({ type: 'arrow', x: 0, y: 0, rotation: 0, stroke: strokeColor, fill: strokeColor, strokeWidth, opacity: 1, points: [pos.x, pos.y, pos.x, pos.y] })
          drawing.current.currentId = useCanvasStore.getState().shapes.at(-1)?.id ?? null
        }
      }
    },
    [activeTool, getCanvasPos, setSelectedIds, addShape, strokeColor, strokeWidth]
  )

  const handleMouseMove = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      // Emit cursor position for collaboration
      const cursorPos = getCanvasPos()
      emitCursor(cursorPos.x, cursorPos.y)

      if (activeTool === 'hand' && isPanning.current) {
        const dx = e.evt.clientX - lastPan.current.x
        const dy = e.evt.clientY - lastPan.current.y
        lastPan.current = { x: e.evt.clientX, y: e.evt.clientY }
        setCamera({ x: camera.x + dx, y: camera.y + dy })
        return
      }

      if (!drawing.current.isDrawing) return

      const pos = getCanvasPos()
      const { startX, startY, currentId } = drawing.current

      if (activeTool === 'rectangle') {
        const x = Math.min(pos.x, startX)
        const y = Math.min(pos.y, startY)
        const width = Math.abs(pos.x - startX)
        const height = Math.abs(pos.y - startY)
        if (!currentId) {
          addShape({ type: 'rectangle', x, y, width, height, rotation: 0, stroke: strokeColor, fill: fillColor, strokeWidth, opacity: 1 })
          drawing.current.currentId = useCanvasStore.getState().shapes.at(-1)?.id ?? null
        } else {
          updateShape(currentId, { x, y, width, height } as Partial<RectangleShape>)
        }
      }

      if (activeTool === 'circle') {
        const radiusX = Math.abs(pos.x - startX) / 2
        const radiusY = Math.abs(pos.y - startY) / 2
        const cx = (pos.x + startX) / 2
        const cy = (pos.y + startY) / 2
        if (!currentId) {
          addShape({ type: 'circle', x: cx, y: cy, radiusX, radiusY, rotation: 0, stroke: strokeColor, fill: fillColor, strokeWidth, opacity: 1 })
          drawing.current.currentId = useCanvasStore.getState().shapes.at(-1)?.id ?? null
        } else {
          updateShape(currentId, { x: cx, y: cy, radiusX, radiusY } as Partial<CircleShape>)
        }
      }

      if (activeTool === 'pencil' && currentId) {
        const newPoints = [...pencilPoints, pos.x, pos.y]
        setPencilPoints(newPoints)
        updateShape(currentId, { points: newPoints } as Partial<PencilShape>)
      }

      if (activeTool === 'arrow' && currentId) {
        updateShape(currentId, { points: [startX, startY, pos.x, pos.y] } as Partial<ArrowShape>)
      }
    },
    [activeTool, camera, getCanvasPos, setCamera, addShape, updateShape, strokeColor, fillColor, strokeWidth, pencilPoints, emitCursor]
  )

  const handleMouseUp = useCallback(() => {
    isPanning.current = false
    if (!drawing.current.isDrawing) return

    const { currentId } = drawing.current

    if (activeTool === 'text' && currentId === null) {
      const pos = { x: drawing.current.startX, y: drawing.current.startY }
      addShape({ type: 'text', x: pos.x, y: pos.y, text: 'Text', fontSize: 18, fontFamily: 'Inter, sans-serif', rotation: 0, stroke: 'transparent', fill: strokeColor, strokeWidth: 0, opacity: 1 })
    }

    drawing.current = { isDrawing: false, startX: 0, startY: 0, currentId: null }
    setPencilPoints([])
  }, [activeTool, addShape, strokeColor])

  const handleShapeClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>, id: string) => {
      if (activeTool !== 'select') return
      e.cancelBubble = true
      const multi = e.evt.shiftKey
      if (multi) {
        setSelectedIds(selectedIds.includes(id) ? selectedIds.filter((s) => s !== id) : [...selectedIds, id])
      } else {
        setSelectedIds([id])
      }
    },
    [activeTool, selectedIds, setSelectedIds]
  )

  const handleTransformEnd = useCallback(
    (e: Konva.KonvaEventObject<Event>, shape: Shape) => {
      const node = e.target
      const scaleX = node.scaleX()
      const scaleY = node.scaleY()
      node.scaleX(1)
      node.scaleY(1)
      if (shape.type === 'rectangle') {
        updateShape(shape.id, { x: node.x(), y: node.y(), width: Math.max(5, (shape as RectangleShape).width * scaleX), height: Math.max(5, (shape as RectangleShape).height * scaleY), rotation: node.rotation() } as Partial<RectangleShape>)
      } else if (shape.type === 'circle') {
        updateShape(shape.id, { x: node.x(), y: node.y(), radiusX: Math.max(5, (shape as CircleShape).radiusX * scaleX), radiusY: Math.max(5, (shape as CircleShape).radiusY * scaleY), rotation: node.rotation() } as Partial<CircleShape>)
      } else {
        updateShape(shape.id, { x: node.x(), y: node.y(), rotation: node.rotation() })
      }
    },
    [updateShape]
  )

  const handleDragEnd = useCallback(
    (e: Konva.KonvaEventObject<DragEvent>, id: string) => {
      updateShape(id, { x: e.target.x(), y: e.target.y() })
    },
    [updateShape]
  )

  const renderShape = (shape: Shape) => {
    const isSelected = selectedIds.includes(shape.id)
    const draggable = activeTool === 'select'
    const shadow = isSelected ? { shadowEnabled: true, shadowColor: 'rgba(59,130,246,0.4)', shadowBlur: 8 } : {}
    const commonProps = {
      id: shape.id,
      key: shape.id,
      x: shape.x,
      y: shape.y,
      rotation: shape.rotation,
      opacity: shape.opacity,
      draggable,
      onClick: (e: Konva.KonvaEventObject<MouseEvent>) => handleShapeClick(e, shape.id),
      onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => handleDragEnd(e, shape.id),
      onTransformEnd: (e: Konva.KonvaEventObject<Event>) => handleTransformEnd(e, shape),
    }

    switch (shape.type) {
      case 'rectangle':
        return <Rect {...commonProps} {...shadow} width={(shape as RectangleShape).width} height={(shape as RectangleShape).height} stroke={shape.stroke} fill={shape.fill === 'transparent' ? undefined : shape.fill} strokeWidth={shape.strokeWidth} strokeScaleEnabled={false} />
      case 'circle':
        return <Ellipse {...commonProps} {...shadow} radiusX={(shape as CircleShape).radiusX} radiusY={(shape as CircleShape).radiusY} stroke={shape.stroke} fill={shape.fill === 'transparent' ? undefined : shape.fill} strokeWidth={shape.strokeWidth} strokeScaleEnabled={false} />
      case 'pencil':
        return <Line {...commonProps} points={(shape as PencilShape).points} stroke={shape.stroke} strokeWidth={shape.strokeWidth} tension={0.5} lineCap="round" lineJoin="round" strokeScaleEnabled={false} />
      case 'text':
        return <Text {...commonProps} text={(shape as TextShape).text} fontSize={(shape as TextShape).fontSize} fontFamily={(shape as TextShape).fontFamily} fill={shape.fill} stroke={shape.stroke === 'transparent' ? undefined : shape.stroke} />
      case 'arrow':
        return <Arrow {...commonProps} points={(shape as ArrowShape).points} stroke={shape.stroke} fill={shape.fill} strokeWidth={shape.strokeWidth} pointerLength={12} pointerWidth={10} strokeScaleEnabled={false} />
      default:
        return null
    }
  }

  const cursorStyle =
    activeTool === 'hand' ? (isPanning.current ? 'grabbing' : 'grab') :
    activeTool === 'eraser' ? 'crosshair' :
    activeTool === 'select' ? 'default' : 'crosshair'

  const canvasBg = getCSSVar('--canvas-bg') || (theme === 'dark' ? '#1a1a2e' : '#fafafa')

  return (
    <Stage
      ref={stageRef}
      width={size.width}
      height={size.height}
      style={{ cursor: cursorStyle, background: canvasBg }}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={emitCursorLeave}
    >
      <Layer>
        <GridBackground camera={camera} size={size} theme={theme} />
      </Layer>
      <Layer x={camera.x} y={camera.y} scaleX={camera.zoom} scaleY={camera.zoom}>
        {shapes.map(renderShape)}
        <Transformer
          ref={transformerRef}
          borderStroke="#3b82f6"
          borderStrokeWidth={1.5}
          anchorFill="#fff"
          anchorStroke="#3b82f6"
          anchorSize={8}
          anchorCornerRadius={2}
          rotateEnabled={true}
          keepRatio={false}
          enabledAnchors={['top-left','top-center','top-right','middle-right','bottom-right','bottom-center','bottom-left','middle-left']}
        />
      </Layer>
    </Stage>
  )
}

function GridBackground({
  camera,
  size,
  theme,
}: {
  camera: { x: number; y: number; zoom: number }
  size: { width: number; height: number }
  theme: 'light' | 'dark'
}) {
  const gridColor = theme === 'dark' ? '#2a2a3e' : '#e5e7eb'
  const gridSize = 40 * camera.zoom
  const offsetX = camera.x % gridSize
  const offsetY = camera.y % gridSize
  const lines: React.ReactNode[] = []
  const cols = Math.ceil(size.width / gridSize) + 2
  const rows = Math.ceil(size.height / gridSize) + 2

  for (let i = 0; i < cols; i++) {
    lines.push(<Line key={`v${i}`} points={[offsetX + i * gridSize, 0, offsetX + i * gridSize, size.height]} stroke={gridColor} strokeWidth={1} />)
  }
  for (let j = 0; j < rows; j++) {
    lines.push(<Line key={`h${j}`} points={[0, offsetY + j * gridSize, size.width, offsetY + j * gridSize]} stroke={gridColor} strokeWidth={1} />)
  }
  return <Group>{lines}</Group>
}
