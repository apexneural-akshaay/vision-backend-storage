import { useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader, EmptyState } from '@/components/user-shared'
import { MonitorSmartphone } from 'lucide-react'
import { HierarchyBreadcrumb } from '@/components/hierarchy/HierarchyBreadcrumb'
import { MacSelector } from '@/components/hierarchy/MacSelector'
import { LiveGrid16 } from '../components/LiveGrid16'
import { LiveDrillDown } from '../components/LiveDrillDown'
import { useAuthStore } from '@/stores/user-auth.store'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useUIStore } from '@/stores/user-ui.store'
import { useHierarchyStore } from '@/stores/hierarchy.store'

export const LivePage = () => {
  const user = useAuthStore(s => s.user)
  const { macs } = useRoleScope()
  const selectedMacByBranch = useUIStore(s => s.selectedMacByBranch)
  const setSelectedMacForBranch = useUIStore(s => s.setSelectedMacForBranch)
  const setSelectedMac = useHierarchyStore(s => s.setSelectedMac)
  const setSelectedBranch = useHierarchyStore(s => s.setSelectedBranch)
  const setSelectedRegion = useHierarchyStore(s => s.setSelectedRegion)
  const [searchParams] = useSearchParams()
  const deepLinkMacId = searchParams.get('mac')

  const isBranchScoped = user?.role === 'StoreManager' || user?.role === 'Monitor'
  const branchId = user?.branchId

  const branchMacs = useMemo(
    () => (isBranchScoped && branchId ? macs.filter(m => m.branchId === branchId) : []),
    [macs, isBranchScoped, branchId],
  )

  const resolvedMacId = useMemo(() => {
    if (!isBranchScoped || !branchId) return null
    if (deepLinkMacId && branchMacs.some(m => m.id === deepLinkMacId)) return deepLinkMacId
    const saved = selectedMacByBranch[branchId]
    if (saved && branchMacs.some(m => m.id === saved)) return saved
    return branchMacs[0]?.id ?? null
  }, [isBranchScoped, branchId, selectedMacByBranch, branchMacs, deepLinkMacId])

  // Owner / RegionManager: pre-drill to the requested Mac from deep link
  useEffect(() => {
    if (!deepLinkMacId || isBranchScoped) return
    const mac = macs.find(m => m.id === deepLinkMacId)
    if (!mac) return
    setSelectedRegion(mac.regionId)
    setSelectedBranch(mac.branchId)
    setSelectedMac(mac.id)
  }, [deepLinkMacId, isBranchScoped, macs, setSelectedRegion, setSelectedBranch, setSelectedMac])

  useEffect(() => {
    if (resolvedMacId) setSelectedMac(resolvedMacId)
  }, [resolvedMacId, setSelectedMac])

  if (!user) return null

  if (isBranchScoped && branchId) {
    const selectedMac = branchMacs.find(m => m.id === resolvedMacId)
    return (
      <div>
        <PageHeader back
          title="Live"
          description={`${branchMacs.length} Mac unit${branchMacs.length === 1 ? '' : 's'} at this branch`}
        />

        <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:px-6">
          <HierarchyBreadcrumb
            branchId={branchId}
            macId={resolvedMacId ?? undefined}
            trail={[{ label: 'Live' }]}
          />
          {branchMacs.length > 0 && (
            <div className="mt-3 overflow-x-auto">
              <MacSelector
                macs={branchMacs}
                selectedMacId={resolvedMacId}
                onSelect={id => {
                  setSelectedMac(id)
                  setSelectedMacForBranch(branchId, id)
                }}
              />
            </div>
          )}
        </div>

        <div className="p-4 md:p-6">
          {branchMacs.length === 0 ? (
            <EmptyState
              icon={MonitorSmartphone}
              title="No Macs paired at this branch"
              description="Contact your Region Manager or Owner to pair a Mac."
            />
          ) : selectedMac ? (
            <LiveGrid16 mac={selectedMac} />
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader back title="Live" description="Drill down to a Mac to view its cameras" />
      <LiveDrillDown mode={user.role === 'Owner' ? 'owner' : 'region'} />
    </div>
  )
}
