import { create } from 'zustand'
import type { Alert } from '@/types'
import { MOCK_ALERTS } from '@/data/mock/notifications.mock'

interface AlertsState {
  alerts: Alert[]
  addAlert: (a: Alert) => void
  acknowledge: (id: string, byUserId?: string) => void
  resolve: (id: string) => void
  bulkAcknowledge: (ids: string[], byUserId?: string) => void
  bulkResolve: (ids: string[]) => void
}

export const useAlertsStore = create<AlertsState>((set) => ({
  alerts: MOCK_ALERTS,

  addAlert: alert => set(s => ({ alerts: [alert, ...s.alerts] })),

  acknowledge: (id, byUserId) => {
    set(s => ({
      alerts: s.alerts.map(a =>
        a.id === id && a.status === 'active'
          ? { ...a, status: 'acknowledged', acknowledgedAt: new Date(), acknowledgedBy: byUserId }
          : a,
      ),
    }))
  },

  resolve: id => {
    set(s => ({
      alerts: s.alerts.map(a =>
        a.id === id && a.status !== 'resolved'
          ? { ...a, status: 'resolved', resolvedAt: new Date() }
          : a,
      ),
    }))
  },

  bulkAcknowledge: (ids, byUserId) => {
    const idSet = new Set(ids)
    set(s => ({
      alerts: s.alerts.map(a =>
        idSet.has(a.id) && a.status === 'active'
          ? { ...a, status: 'acknowledged', acknowledgedAt: new Date(), acknowledgedBy: byUserId }
          : a,
      ),
    }))
  },

  bulkResolve: ids => {
    const idSet = new Set(ids)
    set(s => ({
      alerts: s.alerts.map(a =>
        idSet.has(a.id) && a.status !== 'resolved'
          ? { ...a, status: 'resolved', resolvedAt: new Date() }
          : a,
      ),
    }))
  },
}))
