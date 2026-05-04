import { useState } from 'react'
import { SlidersHorizontal, X, Search } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Input, Select, Button } from '@/components/user-shared'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useAuthStore } from '@/stores/user-auth.store'
import type { EventType, AlertSeverity } from '@/types'

export interface EventFilterState {
  regionId: string
  branchId: string
  macId: string
  cameraId: string
  type: EventType | ''
  severity: AlertSeverity | ''
  search: string
  dateRange: '24h' | '7d' | '30d' | 'all'
}

export const DEFAULT_FILTERS: EventFilterState = {
  regionId: '',
  branchId: '',
  macId: '',
  cameraId: '',
  type: '',
  severity: '',
  search: '',
  dateRange: 'all',
}

interface EventFiltersProps {
  value: EventFilterState
  onChange: (v: EventFilterState) => void
}

const TYPE_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'ppe_violation', label: 'PPE violation' },
  { value: 'zone_intrusion', label: 'Zone intrusion' },
  { value: 'person_detected', label: 'Person detected' },
  { value: 'vehicle_detected', label: 'Vehicle detected' },
]

const SEVERITY_OPTIONS = [
  { value: '', label: 'All severities' },
  { value: 'critical', label: 'Critical' },
  { value: 'warning', label: 'Warning' },
  { value: 'info', label: 'Info' },
]

const RANGE_OPTIONS = [
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: 'all', label: 'All time' },
]

export const EventFilters = ({ value, onChange }: EventFiltersProps) => {
  const user = useAuthStore(s => s.user)
  const { regions, branches, macs } = useRoleScope()
  const [openMobile, setOpenMobile] = useState(false)

  const activeCount =
    (value.regionId ? 1 : 0) +
    (value.branchId ? 1 : 0) +
    (value.macId ? 1 : 0) +
    (value.cameraId ? 1 : 0) +
    (value.type ? 1 : 0) +
    (value.severity ? 1 : 0) +
    (value.dateRange !== 'all' ? 1 : 0)

  const branchesInScope = value.regionId
    ? branches.filter(b => b.regionId === value.regionId)
    : branches
  const macsInScope = value.branchId
    ? macs.filter(m => m.branchId === value.branchId)
    : value.regionId
      ? macs.filter(m => m.regionId === value.regionId)
      : macs

  const filters = (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
      <div className="md:col-span-2">
        <Input
          placeholder="Search camera or zone…"
          leftIcon={<Search size={14} />}
          value={value.search}
          onChange={e => onChange({ ...value, search: e.target.value })}
        />
      </div>
      {user?.role === 'Owner' && (
        <Select
          options={[
            { value: '', label: 'All regions' },
            ...regions.map(r => ({ value: r.id, label: r.name })),
          ]}
          value={value.regionId}
          onChange={e => onChange({ ...value, regionId: e.target.value, branchId: '', macId: '' })}
        />
      )}
      {(user?.role === 'Owner' || user?.role === 'RegionManager') && (
        <Select
          options={[
            { value: '', label: 'All branches' },
            ...branchesInScope.map(b => ({ value: b.id, label: b.name })),
          ]}
          value={value.branchId}
          onChange={e => onChange({ ...value, branchId: e.target.value, macId: '' })}
        />
      )}
      <Select
        options={[
          { value: '', label: 'All Macs' },
          ...macsInScope.map(m => ({ value: m.id, label: m.displayName })),
        ]}
        value={value.macId}
        onChange={e => onChange({ ...value, macId: e.target.value })}
      />
      <Select
        options={TYPE_OPTIONS}
        value={value.type}
        onChange={e => onChange({ ...value, type: e.target.value as EventType | '' })}
      />
      <Select
        options={SEVERITY_OPTIONS}
        value={value.severity}
        onChange={e => onChange({ ...value, severity: e.target.value as AlertSeverity | '' })}
      />
      <Select
        options={RANGE_OPTIONS}
        value={value.dateRange}
        onChange={e =>
          onChange({ ...value, dateRange: e.target.value as EventFilterState['dateRange'] })
        }
      />
    </div>
  )

  return (
    <>
      <div className="hidden border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-6 py-3 md:block">
        {filters}
        {activeCount > 0 && (
          <button
            onClick={() => onChange(DEFAULT_FILTERS)}
            className="mt-2 inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700"
          >
            <X size={12} />
            Clear filters ({activeCount})
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-2 md:hidden">
        <Input
          placeholder="Search…"
          className="h-9"
          leftIcon={<Search size={14} />}
          value={value.search}
          onChange={e => onChange({ ...value, search: e.target.value })}
        />
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<SlidersHorizontal size={14} />}
          onClick={() => setOpenMobile(o => !o)}
        >
          Filters
          {activeCount > 0 && (
            <span className="ml-1 rounded-full bg-brand-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              {activeCount}
            </span>
          )}
        </Button>
      </div>

      <div
        className={cn(
          'overflow-hidden bg-white dark:bg-gray-900 transition-all duration-200 md:hidden',
          openMobile ? 'max-h-[600px] border-b border-gray-200 dark:border-gray-800' : 'max-h-0',
        )}
      >
        <div className="space-y-2 p-4">{filters}</div>
      </div>
    </>
  )
}
