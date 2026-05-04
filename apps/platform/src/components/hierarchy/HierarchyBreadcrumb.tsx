import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/stores/user-auth.store'
import { useHierarchyStore } from '@/stores/hierarchy.store'

export interface BreadcrumbSegment {
  label: string
  to?: string
}

interface HierarchyBreadcrumbProps {
  /** Current page segments beyond the hierarchy (e.g. "Live", "Cameras") */
  trail?: BreadcrumbSegment[]
  regionId?: string | null
  branchId?: string | null
  macId?: string | null
  className?: string
}

/**
 * Builds Org > Region > Branch > Mac > ...trail based on provided IDs and user scope.
 * Owners see org/region/branch/mac. Region/Store managers have truncated roots.
 */
export const HierarchyBreadcrumb = ({
  trail = [],
  regionId,
  branchId,
  macId,
  className,
}: HierarchyBreadcrumbProps) => {
  const org = useAuthStore(s => s.org)
  const role = useAuthStore(s => s.user?.role)
  const regions = useHierarchyStore(s => s.regions)
  const branches = useHierarchyStore(s => s.branches)
  const macs = useHierarchyStore(s => s.macs)

  const segments: BreadcrumbSegment[] = []

  if (role === 'Owner' && org) {
    segments.push({ label: org.name, to: '/app/overview' })
  }

  if (regionId) {
    const region = regions.find(r => r.id === regionId)
    if (region) {
      segments.push({
        label: region.name,
        to: role === 'Owner' || role === 'RegionManager' ? '/app/overview' : undefined,
      })
    }
  }

  if (branchId) {
    const branch = branches.find(b => b.id === branchId)
    if (branch) {
      segments.push({ label: branch.name })
    }
  }

  if (macId) {
    const mac = macs.find(m => m.id === macId)
    if (mac) {
      segments.push({ label: mac.displayName, to: `/app/macs/${mac.id}` })
    }
  }

  const all = [...segments, ...trail]
  if (all.length === 0) return null

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        'flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 overflow-x-auto whitespace-nowrap',
        className,
      )}
    >
      {all.map((seg, idx) => {
        const isLast = idx === all.length - 1
        return (
          <Fragment key={`${seg.label}-${idx}`}>
            {idx > 0 && <ChevronRight size={12} className="shrink-0 text-gray-300 dark:text-gray-600" />}
            {seg.to && !isLast ? (
              <Link
                to={seg.to}
                className="cursor-pointer hover:text-brand-600 dark:hover:text-brand-400"
              >
                {seg.label}
              </Link>
            ) : (
              <span
                className={isLast ? 'font-medium text-gray-900 dark:text-gray-100' : undefined}
              >
                {seg.label}
              </span>
            )}
          </Fragment>
        )
      })}
    </nav>
  )
}
