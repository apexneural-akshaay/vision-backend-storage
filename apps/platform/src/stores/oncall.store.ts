import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'

export interface Shift {
  id: string
  day: Weekday
  startTime: string // 'HH:MM'
  endTime: string   // 'HH:MM'
  assigneeId: string
  assigneeName: string
  assigneeInitials: string
  color: string
}

interface OnCallState {
  shifts: Shift[]
  addShift: (shift: Omit<Shift, 'id'>) => void
  updateShift: (id: string, patch: Partial<Omit<Shift, 'id'>>) => void
  deleteShift: (id: string) => void
}

const MOCK_SHIFTS: Shift[] = [
  { id: 'sh1',  day: 'Mon', startTime: '07:00', endTime: '15:00', assigneeId: 'u1', assigneeName: 'Arjun Mehta',    assigneeInitials: 'AM', color: '#6366f1' },
  { id: 'sh2',  day: 'Mon', startTime: '15:00', endTime: '23:00', assigneeId: 'u2', assigneeName: 'Priya Singh',    assigneeInitials: 'PS', color: '#0ea5e9' },
  { id: 'sh3',  day: 'Tue', startTime: '07:00', endTime: '15:00', assigneeId: 'u3', assigneeName: 'Rohan Desai',    assigneeInitials: 'RD', color: '#10b981' },
  { id: 'sh4',  day: 'Tue', startTime: '15:00', endTime: '23:00', assigneeId: 'u1', assigneeName: 'Arjun Mehta',    assigneeInitials: 'AM', color: '#6366f1' },
  { id: 'sh5',  day: 'Wed', startTime: '07:00', endTime: '19:00', assigneeId: 'u2', assigneeName: 'Priya Singh',    assigneeInitials: 'PS', color: '#0ea5e9' },
  { id: 'sh6',  day: 'Wed', startTime: '19:00', endTime: '07:00', assigneeId: 'u4', assigneeName: 'Kavita Rao',     assigneeInitials: 'KR', color: '#f59e0b' },
  { id: 'sh7',  day: 'Thu', startTime: '07:00', endTime: '15:00', assigneeId: 'u3', assigneeName: 'Rohan Desai',    assigneeInitials: 'RD', color: '#10b981' },
  { id: 'sh8',  day: 'Thu', startTime: '15:00', endTime: '23:00', assigneeId: 'u5', assigneeName: 'Sameer Khan',    assigneeInitials: 'SK', color: '#ef4444' },
  { id: 'sh9',  day: 'Fri', startTime: '07:00', endTime: '15:00', assigneeId: 'u1', assigneeName: 'Arjun Mehta',    assigneeInitials: 'AM', color: '#6366f1' },
  { id: 'sh10', day: 'Fri', startTime: '15:00', endTime: '23:00', assigneeId: 'u2', assigneeName: 'Priya Singh',    assigneeInitials: 'PS', color: '#0ea5e9' },
  { id: 'sh11', day: 'Sat', startTime: '08:00', endTime: '20:00', assigneeId: 'u4', assigneeName: 'Kavita Rao',     assigneeInitials: 'KR', color: '#f59e0b' },
  { id: 'sh12', day: 'Sun', startTime: '08:00', endTime: '20:00', assigneeId: 'u5', assigneeName: 'Sameer Khan',    assigneeInitials: 'SK', color: '#ef4444' },
]

let nextId = 100

export const useOnCallStore = create<OnCallState>()(
  persist(
    (set) => ({
      shifts: MOCK_SHIFTS,

      addShift: (shift) =>
        set(s => ({ shifts: [...s.shifts, { ...shift, id: `sh${++nextId}` }] })),

      updateShift: (id, patch) =>
        set(s => ({ shifts: s.shifts.map(sh => sh.id === id ? { ...sh, ...patch } : sh) })),

      deleteShift: (id) =>
        set(s => ({ shifts: s.shifts.filter(sh => sh.id !== id) })),
    }),
    { name: 'vp_oncall_v1' },
  ),
)
