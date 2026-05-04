import { useMemo } from 'react'
import { useAuthStore } from '@/stores/user-auth.store'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import type { Alert, Camera, VisionEvent, MacDevice, Branch, Region, TeamMember } from '@/types'

interface ScopeFilter {
  regionId?: string
  branchId?: string
}

const matchesScope = (
  item: { regionId?: string; branchId?: string },
  scope: ScopeFilter,
): boolean => {
  if (scope.branchId) return item.branchId === scope.branchId
  if (scope.regionId) return item.regionId === scope.regionId
  return true
}

export const useRoleScope = () => {
  const user = useAuthStore(s => s.user)
  const regions = useHierarchyStore(s => s.regions)
  const branches = useHierarchyStore(s => s.branches)
  const macs = useHierarchyStore(s => s.macs)

  return useMemo(() => {
    if (!user) {
      return {
        role: null,
        scope: { regionId: undefined, branchId: undefined } as ScopeFilter,
        regions: [] as Region[],
        branches: [] as Branch[],
        macs: [] as MacDevice[],
        filterAlerts: (alerts: Alert[]) => alerts,
        filterCameras: (cameras: Camera[]) => cameras,
        filterEvents: (events: VisionEvent[]) => events,
        filterMembers: (members: TeamMember[]) => members,
      }
    }

    const scope: ScopeFilter = {
      regionId: user.regionId,
      branchId: user.branchId,
    }

    let visibleRegions: Region[]
    let visibleBranches: Branch[]
    let visibleMacs: MacDevice[]

    if (user.role === 'Owner') {
      visibleRegions = regions
      visibleBranches = branches
      visibleMacs = macs
    } else if (user.role === 'RegionManager') {
      visibleRegions = regions.filter(r => r.id === user.regionId)
      visibleBranches = branches.filter(b => b.regionId === user.regionId)
      visibleMacs = macs.filter(m => m.regionId === user.regionId)
    } else {
      // StoreManager / Monitor
      const branch = branches.find(b => b.id === user.branchId)
      visibleRegions = regions.filter(r => r.id === branch?.regionId)
      visibleBranches = branches.filter(b => b.id === user.branchId)
      visibleMacs = macs.filter(m => m.branchId === user.branchId)
    }

    const filterAlerts = (alerts: Alert[]): Alert[] =>
      alerts.filter(a => matchesScope(a, scope))
    const filterCameras = (cameras: Camera[]): Camera[] =>
      cameras.filter(c => matchesScope(c, scope))
    const filterEvents = (events: VisionEvent[]): VisionEvent[] =>
      events.filter(e => matchesScope(e, scope))

    const filterMembers = (members: TeamMember[]): TeamMember[] => {
      if (user.role === 'Owner') return members
      if (user.role === 'RegionManager') {
        return members.filter(m =>
          m.role !== 'Owner' &&
          (m.regionId === user.regionId || m.id === user.id),
        )
      }
      if (user.role === 'StoreManager') {
        return members.filter(m =>
          (m.role === 'Monitor' || m.id === user.id) && m.branchId === user.branchId,
        )
      }
      return members.filter(m => m.id === user.id)
    }

    return {
      role: user.role,
      scope,
      regions: visibleRegions,
      branches: visibleBranches,
      macs: visibleMacs,
      filterAlerts,
      filterCameras,
      filterEvents,
      filterMembers,
    }
  }, [user, regions, branches, macs])
}
