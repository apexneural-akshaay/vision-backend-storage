import { useMemo } from 'react'
import {
  HardHat, ShieldAlert, Flame, Users, Timer, ScanLine, Car,
  PersonStanding, UserCheck, ArrowLeftRight, Hash, EyeOff,
  Lock, CheckCircle2, type LucideIcon,
} from 'lucide-react'
import { Card, CardBody, Badge, PageHeader } from '@/components/user-shared'
import { usePipelinesStore } from '@/stores/pipelines.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { MOCK_PIPELINES, MOCK_PLANS } from '@/data/mock/user-pipelines.mock'
import type { PipelineCategory } from '@/types'

const ICON_MAP: Record<string, LucideIcon> = {
  HardHat, ShieldAlert, Flame, Users, Timer, ScanLine, Car,
  PersonStanding, UserCheck, ArrowLeftRight, Hash, EyeOff,
}

const CATEGORY_META: Record<PipelineCategory, { label: string; tone: 'brand' | 'success' | 'warning' }> = {
  safety:    { label: 'Safety',    tone: 'warning' },
  security:  { label: 'Security',  tone: 'brand' },
  analytics: { label: 'Analytics', tone: 'success' },
}

const TIER_COLORS: Record<string, string> = {
  starter:      'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  professional: 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300',
  enterprise:   'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
}

export const PipelinesPage = () => {
  const orgPlanId = usePipelinesStore(s => s.orgPlanId)
  const cameraPipelinesMap = usePipelinesStore(s => s.cameraPipelines)
  const cameras = useCamerasStore(s => s.cameras)

  const orgPlan = useMemo(() => MOCK_PLANS.find(p => p.id === orgPlanId), [orgPlanId])
  const activePipelineIds = new Set(orgPlan?.pipelineIds ?? [])

  // count how many cameras have each pipeline enabled
  const cameraCountPerPipeline = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const cam of cameras) {
      const pids = cameraPipelinesMap[cam.id] ?? []
      for (const pid of pids) {
        counts[pid] = (counts[pid] ?? 0) + 1
      }
    }
    return counts
  }, [cameras, cameraPipelinesMap])

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader back title="Pipelines" description="AI processing pipelines available on your plan." />

      {/* Current Plan Card */}
      {orgPlan && (
        <Card>
          <CardBody>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${TIER_COLORS[orgPlan.tier]}`}>
                    {orgPlan.tier}
                  </span>
                  <h2 className="text-base font-semibold text-gray-900 dark:text-gray-50">
                    {orgPlan.name} Plan
                  </h2>
                </div>
                <p className="mt-1 text-sm text-gray-500">{orgPlan.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {orgPlan.features.map(f => (
                    <span key={f} className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                      <CheckCircle2 size={10} className="text-green-500" />
                      {f}
                    </span>
                  ))}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">
                  ${orgPlan.priceUsd.toLocaleString()}
                </p>
                <p className="text-xs text-gray-400">/ month</p>
                <p className="mt-1 text-xs text-gray-500">
                  {orgPlan.maxCameras === -1 ? 'Unlimited' : `Up to ${orgPlan.maxCameras}`} cameras ·{' '}
                  {orgPlan.maxMacs === -1 ? 'Unlimited' : orgPlan.maxMacs} Macs
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Pipelines Grid */}
      <div>
        <h3 className="mb-3 text-sm font-medium text-gray-500 uppercase tracking-wide">
          {activePipelineIds.size} of {MOCK_PIPELINES.length} pipelines active
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MOCK_PIPELINES.map(pipeline => {
            const active = activePipelineIds.has(pipeline.id)
            const Icon = ICON_MAP[pipeline.iconName] ?? ShieldAlert
            const meta = CATEGORY_META[pipeline.category]
            const camCount = cameraCountPerPipeline[pipeline.id] ?? 0

            return (
              <div
                key={pipeline.id}
                className={[
                  'relative rounded-xl border p-4 transition-all',
                  active
                    ? 'border-gray-200 bg-white shadow-card dark:border-gray-800 dark:bg-gray-900'
                    : 'border-dashed border-gray-200 bg-gray-50/50 opacity-60 dark:border-gray-800 dark:bg-gray-900/50',
                ].join(' ')}
              >
                {!active && (
                  <div className="absolute right-3 top-3">
                    <Lock size={13} className="text-gray-400" />
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <div className={[
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                    active ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300' : 'bg-gray-100 text-gray-400 dark:bg-gray-800',
                  ].join(' ')}>
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-50">
                        {pipeline.name}
                      </p>
                      <Badge tone={meta.tone} size="sm">{meta.label}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-gray-500 leading-relaxed">
                      {pipeline.description}
                    </p>
                    {active && (
                      <p className="mt-2 text-xs font-medium text-brand-600 dark:text-brand-400">
                        {camCount === 0 ? 'Not assigned to any camera' : `${camCount} camera${camCount > 1 ? 's' : ''}`}
                      </p>
                    )}
                    {!active && (
                      <p className="mt-2 text-xs text-gray-400">Upgrade to unlock</p>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
