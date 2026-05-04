import { useEffect, useState } from 'react'
import type { Camera } from '@/types'

export interface BBox {
  id: string
  x: number
  y: number
  w: number
  h: number
  label: 'Person' | 'Hard Hat' | 'No Hard Hat' | 'Safety Vest' | 'No Vest'
  confidence: number
  violating: boolean
}

const LABELS: BBox['label'][] = [
  'Person',
  'Hard Hat',
  'No Hard Hat',
  'Safety Vest',
  'No Vest',
]

const randBbox = (id: string): BBox => {
  const w = 0.1 + Math.random() * 0.2
  const h = 0.2 + Math.random() * 0.25
  const label = LABELS[Math.floor(Math.random() * LABELS.length)]
  const violating = label === 'No Hard Hat' || label === 'No Vest'
  return {
    id,
    x: Math.random() * (1 - w),
    y: Math.random() * (1 - h),
    w,
    h,
    label,
    confidence: 0.65 + Math.random() * 0.33,
    violating,
  }
}

/**
 * Per online camera, emits a set of bounding boxes every 2–5s.
 * Boxes expire after ~4 seconds.
 */
export const useLiveFeedSimulation = (camera: Camera | undefined, enabled = true) => {
  const [boxes, setBoxes] = useState<BBox[]>([])

  useEffect(() => {
    if (!enabled || !camera || camera.status === 'offline') {
      setBoxes([])
      return
    }
    let timer: number | undefined
    const tick = () => {
      const count = 1 + Math.floor(Math.random() * 3)
      const next: BBox[] = []
      for (let i = 0; i < count; i++) {
        next.push(randBbox(`${camera.id}-bb-${Date.now()}-${i}`))
      }
      setBoxes(next)
      const delay = 2000 + Math.random() * 3000
      timer = window.setTimeout(tick, delay)
    }
    tick()
    return () => {
      if (timer) window.clearTimeout(timer)
    }
  }, [camera?.id, camera?.status, enabled])

  return boxes
}
