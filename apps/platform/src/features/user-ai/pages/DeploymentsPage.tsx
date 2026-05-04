import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Camera as CameraIcon, Server, Trash2, CheckCircle2,
  Plus, Zap, BarChart2, MonitorSmartphone, FlaskConical,
  Check,
} from 'lucide-react'
import { Button, Dialog } from '@/components/user-shared'
import { useModelsStore } from '@/stores/models.store'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { cn } from '@/lib/cn'
import type { ModelDeployment, AIModel, MacDevice, Camera, MacStatus } from '@/types'

const MAX_SLOTS = 16

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatUptime = (s: number) => {
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  return `${d}d ${h}h ${String(m).padStart(2, '0')}m`
}

// ─── Mac Mini SVG illustration ────────────────────────────────────────────────

const MacMiniIllustration = ({ status, selected }: { status: MacStatus; selected: boolean }) => {
  const ledColor =
    status === 'online' ? '#10B981' : status === 'degraded' ? '#F59E0B' : '#EF4444'

  return (
    <svg viewBox="0 0 96 62" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto drop-shadow-sm">
      {/* 3-D top face */}
      <polygon
        points="14,5 82,5 92,15 24,15"
        fill={selected ? '#818CF8' : '#F1F5F9'}
        stroke={selected ? '#6366F1' : '#CBD5E1'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Right cheek face */}
      <polygon
        points="82,5 92,15 92,52 82,42"
        fill={selected ? '#4F46E5' : '#CBD5E1'}
        stroke={selected ? '#4338CA' : '#94A3B8'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Front face */}
      <rect
        x="14" y="15" width="68" height="27" rx="3"
        fill={selected ? '#6366F1' : '#E2E8F0'}
        stroke={selected ? '#4F46E5' : '#CBD5E1'}
        strokeWidth="1.2"
      />
      {/* Ventilation slots */}
      {[0, 1, 2, 3].map(i => (
        <line
          key={i}
          x1="20" y1={21 + i * 5} x2="52" y2={21 + i * 5}
          stroke={selected ? '#A5B4FC' : '#94A3B8'}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      ))}
      {/* Port cluster */}
      {[0, 1, 2].map(i => (
        <rect
          key={i}
          x="58" y={21 + i * 6} width="18" height="3" rx="1.5"
          fill={selected ? '#A5B4FC' : '#94A3B8'}
          opacity="0.7"
        />
      ))}
      {/* Bottom base */}
      <rect
        x="14" y="42" width="78" height="8" rx="2"
        fill={selected ? '#4338CA' : '#94A3B8'}
        opacity="0.4"
      />
      {/* Status LED */}
      <circle cx="76" cy="38" r="3.5" fill={ledColor} />
      {status === 'online' && (
        <circle cx="76" cy="38" r="6" fill={ledColor} opacity="0.25" />
      )}
    </svg>
  )
}

// ─── Left MAC card ─────────────────────────────────────────────────────────────

const MacSideCard = ({
  mac, deploymentCount, selected, onSelect,
}: {
  mac: MacDevice
  deploymentCount: number
  selected: boolean
  onSelect: () => void
}) => {
  const temp = 28 + Math.floor(mac.cpuUsage * 0.38)

  return (
    <button
      onClick={onSelect}
      className={cn(
        'w-full cursor-pointer rounded-2xl border p-4 text-left transition-all',
        selected
          ? 'border-brand-400 bg-brand-50 shadow-md dark:border-brand-500 dark:bg-brand-900/20'
          : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:hover:border-gray-700',
      )}
    >
      {/* Mac Mini visual */}
      <div className="mb-3 px-2">
        <MacMiniIllustration status={mac.status} selected={selected} />
      </div>

      {/* Name + status */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className={cn(
          'truncate font-mono text-[11px] font-extrabold uppercase tracking-widest',
          selected ? 'text-brand-700 dark:text-brand-300' : 'text-gray-800 dark:text-gray-100',
        )}>
          {mac.displayName}
        </p>
        <span className={cn(
          'shrink-0 rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide',
          mac.status === 'online'
            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
            : mac.status === 'degraded'
            ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400'
            : 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',
        )}>
          {mac.status}
        </span>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-1">
        {[
          { label: 'CPU', val: mac.cpuUsage, unit: '%' },
          { label: 'MEM', val: mac.memoryUsage, unit: '%' },
          { label: 'TEMP', val: temp, unit: '°' },
        ].map(stat => (
          <div key={stat.label} className="rounded-lg bg-gray-50 px-2 py-1.5 dark:bg-gray-800/60">
            <p className="text-[7px] font-semibold uppercase tracking-wider text-gray-400">{stat.label}</p>
            <p className={cn(
              'text-[11px] font-black tabular-nums',
              stat.val >= 85 ? 'text-red-500' : stat.val >= 70 ? 'text-amber-500' : 'text-gray-700 dark:text-gray-200',
            )}>
              {stat.val}<span className="text-[8px] font-normal text-gray-400">{stat.unit}</span>
            </p>
          </div>
        ))}
      </div>

      {/* Pipeline count */}
      <div className={cn(
        'mt-2.5 flex items-center justify-between rounded-lg px-2.5 py-1.5',
        selected ? 'bg-brand-100 dark:bg-brand-800/30' : 'bg-gray-50 dark:bg-gray-800/60',
      )}>
        <span className="text-[8px] font-semibold uppercase tracking-wider text-gray-400">Pipelines</span>
        <span className={cn(
          'font-mono text-[11px] font-bold',
          selected ? 'text-brand-700 dark:text-brand-300' : 'text-gray-700 dark:text-gray-300',
        )}>
          {deploymentCount}/{MAX_SLOTS}
        </span>
      </div>
    </button>
  )
}

// ─── Pipeline mini-row (inside camera card) ────────────────────────────────────

const PipelineRow = ({
  dep, onToggle, onRemove,
}: {
  dep: ModelDeployment
  onToggle: (enabled: boolean) => void
  onRemove: () => void
}) => {
  const last8 = dep.performance.last24h.slice(-8)
  const peak  = Math.max(...last8, 1)
  const fps   = dep.enabled ? Math.max(12, 24 + Math.floor((dep.stats.avgConfidence - 80) * 0.4)) : 0

  return (
    <div className="flex items-center gap-3 px-4 py-2.5">
      {/* Model info */}
      <div className="min-w-0 flex-1">
        <p className="text-[8px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Model</p>
        <p className={cn(
          'truncate text-[11px] font-semibold',
          dep.enabled ? 'text-gray-800 dark:text-gray-200' : 'text-gray-400 dark:text-gray-600',
        )}>
          {dep.modelName}
          <span className="ml-1 text-[9px] font-normal text-gray-400">{dep.modelVersion}</span>
        </p>
      </div>

      {/* Telemetry sparkline */}
      <div className="flex h-5 shrink-0 items-end gap-px">
        {last8.map((v, i) => (
          <div
            key={i}
            className={cn('w-1.5 rounded-sm', dep.enabled ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700')}
            style={{ height: `${Math.max(15, (v / peak) * 100)}%` }}
          />
        ))}
      </div>

      {/* FPS */}
      <div className="flex shrink-0 items-center gap-1">
        <span className={cn(
          'font-mono text-[10px] font-bold',
          dep.enabled ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400 dark:text-gray-600',
        )}>
          {fps}fps
        </span>
        <Zap size={9} className={dep.enabled ? 'text-brand-500' : 'text-gray-300 dark:text-gray-700'} />
      </div>

      {/* Confidence */}
      <span className="shrink-0 text-[9px] text-gray-400">
        {dep.stats.avgConfidence}%
      </span>

      {/* Toggle */}
      <button
        onClick={() => onToggle(!dep.enabled)}
        className={cn(
          'relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full transition-colors',
          dep.enabled ? 'bg-brand-600' : 'bg-gray-300 dark:bg-gray-600',
        )}
      >
        <span className={cn(
          'inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform',
          dep.enabled ? 'translate-x-3.5' : 'translate-x-0.5',
        )} />
      </button>

      {/* Remove */}
      <button
        onClick={onRemove}
        className="shrink-0 cursor-pointer rounded p-0.5 text-gray-300 transition-colors hover:text-red-500 dark:text-gray-700"
      >
        <Trash2 size={11} />
      </button>
    </div>
  )
}

// ─── Camera deployment card ────────────────────────────────────────────────────

const CameraDeploymentCard = ({
  camera, deployments, onToggle, onRemove,
}: {
  camera: Camera
  deployments: ModelDeployment[]
  onToggle: (depId: string, enabled: boolean) => void
  onRemove: (depId: string, modelId: string) => void
}) => (
  <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
    {/* Camera header */}
    <div className="flex items-center gap-3 bg-gray-50 px-4 py-3 dark:bg-gray-800/40">
      {/* Thumbnail */}
      <div
        className="relative shrink-0 overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-700"
        style={{ width: 64, height: 40 }}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <CameraIcon size={14} className="text-gray-400" />
        </div>
        {camera.status === 'online' && (
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500" />
        )}
      </div>

      {/* Camera meta */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-gray-900 dark:text-gray-50">{camera.name}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <span className={cn(
            'rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide',
            camera.status === 'online'
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
              : 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',
          )}>
            {camera.status}
          </span>
          <span className="text-[9px] text-gray-400">Ch {camera.channelNumber}</span>
          <span className="text-[9px] text-gray-400">{camera.resolution}</span>
          <span className="text-[9px] text-gray-400">{camera.fps}fps</span>
        </div>
      </div>

      {/* Pipeline count badge */}
      <div className="shrink-0 rounded-lg bg-gray-100 px-2.5 py-1.5 text-center dark:bg-gray-800">
        <p className="text-[7px] font-semibold uppercase tracking-wider text-gray-400">Pipelines</p>
        <p className="font-mono text-sm font-black text-gray-700 dark:text-gray-300">{deployments.length}</p>
      </div>
    </div>

    {/* Deployment rows */}
    {deployments.length > 0 ? (
      <div className="divide-y divide-gray-100 dark:divide-gray-800">
        {deployments.map(dep => (
          <PipelineRow
            key={dep.id}
            dep={dep}
            onToggle={(enabled) => onToggle(dep.id, enabled)}
            onRemove={() => onRemove(dep.id, dep.modelId)}
          />
        ))}
      </div>
    ) : (
      <div className="flex items-center gap-2 px-4 py-4 text-gray-400">
        <Server size={13} className="shrink-0" />
        <p className="text-[11px]">No pipelines deployed on this camera's MAC</p>
      </div>
    )}
  </div>
)

// ─── Page ─────────────────────────────────────────────────────────────────────

export const DeploymentsPage = () => {
  const macs             = useHierarchyStore(s => s.macs)
  const allCameras       = useCamerasStore(s => s.cameras)
  const deployments      = useModelsStore(s => s.deployments)
  const toggleDeployment = useModelsStore(s => s.toggleDeployment)
  const undeployModel    = useModelsStore(s => s.undeployModel)
  const models           = useModelsStore(s => s.models)
  const deployModel      = useModelsStore(s => s.deployModel)

  const [selectedMacId, setSelectedMacId] = useState<string>(macs[0]?.id ?? '')
  const [addMacId, setAddMacId] = useState<string | null>(null)

  const selectedMac = macs.find(m => m.id === selectedMacId)

  const camerasOnMac = useMemo(
    () => allCameras.filter(c => c.macId === selectedMacId),
    [allCameras, selectedMacId],
  )

  const deploymentsOnMac = useMemo(
    () => deployments.filter(d => d.macId === selectedMacId).sort((a, b) => a.priority - b.priority),
    [deployments, selectedMacId],
  )

  // Bottom bar aggregates
  const totalDetections = deployments.reduce((s, d) => s + d.stats.detectionsToday, 0)
  const totalErrors     = deployments.reduce((s, d) => s + d.stats.errorsToday, 0)
  const health = totalDetections > 0
    ? (totalDetections - totalErrors) / totalDetections * 100
    : 99.8
  const avgUptime = macs.length > 0
    ? macs.reduce((s, m) => s + m.uptime, 0) / macs.length
    : 0

  const detectionVolume = useMemo(() => {
    const bars = 12
    if (deployments.length === 0)
      return Array.from({ length: bars }, (_, i) => 30 + Math.sin(i * 0.8) * 20 + i * 4)
    const result = Array(bars).fill(0)
    deployments.forEach(dep =>
      dep.performance.last24h.slice(-bars).forEach((v, i) => { result[i] += v }),
    )
    return result
  }, [deployments])

  const volPeak = Math.max(...detectionVolume, 1)

  return (
    <div className="flex min-h-full flex-col">
      {/* Page header */}
      <div className="shrink-0 border-b border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-gray-900 md:px-6">
        <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-gray-400">
          Deployments › Inventory
        </p>
        <div className="mt-1 flex items-center justify-between gap-3">
          <h1 className="text-xl font-black text-gray-900 dark:text-gray-50">Deployment Inventory</h1>
          <div className="flex items-center gap-2 text-[11px] text-gray-400">
            <Server size={12} />
            <span>{macs.length} MAC{macs.length !== 1 ? 's' : ''}</span>
            <span className="text-gray-300 dark:text-gray-700">·</span>
            <CameraIcon size={12} />
            <span>{allCameras.length} camera{allCameras.length !== 1 ? 's' : ''}</span>
            <span className="text-gray-300 dark:text-gray-700">·</span>
            <span>{deployments.length} pipeline{deployments.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>

      {/* Main content: left carousel + right camera view */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Left MAC carousel ── */}
        <div className="flex w-52 shrink-0 flex-col border-r border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950 md:w-60">
          <div className="border-b border-gray-200 px-4 py-3 dark:border-gray-800">
            <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">
              MAC Units
            </p>
            <p className="mt-0.5 text-[10px] text-gray-400">
              {macs.filter(m => m.status === 'online').length} online
            </p>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3">
            {macs.length === 0 ? (
              <div className="py-8 text-center">
                <MonitorSmartphone size={24} className="mx-auto text-gray-300 dark:text-gray-700" />
                <p className="mt-2 text-[10px] text-gray-400">No MACs found</p>
              </div>
            ) : (
              macs.map(mac => (
                <MacSideCard
                  key={mac.id}
                  mac={mac}
                  deploymentCount={deployments.filter(d => d.macId === mac.id).length}
                  selected={selectedMacId === mac.id}
                  onSelect={() => setSelectedMacId(mac.id)}
                />
              ))
            )}
          </div>
        </div>

        {/* ── Right: camera-wise deployments ── */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {selectedMac ? (
            <>
              {/* MAC detail header */}
              <div className="shrink-0 border-b border-gray-200 bg-white px-5 py-3.5 dark:border-gray-800 dark:bg-gray-900">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-extrabold uppercase tracking-widest text-gray-900 dark:text-gray-50">
                      {selectedMac.displayName}
                    </p>
                    <p className="mt-0.5 text-[10px] text-gray-400">
                      {selectedMac.model}
                      {' · '}
                      {camerasOnMac.length} camera{camerasOnMac.length !== 1 ? 's' : ''}
                      {' · '}
                      {deploymentsOnMac.length} pipeline{deploymentsOnMac.length !== 1 ? 's' : ''}
                      {' · '}
                      uptime {formatUptime(selectedMac.uptime)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    leftIcon={<Plus size={13} />}
                    onClick={() => setAddMacId(selectedMac.id)}
                  >
                    Deploy Pipeline
                  </Button>
                </div>

                {/* Hardware quick stats */}
                <div className="mt-3 flex items-center gap-4">
                  {[
                    { label: 'CPU', val: selectedMac.cpuUsage, unit: '%' },
                    { label: 'Memory', val: selectedMac.memoryUsage, unit: '%' },
                    { label: 'Disk', val: selectedMac.diskUsage, unit: '%' },
                    { label: 'Temp', val: 28 + Math.floor(selectedMac.cpuUsage * 0.38), unit: '°C' },
                  ].map(stat => (
                    <div key={stat.label} className="text-center">
                      <div className="h-1 w-14 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                        <div
                          className={cn(
                            'h-full rounded-full',
                            stat.val >= 85 ? 'bg-red-500' : stat.val >= 70 ? 'bg-amber-500' : 'bg-brand-500',
                          )}
                          style={{ width: `${stat.val}%` }}
                        />
                      </div>
                      <p className="mt-1 text-[9px] text-gray-400">
                        {stat.label}
                        {' '}
                        <span className="font-semibold text-gray-600 dark:text-gray-400">
                          {stat.val}{stat.unit}
                        </span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Camera cards */}
              <div className="flex-1 overflow-y-auto p-4 md:p-5">
                {camerasOnMac.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-200 py-16 text-center dark:border-gray-800">
                    <CameraIcon size={28} className="text-gray-300 dark:text-gray-700" />
                    <p className="text-sm font-medium text-gray-500">No cameras paired to {selectedMac.displayName}</p>
                    <p className="text-xs text-gray-400">Pair cameras from the Cameras section</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    {camerasOnMac.map(camera => (
                      <CameraDeploymentCard
                        key={camera.id}
                        camera={camera}
                        deployments={deploymentsOnMac.filter(
                          d => !d.cameraIds || d.cameraIds.includes(camera.id),
                        )}
                        onToggle={toggleDeployment}
                        onRemove={(_depId, modelId) => undeployModel(selectedMac.id, modelId)}
                      />
                    ))}
                  </div>
                )}

                {/* No pipelines CTA */}
                {deploymentsOnMac.length === 0 && camerasOnMac.length > 0 && (
                  <div className="mt-4 flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-200 py-10 text-center dark:border-gray-800">
                    <Server size={24} className="text-gray-300 dark:text-gray-700" />
                    <p className="text-sm font-medium text-gray-500">No pipelines deployed on {selectedMac.displayName}</p>
                    <Button size="sm" leftIcon={<Plus size={13} />} onClick={() => setAddMacId(selectedMac.id)}>
                      Deploy Pipeline
                    </Button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center gap-3 text-gray-400">
              <Server size={20} />
              <p className="text-sm">Select a MAC unit from the left</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom aggregate health bar */}
      <div className="shrink-0 border-t border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">
              Aggregate Health
            </p>
            <div className="mt-0.5 flex items-baseline gap-0.5">
              <span className="text-3xl font-black tabular-nums leading-none text-emerald-600 dark:text-emerald-400">
                {health.toFixed(1)}
              </span>
              <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">%</span>
            </div>
            <div className="mt-1">
              <span className="text-[9px] text-gray-400">UPTIME </span>
              <span className="font-mono text-[9px] font-semibold text-gray-600 dark:text-gray-400">
                {formatUptime(avgUptime)}
              </span>
            </div>
          </div>

          <div className="h-10 w-px bg-gray-200 dark:bg-gray-700" />

          <div>
            <p className="mb-2 text-[9px] font-extrabold uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">
              Detection Volume (24h)
            </p>
            <div className="flex h-7 items-end gap-0.5">
              {detectionVolume.map((v, i) => (
                <div
                  key={i}
                  className="w-3 rounded-sm bg-brand-500 opacity-70 transition-all hover:opacity-100"
                  style={{ height: `${Math.max(12, (v / volPeak) * 100)}%` }}
                />
              ))}
            </div>
          </div>

          <div className="h-10 w-px bg-gray-200 dark:bg-gray-700" />

          <div className="ml-auto flex items-center gap-3">
            <div>
              <p className="text-right text-[9px] font-extrabold uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">
                Active Events
              </p>
              <p className="text-right text-2xl font-black tabular-nums leading-none text-gray-900 dark:text-gray-50">
                {totalDetections.toLocaleString()}
              </p>
            </div>
            <button className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-brand-600 text-white transition-colors hover:bg-brand-700">
              <BarChart2 size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Deploy pipeline dialog */}
      <DeployPipelineDialog
        open={!!addMacId}
        initialMacId={addMacId ?? selectedMacId}
        macs={macs}
        allCameras={allCameras}
        models={models}
        deployments={deployments}
        onDeploy={(macId, modelId, cameraIds) => {
          deployModel(macId, modelId, cameraIds)
          setAddMacId(null)
        }}
        onClose={() => setAddMacId(null)}
      />
    </div>
  )
}

// ─── Deploy pipeline dialog ───────────────────────────────────────────────────

const CATEGORY_COLORS: Record<string, string> = {
  ppe: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  zone: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  behaviour: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  vehicle: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  environment: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300',
  fire_safety: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
}

interface DeployPipelineDialogProps {
  open: boolean
  initialMacId: string
  macs: MacDevice[]
  allCameras: Camera[]
  models: AIModel[]
  deployments: ModelDeployment[]
  onDeploy: (macId: string, modelId: string, cameraIds: string[]) => void
  onClose: () => void
}

const DeployPipelineDialog = ({
  open, initialMacId, macs, allCameras, models, deployments, onDeploy, onClose,
}: DeployPipelineDialogProps) => {
  const navigate = useNavigate()

  const [macId, setMacId] = useState(initialMacId)
  const [modelId, setModelId] = useState<string | null>(null)
  const [cameraIds, setCameraIds] = useState<Set<string>>(new Set())

  // Reset when dialog opens
  useEffect(() => {
    if (open) {
      setMacId(initialMacId)
      setModelId(null)
      setCameraIds(new Set())
    }
  }, [open, initialMacId])

  const camerasOnMac = allCameras.filter(c => c.macId === macId)
  const existingModelIds = deployments.filter(d => d.macId === macId).map(d => d.modelId)
  const available = models.filter(
    m => !existingModelIds.includes(m.id) && m.status !== 'coming_soon' && m.status !== 'upgrade',
  )
  const selectedMac = macs.find(m => m.id === macId)
  const selectedModel = models.find(m => m.id === modelId)

  const handleSelectModel = (id: string) => {
    setModelId(id)
    // Auto-select all cameras on this MAC
    setCameraIds(new Set(camerasOnMac.map(c => c.id)))
  }

  const toggleCamera = (id: string) => {
    setCameraIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    if (cameraIds.size === camerasOnMac.length) setCameraIds(new Set())
    else setCameraIds(new Set(camerasOnMac.map(c => c.id)))
  }

  const canProceed = !!macId && !!modelId && cameraIds.size > 0

  const handleDeploy = () => {
    if (!macId || !modelId) return
    onDeploy(macId, modelId, Array.from(cameraIds))
    onClose()
  }

  const handleTestFirst = () => {
    if (!macId || !modelId) return
    const firstCamId = Array.from(cameraIds)[0]
    onClose()
    navigate('/app/ai/testbench', { state: { modelId, macId, cameraId: firstCamId } })
  }

  return (
    <Dialog open={open} onClose={onClose} title="Deploy Pipeline" size="lg">
      <div className="space-y-6">

        {/* ① MAC Unit */}
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-black text-white">1</span>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">MAC Unit</p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {macs.map(mac => (
              <button
                key={mac.id}
                onClick={() => { setMacId(mac.id); setModelId(null); setCameraIds(new Set()) }}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-all',
                  macId === mac.id
                    ? 'border-brand-400 bg-brand-50 dark:border-brand-500 dark:bg-brand-900/20'
                    : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600',
                )}
              >
                <div className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                  macId === mac.id ? 'bg-brand-100 dark:bg-brand-800/40' : 'bg-gray-100 dark:bg-gray-800',
                )}>
                  <Server size={15} className={macId === mac.id ? 'text-brand-600 dark:text-brand-400' : 'text-gray-500'} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={cn(
                    'truncate text-[11px] font-bold uppercase tracking-wide',
                    macId === mac.id ? 'text-brand-700 dark:text-brand-300' : 'text-gray-800 dark:text-gray-200',
                  )}>
                    {mac.displayName}
                  </p>
                  <p className="text-[9px] text-gray-400">{mac.model} · CPU {mac.cpuUsage}%</p>
                </div>
                {macId === mac.id && (
                  <Check size={14} className="shrink-0 text-brand-600 dark:text-brand-400" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ② Pipeline / Model */}
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-black text-white">2</span>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Pipeline / Model</p>
          </div>
          {available.length === 0 ? (
            <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
              <CheckCircle2 size={18} className="text-emerald-500" />
              <p className="text-sm text-gray-500">All available models are already deployed on {selectedMac?.displayName}.</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {available.map(m => (
                <button
                  key={m.id}
                  onClick={() => handleSelectModel(m.id)}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-all',
                    modelId === m.id
                      ? 'border-brand-400 bg-brand-50 dark:border-brand-500 dark:bg-brand-900/20'
                      : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600',
                  )}
                >
                  <div className={cn(
                    'h-3 w-3 shrink-0 rounded-full border-2 transition-colors',
                    modelId === m.id ? 'border-brand-600 bg-brand-600' : 'border-gray-300 dark:border-gray-600',
                  )} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className={cn(
                        'text-sm font-semibold',
                        modelId === m.id ? 'text-brand-700 dark:text-brand-300' : 'text-gray-800 dark:text-gray-200',
                      )}>
                        {m.name}
                      </p>
                      <span className={cn(
                        'rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide',
                        CATEGORY_COLORS[m.category] ?? 'bg-gray-100 text-gray-600',
                      )}>
                        {m.category.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400">{m.version} · {m.accuracy}% accuracy · {m.inferenceSpeed}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ③ Assign Cameras */}
        {modelId && (
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-black text-white">3</span>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Assign to Cameras
                </p>
              </div>
              <button
                onClick={toggleAll}
                className="cursor-pointer text-[10px] font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
              >
                {cameraIds.size === camerasOnMac.length ? 'Deselect all' : 'Select all'}
              </button>
            </div>
            {camerasOnMac.length === 0 ? (
              <p className="rounded-xl border border-dashed border-gray-200 p-4 text-center text-sm text-gray-400 dark:border-gray-700">
                No cameras paired to {selectedMac?.displayName}
              </p>
            ) : (
              <div className="space-y-1.5">
                {camerasOnMac.map(cam => (
                  <button
                    key={cam.id}
                    onClick={() => toggleCamera(cam.id)}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-all',
                      cameraIds.has(cam.id)
                        ? 'border-brand-300 bg-brand-50 dark:border-brand-600 dark:bg-brand-900/20'
                        : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600',
                    )}
                  >
                    {/* Checkbox */}
                    <div className={cn(
                      'flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 transition-colors',
                      cameraIds.has(cam.id)
                        ? 'border-brand-600 bg-brand-600'
                        : 'border-gray-300 dark:border-gray-600',
                    )}>
                      {cameraIds.has(cam.id) && <Check size={9} className="text-white" strokeWidth={3} />}
                    </div>
                    {/* Camera thumb */}
                    <div className="flex h-8 w-12 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
                      <CameraIcon size={12} className="text-gray-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={cn(
                        'truncate text-[11px] font-semibold',
                        cameraIds.has(cam.id) ? 'text-brand-700 dark:text-brand-300' : 'text-gray-800 dark:text-gray-200',
                      )}>
                        {cam.name}
                      </p>
                      <p className="text-[9px] text-gray-400">
                        Ch {cam.channelNumber} · {cam.resolution} · {cam.fps}fps
                      </p>
                    </div>
                    <span className={cn(
                      'shrink-0 rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase',
                      cam.status === 'online'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
                        : 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',
                    )}>
                      {cam.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Summary + CTAs */}
        {canProceed && (
          <div className="rounded-xl border border-brand-200 bg-brand-50 p-3 dark:border-brand-800 dark:bg-brand-900/20">
            <p className="text-[10px] text-brand-700 dark:text-brand-300">
              <span className="font-bold">{selectedModel?.name}</span> will be deployed on{' '}
              <span className="font-bold">{selectedMac?.displayName}</span> and process{' '}
              <span className="font-bold">{cameraIds.size} camera{cameraIds.size !== 1 ? 's' : ''}</span>.
            </p>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4 dark:border-gray-800">
          <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!canProceed}
            leftIcon={<FlaskConical size={13} />}
            onClick={handleTestFirst}
          >
            Test
          </Button>
          <Button
            size="sm"
            disabled={!canProceed}
            leftIcon={<Zap size={13} />}
            onClick={handleDeploy}
          >
            Deploy Pipeline
          </Button>
        </div>

      </div>
    </Dialog>
  )
}
