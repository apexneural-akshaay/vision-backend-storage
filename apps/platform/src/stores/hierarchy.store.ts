import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Region, Branch, MacDevice } from '@/types'
import { MOCK_REGIONS } from '@/data/mock/regions.mock'
import { MOCK_BRANCHES } from '@/data/mock/user-branches.mock'
import { MOCK_MACS } from '@/data/mock/macs.mock'

interface HierarchyState {
  regions: Region[]
  branches: Branch[]
  macs: MacDevice[]

  // UI selection (persisted per-user-session, rehydrated on reload)
  selectedRegionId: string | null
  selectedBranchId: string | null
  selectedMacId: string | null

  setSelectedRegion: (id: string | null) => void
  setSelectedBranch: (id: string | null) => void
  setSelectedMac: (id: string | null) => void
  resetSelection: () => void

  // Region
  addRegion: (r: Omit<Region, 'id'>) => string
  updateRegion: (id: string, updates: Partial<Region>) => void

  // Branch
  addBranch: (b: Omit<Branch, 'id'>) => string
  updateBranch: (id: string, updates: Partial<Branch>) => void
  removeBranch: (id: string) => void

  // Mac
  pairMac: (mac: Omit<MacDevice, 'id'>) => string
  unpairMac: (id: string) => void
  updateMac: (id: string, updates: Partial<MacDevice>) => void
}

const rehydrateDate = (v: unknown): Date =>
  v instanceof Date ? v : new Date(v as string)

export const useHierarchyStore = create<HierarchyState>()(
  persist(
    (set) => ({
      regions: MOCK_REGIONS,
      branches: MOCK_BRANCHES,
      macs: MOCK_MACS,

      selectedRegionId: null,
      selectedBranchId: null,
      selectedMacId: null,

      setSelectedRegion: id =>
        set({ selectedRegionId: id, selectedBranchId: null, selectedMacId: null }),
      setSelectedBranch: id => set({ selectedBranchId: id, selectedMacId: null }),
      setSelectedMac: id => set({ selectedMacId: id }),
      resetSelection: () =>
        set({ selectedRegionId: null, selectedBranchId: null, selectedMacId: null }),

      addRegion: region => {
        const id = `reg-${Date.now().toString(36)}`
        set(s => ({ regions: [...s.regions, { ...region, id }] }))
        return id
      },
      updateRegion: (id, updates) => {
        set(s => ({
          regions: s.regions.map(r => (r.id === id ? { ...r, ...updates } : r)),
        }))
      },

      addBranch: branch => {
        const id = `br-${Date.now().toString(36)}`
        set(s => ({ branches: [...s.branches, { ...branch, id }] }))
        return id
      },
      updateBranch: (id, updates) => {
        set(s => ({
          branches: s.branches.map(b => (b.id === id ? { ...b, ...updates } : b)),
        }))
      },
      removeBranch: id => {
        set(s => ({ branches: s.branches.filter(b => b.id !== id) }))
      },

      pairMac: mac => {
        const id = `mac-${Date.now().toString(36)}`
        set(s => ({ macs: [...s.macs, { ...mac, id }] }))
        return id
      },
      unpairMac: id => {
        set(s => ({ macs: s.macs.filter(m => m.id !== id) }))
      },
      updateMac: (id, updates) => {
        set(s => ({
          macs: s.macs.map(m => (m.id === id ? { ...m, ...updates } : m)),
        }))
      },
    }),
    {
      name: 'vp_hierarchy_v1',
      partialize: s => ({
        regions: s.regions,
        branches: s.branches,
        macs: s.macs,
        selectedRegionId: s.selectedRegionId,
        selectedBranchId: s.selectedBranchId,
        selectedMacId: s.selectedMacId,
      }),
      merge: (persisted: any, current) => {
        if (!persisted) return current
        const macs: MacDevice[] = (persisted.macs ?? []).map((m: any) => ({
          ...m,
          lastHeartbeat: rehydrateDate(m.lastHeartbeat),
          pairedAt: rehydrateDate(m.pairedAt),
        }))
        return { ...current, ...persisted, macs }
      },
    },
  ),
)
