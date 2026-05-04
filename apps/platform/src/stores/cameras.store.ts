import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { subMinutes } from 'date-fns'
import type { Camera, Zone } from '@/types'
import { MOCK_CAMERAS } from '@/data/mock/user-cameras.mock'
import { MOCK_ZONES } from '@/data/mock/zones.mock'

interface CamerasState {
  cameras: Camera[]
  zones: Zone[]

  addCamera: (c: Omit<Camera, 'id'>) => string
  updateCamera: (id: string, u: Partial<Camera>) => void
  removeCamera: (id: string) => void
  markCameraHeartbeat: (id: string) => void
  refreshOnlineHeartbeats: () => void
  removeCamerasForMac: (macId: string) => void

  addZone: (z: Omit<Zone, 'id'>) => string
  updateZone: (id: string, u: Partial<Zone>) => void
  deleteZone: (id: string) => void

  simulateCameraOffline: (id: string) => void
}

const rehydrateDate = (v: unknown): Date => (v instanceof Date ? v : new Date(v as string))

export const useCamerasStore = create<CamerasState>()(
  persist(
    (set, get) => ({
      cameras: MOCK_CAMERAS,
      zones: MOCK_ZONES,

      addCamera: cam => {
        const id = `cam-${Date.now().toString(36)}`
        set(s => ({
          cameras: [...s.cameras, { ...cam, id, lastSeen: new Date() }],
        }))
        return id
      },

      updateCamera: (id, updates) => {
        set(s => ({
          cameras: s.cameras.map(c => (c.id === id ? { ...c, ...updates } : c)),
        }))
      },

      removeCamera: id => {
        set(s => ({
          cameras: s.cameras.filter(c => c.id !== id),
          zones: s.zones.filter(z => z.cameraId !== id),
        }))
      },

      removeCamerasForMac: macId => {
        set(s => {
          const remaining = s.cameras.filter(c => c.macId !== macId)
          const removedIds = new Set(s.cameras.filter(c => c.macId === macId).map(c => c.id))
          return {
            cameras: remaining,
            zones: s.zones.filter(z => !removedIds.has(z.cameraId)),
          }
        })
      },

      markCameraHeartbeat: id => {
        set(s => ({
          cameras: s.cameras.map(c =>
            c.id === id ? { ...c, lastSeen: new Date(), status: 'online' } : c,
          ),
        }))
      },

      refreshOnlineHeartbeats: () => {
        const now = new Date()
        set(s => ({
          cameras: s.cameras.map(c =>
            c.status === 'online' ? { ...c, lastSeen: now } : c,
          ),
        }))
      },

      addZone: zone => {
        const id = `zone-${Date.now().toString(36)}`
        set(s => {
          const zones = [...s.zones, { ...zone, id }]
          const cameras = s.cameras.map(c =>
            c.id === zone.cameraId ? { ...c, zones: [...c.zones, id] } : c,
          )
          return { zones, cameras }
        })
        return id
      },

      updateZone: (id, updates) => {
        set(s => ({
          zones: s.zones.map(z => (z.id === id ? { ...z, ...updates } : z)),
        }))
      },

      deleteZone: id => {
        const zone = get().zones.find(z => z.id === id)
        set(s => ({
          zones: s.zones.filter(z => z.id !== id),
          cameras: zone
            ? s.cameras.map(c =>
                c.id === zone.cameraId ? { ...c, zones: c.zones.filter(zid => zid !== id) } : c,
              )
            : s.cameras,
        }))
      },

      simulateCameraOffline: id => {
        set(s => ({
          cameras: s.cameras.map(c =>
            c.id === id
              ? { ...c, status: 'offline', lastSeen: subMinutes(new Date(), 5) }
              : c,
          ),
        }))
      },
    }),
    {
      name: 'vp_cameras_v2',
      partialize: s => ({ cameras: s.cameras, zones: s.zones }),
      merge: (persisted: any, current) => {
        if (!persisted) return current
        const cameras: Camera[] = (persisted.cameras ?? []).map((c: any) => ({
          ...c,
          lastSeen: rehydrateDate(c.lastSeen),
        }))
        return { ...current, ...persisted, cameras }
      },
    },
  ),
)
