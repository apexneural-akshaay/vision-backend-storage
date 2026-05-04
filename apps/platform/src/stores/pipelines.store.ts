import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MOCK_PIPELINES, MOCK_PLANS, MOCK_ORG_PLAN_ID } from '@/data/mock/user-pipelines.mock'
import type { Pipeline, Plan } from '@/types'

interface PipelinesState {
  orgPlanId: string
  // cameraId → enabled pipeline IDs on that camera
  cameraPipelines: Record<string, string[]>

  // Derived helpers (read-only computed values)
  getOrgPlan: () => Plan | undefined
  getAvailablePipelines: () => Pipeline[]
  getCameraPipelines: (cameraId: string) => Pipeline[]

  // Mutations
  setOrgPlan: (planId: string) => void
  setCameraPipelines: (cameraId: string, pipelineIds: string[]) => void
}

export const usePipelinesStore = create<PipelinesState>()(
  persist(
    (set, get) => ({
      orgPlanId: MOCK_ORG_PLAN_ID,
      cameraPipelines: {},

      getOrgPlan: () => MOCK_PLANS.find(p => p.id === get().orgPlanId),

      getAvailablePipelines: () => {
        const plan = MOCK_PLANS.find(p => p.id === get().orgPlanId)
        if (!plan) return []
        return MOCK_PIPELINES.filter(p => plan.pipelineIds.includes(p.id))
      },

      getCameraPipelines: (cameraId) => {
        const ids = get().cameraPipelines[cameraId] ?? []
        return MOCK_PIPELINES.filter(p => ids.includes(p.id))
      },

      setOrgPlan: (planId) => set({ orgPlanId: planId }),

      setCameraPipelines: (cameraId, pipelineIds) =>
        set(s => ({
          cameraPipelines: { ...s.cameraPipelines, [cameraId]: pipelineIds },
        })),
    }),
    { name: 'vp_pipelines_v1' },
  ),
)
