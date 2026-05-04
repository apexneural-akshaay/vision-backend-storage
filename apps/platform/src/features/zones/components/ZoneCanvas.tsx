import { useRef, useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/cn'
import type { Zone, ZonePoint } from '@/types'

interface ZoneCanvasProps {
  zones: Zone[]
  mode: 'select' | 'draw'
  selectedId: string | null
  onSelect: (id: string | null) => void
  onUpdate: (id: string, points: ZonePoint[]) => void
  onCreate: (points: ZonePoint[]) => void
}

const BASE_W = 1000
const BASE_H = 562

export const ZoneCanvas = ({
  zones, mode, selectedId, onSelect, onUpdate, onCreate,
}: ZoneCanvasProps) => {
  const svgRef = useRef<SVGSVGElement>(null)

  // Bounding-box draw state
  const [dragStart, setDragStart]     = useState<ZonePoint | null>(null)
  const [dragCurrent, setDragCurrent] = useState<ZonePoint | null>(null)

  // Vertex drag state (select mode)
  const [draggingVertex, setDraggingVertex] = useState<{ zoneId: string; idx: number } | null>(null)

  const getPoint = useCallback((e: { clientX: number; clientY: number }): ZonePoint => {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const rect = svg.getBoundingClientRect()
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    }
  }, [])

  // Clear draw state when mode changes
  useEffect(() => {
    if (mode !== 'draw') {
      setDragStart(null)
      setDragCurrent(null)
    }
  }, [mode])

  // Esc cancels in-progress box
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setDragStart(null); setDragCurrent(null) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Global mouse handlers for vertex dragging
  useEffect(() => {
    if (!draggingVertex) return
    const onMove = (e: MouseEvent) => {
      const pt = getPoint(e)
      const zone = zones.find(z => z.id === draggingVertex.zoneId)
      if (!zone) return
      onUpdate(draggingVertex.zoneId, zone.points.map((p, i) => (i === draggingVertex.idx ? pt : p)))
    }
    const onUp = () => setDraggingVertex(null)
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
  }, [draggingVertex, zones, onUpdate, getPoint])

  const pointsToPath = (pts: ZonePoint[]) =>
    pts.length === 0 ? '' :
    'M ' + pts.map(p => `${(p.x * BASE_W).toFixed(1)},${(p.y * BASE_H).toFixed(1)}`).join(' L ') + ' Z'

  // ── Draw mode: mouse-down starts the box ──
  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (mode !== 'draw') return
    if ((e.target as Element).closest('[data-vertex]')) return
    e.preventDefault()
    const pt = getPoint(e)
    setDragStart(pt)
    setDragCurrent(pt)
  }

  // ── Draw mode: mouse-move updates live preview ──
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (mode === 'draw' && dragStart) setDragCurrent(getPoint(e))
  }

  // ── Draw mode: mouse-up commits the zone ──
  const handleMouseUp = (e: React.MouseEvent<SVGSVGElement>) => {
    if (mode !== 'draw' || !dragStart) return
    const end = getPoint(e)
    const x0 = Math.min(dragStart.x, end.x)
    const x1 = Math.max(dragStart.x, end.x)
    const y0 = Math.min(dragStart.y, end.y)
    const y1 = Math.max(dragStart.y, end.y)
    // Ignore accidental micro-drags (< 3% in either axis)
    if (x1 - x0 > 0.03 && y1 - y0 > 0.03) {
      onCreate([
        { x: x0, y: y0 },
        { x: x1, y: y0 },
        { x: x1, y: y1 },
        { x: x0, y: y1 },
      ])
    }
    setDragStart(null)
    setDragCurrent(null)
  }

  // Computed preview rect
  const bbox = dragStart && dragCurrent ? {
    x: Math.min(dragStart.x, dragCurrent.x),
    y: Math.min(dragStart.y, dragCurrent.y),
    w: Math.abs(dragCurrent.x - dragStart.x),
    h: Math.abs(dragCurrent.y - dragStart.y),
  } : null

  const hint =
    mode === 'draw'
      ? dragStart ? 'Release to place zone · Esc to cancel' : 'Click and drag to draw a zone'
      : selectedId ? 'Drag corner handles to resize' : 'Click a zone to select'

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-gray-800 to-gray-950 dark:border-gray-800">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${BASE_W} ${BASE_H}`}
        className={cn('h-full w-full select-none', mode === 'draw' ? 'cursor-crosshair' : 'cursor-default')}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => { setDragStart(null); setDragCurrent(null) }}
        onClick={e => {
          if (mode === 'select' && !(e.target as Element).closest('[data-zone]')) onSelect(null)
        }}
      >
        {/* Grid */}
        <defs>
          <pattern id="zone-grid" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={BASE_W} height={BASE_H} fill="url(#zone-grid)" />

        {/* Existing zones */}
        {zones.map(zone => {
          const selected = zone.id === selectedId
          return (
            <g
              key={zone.id}
              data-zone="true"
              onClick={e => { if (mode === 'select') { e.stopPropagation(); onSelect(zone.id) } }}
              className={mode === 'select' ? 'cursor-pointer' : ''}
            >
              <path
                d={pointsToPath(zone.points)}
                fill={zone.color}
                fillOpacity={selected ? 0.28 : 0.15}
                stroke={zone.color}
                strokeWidth={selected ? 2.5 : 1.5}
              />
              {/* Zone label */}
              {zone.points[0] && (
                <text
                  x={zone.points[0].x * BASE_W + 6}
                  y={zone.points[0].y * BASE_H + 16}
                  className="fill-white select-none"
                  fontSize={12}
                  fontWeight={600}
                  style={{ paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.9)', strokeWidth: 3 }}
                >
                  {zone.name}
                </text>
              )}
              {/* Corner handles when selected */}
              {selected && zone.points.map((p, idx) => (
                <circle
                  key={idx}
                  data-vertex="true"
                  cx={p.x * BASE_W}
                  cy={p.y * BASE_H}
                  r={6}
                  fill="white"
                  stroke={zone.color}
                  strokeWidth={2}
                  className="cursor-grab active:cursor-grabbing"
                  onMouseDown={e => { e.stopPropagation(); setDraggingVertex({ zoneId: zone.id, idx }) }}
                />
              ))}
            </g>
          )
        })}

        {/* Live bounding-box preview */}
        {bbox && (
          <g>
            {/* Fill */}
            <rect
              x={bbox.x * BASE_W} y={bbox.y * BASE_H}
              width={bbox.w * BASE_W} height={bbox.h * BASE_H}
              fill="#6366F1" fillOpacity={0.18}
              stroke="#6366F1" strokeWidth={2} strokeDasharray="8 4"
            />
            {/* Corner dots */}
            {[
              { x: bbox.x,          y: bbox.y          },
              { x: bbox.x + bbox.w, y: bbox.y          },
              { x: bbox.x + bbox.w, y: bbox.y + bbox.h },
              { x: bbox.x,          y: bbox.y + bbox.h },
            ].map((pt, i) => (
              <circle key={i} cx={pt.x * BASE_W} cy={pt.y * BASE_H} r={5} fill="#6366F1" stroke="white" strokeWidth={2} />
            ))}
            {/* Dimension badge */}
            <rect x={bbox.x * BASE_W + 4} y={bbox.y * BASE_H + 4} width={92} height={20} rx={4} fill="rgba(0,0,0,0.65)" />
            <text x={bbox.x * BASE_W + 8} y={bbox.y * BASE_H + 17} fill="white" fontSize={11} fontFamily="monospace">
              {Math.round(bbox.w * 100)}% × {Math.round(bbox.h * 100)}%
            </text>
          </g>
        )}
      </svg>

      {/* Hint pill */}
      <div className="pointer-events-none absolute left-3 top-3 rounded-md bg-black/60 px-2 py-1 text-xs text-white">
        {hint}
      </div>
    </div>
  )
}
