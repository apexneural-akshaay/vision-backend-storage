import { Building2, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { StatusDot } from '@/components/user-shared'
import type { Region, Branch, MacDevice } from '@/types'

interface RegionSelectorProps {
  regions: Region[]
  branches: Branch[]
  macs: MacDevice[]
  onSelect: (regionId: string) => void
}

export const RegionSelector = ({ regions, branches, macs, onSelect }: RegionSelectorProps) => {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
        Select region
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {regions.map(region => {
          const regionBranches = branches.filter(b => b.regionId === region.id)
          const regionMacs = macs.filter(m => m.regionId === region.id)
          const onlineMacs = regionMacs.filter(m => m.status === 'online').length
          return (
            <button
              key={region.id}
              type="button"
              onClick={() => onSelect(region.id)}
              className={cn(
                'group flex items-start justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 text-left dark:border-gray-800 dark:bg-gray-900',
                'cursor-pointer transition-all hover:border-brand-300 hover:shadow-card-hover dark:hover:border-brand-500/40',
              )}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-500/15">
                  <Building2 size={18} className="text-brand-600 dark:text-brand-400" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-gray-50">{region.name}</p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {regionBranches.length} branch{regionBranches.length === 1 ? '' : 'es'}
                  </p>
                  <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                    <StatusDot status="online" pulse={false} />
                    {onlineMacs}/{regionMacs.length} Macs online
                  </div>
                </div>
              </div>
              <ChevronRight
                size={16}
                className="mt-1 shrink-0 text-gray-300 transition-colors group-hover:text-brand-500"
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}
