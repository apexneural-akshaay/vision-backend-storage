import { useState, useMemo } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ArrowLeft, Pencil, MousePointer2, Plus, Layers } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button, EmptyState, ErrorBoundary } from '@/components/user-shared'
import { ZoneCanvas } from '../components/ZoneCanvas'
import { ZoneRuleConfig } from '../components/ZoneRuleConfig'
import { useCamerasStore } from '@/stores/cameras.store'
import type { Zone, ZonePoint } from '@/types'

const DEFAULT_COLORS = ['#6366F1', '#EF4444', '#F59E0B', '#10B981', '#3B82F6']

export const ZoneEditorPage = () => {
  const { cameraId: id } = useParams<{ cameraId: string }>()
  const navigate = useNavigate()
  const camera = useCamerasStore(s => s.cameras.find(c => c.id === id))
  const allZones = useCamerasStore(s => s.zones)
  const zones = useMemo(() => allZones.filter(z => z.cameraId === id), [allZones, id])
  const addZone = useCamerasStore(s => s.addZone)
  const updateZone = useCamerasStore(s => s.updateZone)
  const deleteZone = useCamerasStore(s => s.deleteZone)

  const [mode, setMode] = useState<'select' | 'draw'>('select')
  const [selectedId, setSelectedId] = useState<string | null>(
    zones[0]?.id ?? null,
  )

  const selectedZone = useMemo(
    () => zones.find(z => z.id === selectedId) ?? null,
    [zones, selectedId],
  )

  if (!camera) {
    return (
      <div className="p-6">
        <EmptyState
          icon={Layers}
          title="Camera not found"
          action={
            <Link to="/app/devices">
              <Button variant="secondary">Back to devices</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const handleCreate = (points: ZonePoint[]) => {
    const color = DEFAULT_COLORS[zones.length % DEFAULT_COLORS.length]
    const id = addZone({
      cameraId: camera.id,
      name: `Zone ${zones.length + 1}`,
      points,
      color,
      rules: {
        ppeRequired: ['hard_hat'],
        sensitivity: 'medium',
        alertAfterViolations: 2,
        withinMinutes: 10,
      },
    })
    setSelectedId(id)
    setMode('select')
    toast.success('Zone created')
  }

  const handleSave = (updates: Partial<Zone>) => {
    if (!selectedZone) return
    updateZone(selectedZone.id, updates)
    toast.success('Zone saved')
  }

  const handleDelete = () => {
    if (!selectedZone) return
    if (!confirm(`Delete zone "${selectedZone.name}"?`)) return
    deleteZone(selectedZone.id)
    setSelectedId(null)
    toast.success('Zone deleted')
  }

  return (
    <div>
      <div className="flex items-center gap-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:px-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="cursor-pointer flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50 hover:text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold text-gray-900 dark:text-gray-50">
            Zones · {camera.name}
          </h1>
          <p className="text-xs text-gray-500">
            {zones.length} zone{zones.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-1">
          <button
            onClick={() => setMode('select')}
            className={`inline-flex h-8 items-center gap-1 rounded-md px-3 text-xs font-semibold cursor-pointer transition-colors ${
              mode === 'select'
                ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-gray-50'
                : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'
            }`}
          >
            <MousePointer2 size={14} />
            Select
          </button>
          <button
            onClick={() => setMode('draw')}
            className={`inline-flex h-8 items-center gap-1 rounded-md px-3 text-xs font-semibold cursor-pointer transition-colors ${
              mode === 'draw'
                ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-gray-50'
                : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'
            }`}
          >
            <Pencil size={14} />
            Draw
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-3 md:gap-6 md:p-6">
        <div className="md:col-span-2">
          <ErrorBoundary variant="page">
            <ZoneCanvas
              zones={zones}
              mode={mode}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onUpdate={(id, points) => updateZone(id, { points })}
              onCreate={handleCreate}
            />
          </ErrorBoundary>

          <div className="mt-3 rounded-lg bg-blue-50 dark:bg-blue-950/40 px-3 py-2 text-xs text-blue-700 dark:text-blue-300">
            {mode === 'draw'
              ? 'Click and drag to draw a bounding box · Esc to cancel'
              : 'Click a zone to select · drag corner handles to resize'}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-50">
              {selectedZone ? 'Zone rules' : `Zones (${zones.length})`}
            </h2>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Plus size={14} />}
              onClick={() => {
                setMode('draw')
                setSelectedId(null)
              }}
            >
              New zone
            </Button>
          </div>

          <div className="p-4">
            {selectedZone ? (
              <ZoneRuleConfig
                zone={selectedZone}
                onSave={handleSave}
                onDelete={handleDelete}
              />
            ) : zones.length === 0 ? (
              <p className="text-sm text-gray-500 py-8 text-center">
                No zones yet. Click "New zone" to draw one.
              </p>
            ) : (
              <ul className="flex flex-col gap-1">
                {zones.map(z => (
                  <li key={z.id}>
                    <button
                      onClick={() => setSelectedId(z.id)}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <span
                        className="h-3 w-3 rounded-sm"
                        style={{ backgroundColor: z.color }}
                      />
                      <span className="flex-1 truncate text-gray-900 dark:text-gray-50">
                        {z.name}
                      </span>
                      <span className="text-xs text-gray-400">
                        {z.rules.sensitivity}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
