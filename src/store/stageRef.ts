import { createRef } from 'react'
import type Konva from 'konva'

// Shared ref so Header can call export on the Konva Stage
export const globalStageRef = createRef<Konva.Stage>()
