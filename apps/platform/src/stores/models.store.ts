import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AIModel, ModelDeployment, TestRun } from '@/types'
import { AI_MODELS, MOCK_DEPLOYMENTS, MOCK_TEST_RUNS } from '@/data/mock/user-models.mock'

interface ModelsState {
  models: AIModel[]
  deployments: ModelDeployment[]
  testRuns: TestRun[]
  deployModel: (macId: string, modelId: string, cameraIds?: string[]) => void
  undeployModel: (macId: string, modelId: string) => void
  toggleDeployment: (deploymentId: string, enabled: boolean) => void
  reorderDeployments: (macId: string, deploymentIds: string[]) => void
  saveTestRun: (run: TestRun) => void
  clearTestRuns: () => void
  getDeploymentsForMac: (macId: string) => ModelDeployment[]
  getModelById: (modelId: string) => AIModel | undefined
}

export const useModelsStore = create<ModelsState>()(
  persist(
    (set, get) => ({
      models: AI_MODELS,
      deployments: MOCK_DEPLOYMENTS,
      testRuns: MOCK_TEST_RUNS,

      deployModel: (macId, modelId, cameraIds?) => {
        const model = get().models.find(m => m.id === modelId)
        if (!model) return
        const existing = get().deployments.find(d => d.macId === macId && d.modelId === modelId)
        if (existing) return
        const macDeps = get().deployments.filter(d => d.macId === macId)
        const newDep: ModelDeployment = {
          id: `dep-${Date.now()}`,
          macId, modelId,
          modelName: model.name,
          modelVersion: model.version,
          cameraIds,
          enabled: true,
          priority: macDeps.length + 1,
          deployedAt: new Date(),
          stats: { detectionsToday: 0, violationsToday: 0, errorsToday: 0, avgConfidence: model.accuracy, falsePositiveRate: 0, inferenceMs: parseInt(model.inferenceSpeed) || 15 },
          performance: { last24h: Array(24).fill(0) },
        }
        set(s => ({
          deployments: [...s.deployments, newDep],
          models: s.models.map(m => m.id === modelId ? { ...m, deployedOnMacs: [...m.deployedOnMacs, macId] } : m),
        }))
      },

      undeployModel: (macId, modelId) => {
        set(s => ({
          deployments: s.deployments.filter(d => !(d.macId === macId && d.modelId === modelId)),
          models: s.models.map(m => m.id === modelId ? { ...m, deployedOnMacs: m.deployedOnMacs.filter(id => id !== macId) } : m),
        }))
      },

      toggleDeployment: (deploymentId, enabled) =>
        set(s => ({ deployments: s.deployments.map(d => d.id === deploymentId ? { ...d, enabled } : d) })),

      reorderDeployments: (macId, deploymentIds) =>
        set(s => ({
          deployments: s.deployments.map(d => {
            if (d.macId !== macId) return d
            const idx = deploymentIds.indexOf(d.id)
            return idx >= 0 ? { ...d, priority: idx + 1 } : d
          }),
        })),

      saveTestRun: (run) => set(s => ({ testRuns: [run, ...s.testRuns] })),
      clearTestRuns: () => set({ testRuns: [] }),
      getDeploymentsForMac: (macId) => get().deployments.filter(d => d.macId === macId).sort((a, b) => a.priority - b.priority),
      getModelById: (modelId) => get().models.find(m => m.id === modelId),
    }),
    { name: 'vp_models_v1' },
  ),
)
