import { Store, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { StatusDot } from '@/components/user-shared'
import type { Branch, MacDevice } from '@/types'

interface BranchSelectorProps {
  branches: Branch[]
  macs: MacDevice[]
  cameraCounts: Record<string, number>
  onSelect: (branchId: string) => void
}

export const BranchSelector = ({
  branches,
  macs,
  cameraCounts,
  onSelect,
}: BranchSelectorProps) => {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
        Select branch
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {branches.map(branch => {
          const branchMacs = macs.filter(m => m.branchId === branch.id)
          const online = branchMacs.filter(m => m.status === 'online').length
          const degraded = branchMacs.filter(m => m.status === 'degraded').length
          const offline = branchMacs.filter(m => m.status === 'offline').length
          return (
            <button
              key={branch.id}
              type="button"
              onClick={() => onSelect(branch.id)}
              className={cn(
                'group flex items-start justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 text-left dark:border-gray-800 dark:bg-gray-900',
                'cursor-pointer transition-all hover:border-brand-300 hover:shadow-card-hover dark:hover:border-brand-500/40',
              )}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-500/15">
                  <Store size={18} className="text-brand-600 dark:text-brand-400" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-gray-50">{branch.name}</p>
                  <p className="mt-0.5 text-xs text-gray-500 line-clamp-2">{branch.address}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    {online > 0 && (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <StatusDot status="online" pulse={false} /> {online} online
                      </span>
                    )}
                    {degraded > 0 && (
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                        <StatusDot status="degraded" pulse={false} /> {degraded} degraded
                      </span>
                    )}
                    {offline > 0 && (
                      <span className="inline-flex items-center gap-1 text-gray-500">
                        <StatusDot status="offline" pulse={false} /> {offline} offline
                      </span>
                    )}
                    <span className="text-gray-400">
                      · {cameraCounts[branch.id] ?? 0} cameras
                    </span>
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
