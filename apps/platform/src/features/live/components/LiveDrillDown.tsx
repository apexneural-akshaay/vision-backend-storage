import { ArrowLeft } from 'lucide-react'
import { Button, EmptyState } from '@/components/user-shared'
import { RegionSelector } from '@/components/hierarchy/RegionSelector'
import { BranchSelector } from '@/components/hierarchy/BranchSelector'
import { MacSelector } from '@/components/hierarchy/MacSelector'
import { LiveGrid16 } from './LiveGrid16'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useUIStore } from '@/stores/user-ui.store'
import { MonitorSmartphone } from 'lucide-react'
import { useMemo } from 'react'

interface LiveDrillDownProps {
  mode: 'owner' | 'region'
}

export const LiveDrillDown = ({ mode }: LiveDrillDownProps) => {
  const { regions, branches, macs } = useRoleScope()
  const cameras = useCamerasStore(s => s.cameras)
  const selectedRegionId = useHierarchyStore(s => s.selectedRegionId)
  const selectedBranchId = useHierarchyStore(s => s.selectedBranchId)
  const selectedMacId = useHierarchyStore(s => s.selectedMacId)
  const setSelectedRegion = useHierarchyStore(s => s.setSelectedRegion)
  const setSelectedBranch = useHierarchyStore(s => s.setSelectedBranch)
  const setSelectedMac = useHierarchyStore(s => s.setSelectedMac)

  const selectedMacByBranch = useUIStore(s => s.selectedMacByBranch)
  const setSelectedMacForBranch = useUIStore(s => s.setSelectedMacForBranch)

  // Effective regionId: for RegionManager we lock to their region
  const effectiveRegionId = mode === 'region' ? (regions[0]?.id ?? null) : selectedRegionId

  const cameraCountsByBranch = useMemo(() => {
    const map: Record<string, number> = {}
    cameras.forEach(c => {
      map[c.branchId] = (map[c.branchId] ?? 0) + 1
    })
    return map
  }, [cameras])

  // Step 1: Region (Owner only)
  if (mode === 'owner' && !effectiveRegionId) {
    return (
      <div className="p-4 md:p-6">
        {regions.length === 0 ? (
          <EmptyState
            icon={MonitorSmartphone}
            title="No regions visible"
            description="Create your first region to get started."
          />
        ) : (
          <RegionSelector
            regions={regions}
            branches={branches}
            macs={macs}
            onSelect={setSelectedRegion}
          />
        )}
      </div>
    )
  }

  const regionBranches = branches.filter(b => b.regionId === effectiveRegionId)

  // Step 2: Branch
  if (!selectedBranchId) {
    return (
      <div className="flex flex-col gap-4 p-4 md:p-6">
        {mode === 'owner' && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft size={14} />}
            onClick={() => setSelectedRegion(null)}
            className="self-start"
          >
            Back to regions
          </Button>
        )}
        <BranchSelector
          branches={regionBranches}
          macs={macs}
          cameraCounts={cameraCountsByBranch}
          onSelect={setSelectedBranch}
        />
      </div>
    )
  }

  const branch = branches.find(b => b.id === selectedBranchId)
  const branchMacs = macs.filter(m => m.branchId === selectedBranchId)

  // Resolve selected Mac (fallback to first, remembered per-branch)
  const resolvedMacId =
    selectedMacId && branchMacs.some(m => m.id === selectedMacId)
      ? selectedMacId
      : selectedMacByBranch[selectedBranchId] &&
          branchMacs.some(m => m.id === selectedMacByBranch[selectedBranchId])
        ? selectedMacByBranch[selectedBranchId]
        : branchMacs[0]?.id ?? null

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<ArrowLeft size={14} />}
          onClick={() => setSelectedBranch(null)}
        >
          Back to branches
        </Button>

        {branchMacs.length > 1 && resolvedMacId && (
          <MacSelector
            macs={branchMacs}
            selectedMacId={resolvedMacId}
            onSelect={id => {
              setSelectedMac(id)
              setSelectedMacForBranch(selectedBranchId, id)
            }}
          />
        )}
      </div>

      {branch && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-50">{branch.name}</h2>
          <p className="text-xs text-gray-500">{branch.address}</p>
        </div>
      )}

      {branchMacs.length === 0 ? (
        <EmptyState
          icon={MonitorSmartphone}
          title="No Macs at this branch"
          description="Pair a Mac to start monitoring cameras."
        />
      ) : resolvedMacId ? (
        <LiveGrid16 mac={branchMacs.find(m => m.id === resolvedMacId)!} />
      ) : null}
    </div>
  )
}
