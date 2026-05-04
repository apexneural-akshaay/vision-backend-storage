import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface AlertFilterPreset {
  id: string
  name: string
  description?: string
  createdAt: string
  filters: {
    alertType?: string
    severity?: string
    status?: string
    branchId?: string
    zoneId?: string
    cameraId?: string
    dateFrom?: string
    dateTo?: string
  }
}

interface SavedViewsState {
  views: AlertFilterPreset[]
  addView: (view: Omit<AlertFilterPreset, 'id' | 'createdAt'>) => void
  updateView: (id: string, patch: Partial<Omit<AlertFilterPreset, 'id' | 'createdAt'>>) => void
  deleteView: (id: string) => void
}

const MOCK_VIEWS: AlertFilterPreset[] = [
  {
    id: 'v1',
    name: 'Critical — All Sites',
    description: 'Unresolved critical alerts across all branches',
    createdAt: '2026-04-10',
    filters: { severity: 'critical', status: 'unresolved' },
  },
  {
    id: 'v2',
    name: 'PPE Violations — Plant A',
    description: 'PPE violations in Plant A this week',
    createdAt: '2026-04-15',
    filters: { alertType: 'ppe_violation', branchId: 'branch-1' },
  },
  {
    id: 'v3',
    name: 'Zone Intrusions — Last 7 Days',
    description: 'All zone intrusion events in the past week',
    createdAt: '2026-04-20',
    filters: { alertType: 'zone_intrusion' },
  },
]

let nextId = 10

export const useSavedViewsStore = create<SavedViewsState>()(
  persist(
    (set) => ({
      views: MOCK_VIEWS,

      addView: (view) =>
        set(s => ({
          views: [...s.views, { ...view, id: `v${++nextId}`, createdAt: new Date().toISOString().slice(0, 10) }],
        })),

      updateView: (id, patch) =>
        set(s => ({ views: s.views.map(v => v.id === id ? { ...v, ...patch } : v) })),

      deleteView: (id) =>
        set(s => ({ views: s.views.filter(v => v.id !== id) })),
    }),
    { name: 'vp_saved_views_v1' },
  ),
)
