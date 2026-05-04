import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { VisionEvent, EventFeedback } from '@/types'
import { MOCK_EVENTS } from '@/data/mock/events.mock'

interface EventsState {
  events: VisionEvent[]
  addEvent: (e: VisionEvent) => void
  setFeedback: (id: string, feedback: EventFeedback, note?: string) => void
}

export const useEventsStore = create<EventsState>()(
  persist(
    (set) => ({
      events: MOCK_EVENTS,

      addEvent: event => set(s => ({ events: [event, ...s.events].slice(0, 500) })),

      setFeedback: (id, feedback, note) =>
        set(s => ({
          events: s.events.map(e =>
            e.id === id ? { ...e, feedback, feedbackNote: note } : e,
          ),
        })),
    }),
    {
      name: 'vp_events_v2',
      partialize: s => ({
        events: s.events.slice(0, 100),
      }),
      merge: (persisted: any, current) => {
        if (!persisted?.events) return current
        const byId = new Map<string, VisionEvent>()
        persisted.events.forEach((e: any) =>
          byId.set(e.id, { ...e, timestamp: new Date(e.timestamp) }),
        )
        // Keep current mock events but apply feedback edits from persisted
        const merged = current.events.map(e => {
          const stored = byId.get(e.id)
          return stored
            ? { ...e, feedback: stored.feedback, feedbackNote: stored.feedbackNote }
            : e
        })
        return { ...current, events: merged }
      },
    },
  ),
)
