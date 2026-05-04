import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Incident,
  IncidentAction,
  IncidentActionType,
  IncidentStatus,
  IncidentSeverity,
} from '@/types'
import { MOCK_INCIDENTS } from '@/data/mock/incidents.mock'

export interface NewIncidentInput {
  title: string
  description: string
  severity: IncidentSeverity
  orgId: string
  regionId: string
  branchId: string
  macId?: string
  cameraId?: string
  cameraName?: string
  zoneName?: string
  workerIdentifier?: string
  followUpRequired: boolean
  followUpDueAt?: Date
  sourceAlertId?: string
  sourceEventId?: string
  initialAction?: {
    actionType: IncidentActionType
    note?: string
  }
  createdBy: string
  createdByName: string
}

interface IncidentsState {
  incidents: Incident[]
  create: (input: NewIncidentInput) => string
  updateStatus: (id: string, status: IncidentStatus, userId?: string) => void
  addAction: (
    id: string,
    action: Omit<IncidentAction, 'id' | 'takenAt'>,
  ) => void
  close: (id: string, userId: string) => void
  reopen: (id: string) => void
}

const rehydrateDate = (v: unknown): Date => (v instanceof Date ? v : new Date(v as string))

const rehydrateIncident = (raw: any): Incident => ({
  ...raw,
  createdAt: rehydrateDate(raw.createdAt),
  closedAt: raw.closedAt ? rehydrateDate(raw.closedAt) : undefined,
  followUpDueAt: raw.followUpDueAt ? rehydrateDate(raw.followUpDueAt) : undefined,
  actions: (raw.actions ?? []).map((a: any) => ({
    ...a,
    takenAt: rehydrateDate(a.takenAt),
  })),
})

export const useIncidentsStore = create<IncidentsState>()(
  persist(
    (set) => ({
      incidents: MOCK_INCIDENTS,

      create: input => {
        const id = `inc-${Date.now().toString(36)}`
        const actions: IncidentAction[] = input.initialAction
          ? [
              {
                id: `act-${Date.now().toString(36)}`,
                actionType: input.initialAction.actionType,
                note: input.initialAction.note,
                takenBy: input.createdBy,
                takenByName: input.createdByName,
                takenAt: new Date(),
              },
            ]
          : []

        const incident: Incident = {
          id,
          title: input.title,
          description: input.description,
          severity: input.severity,
          status: actions.length > 0 ? 'in_progress' : 'open',
          sourceAlertId: input.sourceAlertId,
          sourceEventId: input.sourceEventId,
          orgId: input.orgId,
          regionId: input.regionId,
          branchId: input.branchId,
          macId: input.macId,
          cameraId: input.cameraId,
          cameraName: input.cameraName,
          zoneName: input.zoneName,
          workerIdentifier: input.workerIdentifier,
          followUpRequired: input.followUpRequired,
          followUpDueAt: input.followUpDueAt,
          attachments: [],
          actions,
          createdBy: input.createdBy,
          createdByName: input.createdByName,
          createdAt: new Date(),
        }

        set(s => ({ incidents: [incident, ...s.incidents] }))
        return id
      },

      updateStatus: (id, status, userId) => {
        set(s => ({
          incidents: s.incidents.map(i =>
            i.id === id
              ? {
                  ...i,
                  status,
                  closedAt: status === 'closed' ? new Date() : undefined,
                  closedBy: status === 'closed' ? userId : undefined,
                }
              : i,
          ),
        }))
      },

      addAction: (id, action) => {
        set(s => ({
          incidents: s.incidents.map(i =>
            i.id === id
              ? {
                  ...i,
                  status: i.status === 'open' ? 'in_progress' : i.status,
                  actions: [
                    ...i.actions,
                    {
                      ...action,
                      id: `act-${Date.now().toString(36)}`,
                      takenAt: new Date(),
                    },
                  ],
                }
              : i,
          ),
        }))
      },

      close: (id, userId) => {
        set(s => ({
          incidents: s.incidents.map(i =>
            i.id === id
              ? { ...i, status: 'closed', closedAt: new Date(), closedBy: userId }
              : i,
          ),
        }))
      },

      reopen: id => {
        set(s => ({
          incidents: s.incidents.map(i =>
            i.id === id ? { ...i, status: 'open', closedAt: undefined, closedBy: undefined } : i,
          ),
        }))
      },
    }),
    {
      name: 'vp_incidents_v1',
      partialize: s => ({ incidents: s.incidents }),
      merge: (persisted: any, current) => {
        if (!persisted?.incidents) return current
        return { ...current, incidents: persisted.incidents.map(rehydrateIncident) }
      },
    },
  ),
)

export const INCIDENT_ACTION_LABELS: Record<IncidentActionType, string> = {
  verbal_warning: 'Verbal warning given',
  ppe_provided: 'Worker sent to get PPE',
  area_cordoned: 'Area cordoned off',
  worker_removed: 'Worker removed from site',
  complied_immediately: 'Worker complied immediately',
  refused_escalated: 'Worker refused — escalated',
  could_not_identify: 'Could not identify worker',
  formal_warning: 'Formal warning issued',
  other: 'Other',
}

export const INCIDENT_SEVERITY_LABELS: Record<IncidentSeverity, string> = {
  minor: 'Minor',
  moderate: 'Moderate',
  serious: 'Serious',
  critical: 'Critical',
}
