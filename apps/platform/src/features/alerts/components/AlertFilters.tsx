import { Search } from 'lucide-react'
import { Input, Select } from '@/components/user-shared'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useAuthStore } from '@/stores/user-auth.store'
import type { AlertSeverity, AlertStatus } from '@/types'

export interface AlertFilterState {
  severity: AlertSeverity | ''
  status: AlertStatus | ''
  regionId: string
  branchId: string
  macId: string
  cameraId: string
  search: string
}

export const DEFAULT_ALERT_FILTERS: AlertFilterState = {
  severity: '',
  status: '',
  regionId: '',
  branchId: '',
  macId: '',
  cameraId: '',
  search: '',
}

const SEVERITY_OPTIONS = [
  { value: '', label: 'All severities' },
  { value: 'critical', label: 'Critical' },
  { value: 'warning', label: 'Warning' },
  { value: 'info', label: 'Info' },
]

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'acknowledged', label: 'Acknowledged' },
  { value: 'resolved', label: 'Resolved' },
]

interface AlertFiltersProps {
  value: AlertFilterState
  onChange: (v: AlertFilterState) => void
}

export const AlertFilters = ({ value, onChange }: AlertFiltersProps) => {
  const user = useAuthStore(s => s.user)
  const { regions, branches, macs } = useRoleScope()

  const branchesInScope = value.regionId
    ? branches.filter(b => b.regionId === value.regionId)
    : branches
  const macsInScope = value.branchId
    ? macs.filter(m => m.branchId === value.branchId)
    : value.regionId
      ? macs.filter(m => m.regionId === value.regionId)
      : macs

  return (
    <div className="grid grid-cols-1 gap-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:grid-cols-6 md:px-6">
      <div className="md:col-span-2">
        <Input
          placeholder="Search alerts…"
          leftIcon={<Search size={14} />}
          value={value.search}
          onChange={e => onChange({ ...value, search: e.target.value })}
        />
      </div>
      {user?.role === 'Owner' && (
        <Select
          value={value.regionId}
          onChange={e => onChange({ ...value, regionId: e.target.value, branchId: '', macId: '' })}
          options={[
            { value: '', label: 'All regions' },
            ...regions.map(r => ({ value: r.id, label: r.name })),
          ]}
        />
      )}
      {(user?.role === 'Owner' || user?.role === 'RegionManager') && (
        <Select
          value={value.branchId}
          onChange={e => onChange({ ...value, branchId: e.target.value, macId: '' })}
          options={[
            { value: '', label: 'All branches' },
            ...branchesInScope.map(b => ({ value: b.id, label: b.name })),
          ]}
        />
      )}
      {(user?.role === 'Owner' || user?.role === 'RegionManager' || user?.role === 'StoreManager') && (
        <Select
          value={value.macId}
          onChange={e => onChange({ ...value, macId: e.target.value })}
          options={[
            { value: '', label: 'All Macs' },
            ...macsInScope.map(m => ({ value: m.id, label: m.displayName })),
          ]}
        />
      )}
      <Select
        value={value.severity}
        onChange={e => onChange({ ...value, severity: e.target.value as AlertSeverity | '' })}
        options={SEVERITY_OPTIONS}
      />
      {user?.role !== 'Monitor' && (
        <Select
          value={value.status}
          onChange={e => onChange({ ...value, status: e.target.value as AlertStatus | '' })}
          options={STATUS_OPTIONS}
        />
      )}
    </div>
  )
}
