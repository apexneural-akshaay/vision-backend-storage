import {
  HardHat, ShieldAlert, Flame, Users, Timer, ScanLine, Car,
  PersonStanding, UserCheck, ArrowLeftRight, Hash, EyeOff,
  type LucideIcon,
} from 'lucide-react'
import { Badge } from '@/components/user-shared'
import { usePipelinesStore } from '@/stores/pipelines.store'
import type { Pipeline, PipelineCategory } from '@/types'

const ICON_MAP: Record<string, LucideIcon> = {
  HardHat, ShieldAlert, Flame, Users, Timer, ScanLine, Car,
  PersonStanding, UserCheck, ArrowLeftRight, Hash, EyeOff,
}

const CATEGORY_META: Record<PipelineCategory, { label: string; tone: 'brand' | 'success' | 'warning' }> = {
  safety:    { label: 'Safety',    tone: 'warning' },
  security:  { label: 'Security',  tone: 'brand' },
  analytics: { label: 'Analytics', tone: 'success' },
}

interface PipelineSelectorProps {
  selected: string[]
  onChange: (ids: string[]) => void
}

export const PipelineSelector = ({ selected, onChange }: PipelineSelectorProps) => {
  const getAvailablePipelines = usePipelinesStore(s => s.getAvailablePipelines)
  const available = getAvailablePipelines()

  const toggle = (id: string) => {
    onChange(
      selected.includes(id) ? selected.filter(s => s !== id) : [...selected, id],
    )
  }

  if (available.length === 0) {
    return (
      <p className="py-4 text-center text-sm text-gray-400">
        No pipelines available on your current plan.
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {available.map((pipeline: Pipeline) => {
        const isSelected = selected.includes(pipeline.id)
        const Icon = ICON_MAP[pipeline.iconName] ?? ShieldAlert
        const meta = CATEGORY_META[pipeline.category]

        return (
          <li key={pipeline.id}>
            <label className={[
              'flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors',
              isSelected
                ? 'border-brand-300 bg-brand-50/60 dark:border-brand-600 dark:bg-brand-500/10'
                : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800',
            ].join(' ')}>
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggle(pipeline.id)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
              />
              <div className={[
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                isSelected
                  ? 'bg-brand-100 text-brand-600 dark:bg-brand-500/20 dark:text-brand-300'
                  : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
              ].join(' ')}>
                <Icon size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-50">
                    {pipeline.name}
                  </span>
                  <Badge tone={meta.tone} size="sm">{meta.label}</Badge>
                </div>
                <p className="mt-0.5 text-xs text-gray-500 leading-relaxed">
                  {pipeline.description}
                </p>
              </div>
            </label>
          </li>
        )
      })}
    </ul>
  )
}
