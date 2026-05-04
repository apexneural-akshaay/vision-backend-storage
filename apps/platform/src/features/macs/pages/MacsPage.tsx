import { useState, useMemo } from 'react'
import { Plus, Search, MonitorSmartphone } from 'lucide-react'
import { Button, EmptyState, Input, PageHeader, Select } from '@/components/user-shared'
import { MacCard } from '../components/MacCard'
import { PairMacDialog } from '../components/PairMacDialog'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { can } from '@/lib/roleGuard'
import type { MacStatus } from '@/types'

type SortKey = 'name' | 'branch' | 'status' | 'cpu' | 'cameras'

export const MacsPage = () => {
  const user = useAuthStore(s => s.user)
  const { macs: scopedMacs, regions, branches } = useRoleScope()
  const allBranches = useHierarchyStore(s => s.branches)

  const [pairOpen, setPairOpen] = useState(false)
  const [regionFilter, setRegionFilter] = useState<string>('')
  const [branchFilter, setBranchFilter] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<MacStatus | ''>('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortKey>('branch')

  const filtered = useMemo(() => {
    let result = scopedMacs
    if (regionFilter) result = result.filter(m => m.regionId === regionFilter)
    if (branchFilter) result = result.filter(m => m.branchId === branchFilter)
    if (statusFilter) result = result.filter(m => m.status === statusFilter)
    const q = search.trim().toLowerCase()
    if (q) {
      result = result.filter(
        m =>
          m.displayName.toLowerCase().includes(q) ||
          m.ipAddress.includes(q) ||
          m.serialNumber.toLowerCase().includes(q),
      )
    }
    const branchNameOf = (bId: string) =>
      allBranches.find(b => b.id === bId)?.name ?? ''
    return [...result].sort((a, b) => {
      if (sort === 'name') return a.displayName.localeCompare(b.displayName)
      if (sort === 'branch') return branchNameOf(a.branchId).localeCompare(branchNameOf(b.branchId))
      if (sort === 'status') return a.status.localeCompare(b.status)
      if (sort === 'cpu') return b.cpuUsage - a.cpuUsage
      if (sort === 'cameras') return b.cameraCount - a.cameraCount
      return 0
    })
  }, [scopedMacs, regionFilter, branchFilter, statusFilter, search, sort, allBranches])

  const canPair = can(user?.role, 'manage_macs')

  return (
    <div>
      <PageHeader back
        title="Mac Units"
        description={`${filtered.length} of ${scopedMacs.length} processing units`}
        actions={
          canPair ? (
            <Button leftIcon={<Plus size={16} />} onClick={() => setPairOpen(true)}>
              Pair Mac
            </Button>
          ) : null
        }
      />

      <div className="grid grid-cols-1 gap-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:grid-cols-5 md:px-6">
        <div className="md:col-span-1">
          <Input
            placeholder="Search name / IP / serial"
            leftIcon={<Search size={14} />}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {user?.role === 'Owner' && (
          <Select
            value={regionFilter}
            onChange={e => {
              setRegionFilter(e.target.value)
              setBranchFilter('')
            }}
            options={[
              { value: '', label: 'All regions' },
              ...regions.map(r => ({ value: r.id, label: r.name })),
            ]}
          />
        )}
        {(user?.role === 'Owner' || user?.role === 'RegionManager') && (
          <Select
            value={branchFilter}
            onChange={e => setBranchFilter(e.target.value)}
            options={[
              { value: '', label: 'All branches' },
              ...branches
                .filter(b => !regionFilter || b.regionId === regionFilter)
                .map(b => ({ value: b.id, label: b.name })),
            ]}
          />
        )}
        <Select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as MacStatus | '')}
          options={[
            { value: '', label: 'All statuses' },
            { value: 'online', label: 'Online' },
            { value: 'degraded', label: 'Degraded' },
            { value: 'offline', label: 'Offline' },
          ]}
        />
        <Select
          value={sort}
          onChange={e => setSort(e.target.value as SortKey)}
          options={[
            { value: 'branch', label: 'Sort: Branch' },
            { value: 'name', label: 'Sort: Name' },
            { value: 'status', label: 'Sort: Status' },
            { value: 'cpu', label: 'Sort: CPU (high first)' },
            { value: 'cameras', label: 'Sort: Camera count' },
          ]}
        />
      </div>

      <div className="p-4 md:p-6">
        {filtered.length === 0 ? (
          <EmptyState
            icon={MonitorSmartphone}
            title={scopedMacs.length === 0 ? 'No Mac units paired yet' : 'No Macs match your filters'}
            description={
              scopedMacs.length === 0
                ? 'Pair an on-premise Mac to process camera streams locally.'
                : 'Try clearing filters to see all scoped units.'
            }
            action={
              canPair && scopedMacs.length === 0 ? (
                <Button leftIcon={<Plus size={16} />} onClick={() => setPairOpen(true)}>
                  Pair Mac
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map(mac => <MacCard key={mac.id} mac={mac} />)}
          </div>
        )}
      </div>

      <PairMacDialog open={pairOpen} onClose={() => setPairOpen(false)} />
    </div>
  )
}
