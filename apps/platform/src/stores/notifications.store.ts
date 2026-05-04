import { create } from 'zustand'
import type { Alert, NotificationItem } from '@/types'
import { MOCK_NOTIFICATIONS } from '@/data/mock/notifications.mock'

const MAX_ITEMS = 50

interface NotificationsState {
  items: NotificationItem[]
  add: (alert: Alert) => void
  markRead: (id: string) => void
  markAllRead: () => void
  markWhatsAppSent: (notifId: string) => void
  markWhatsAppFailed: (notifId: string) => void
  markEmailSent: (notifId: string) => void
  markPushSent: (notifId: string) => void
  removeById: (id: string) => void
}

export const useNotificationsStore = create<NotificationsState>((set) => ({
  items: MOCK_NOTIFICATIONS,

  add: alert => {
    const notif: NotificationItem = {
      id: `notif-${alert.id}`,
      alert,
      read: false,
      createdAt: alert.timestamp,
      channels: { inApp: true },
    }
    set(s => {
      const next = [notif, ...s.items]
      return { items: next.length > MAX_ITEMS ? next.slice(0, MAX_ITEMS) : next }
    })
  },

  markRead: id =>
    set(s => ({ items: s.items.map(n => (n.id === id ? { ...n, read: true } : n)) })),

  markAllRead: () => set(s => ({ items: s.items.map(n => ({ ...n, read: true })) })),

  markWhatsAppSent: notifId =>
    set(s => ({
      items: s.items.map(n =>
        n.id === notifId
          ? {
              ...n,
              channels: {
                ...n.channels,
                whatsapp: { sent: true, sentAt: new Date(), failed: false },
              },
            }
          : n,
      ),
    })),

  markWhatsAppFailed: notifId =>
    set(s => ({
      items: s.items.map(n =>
        n.id === notifId
          ? {
              ...n,
              channels: { ...n.channels, whatsapp: { sent: false, failed: true } },
            }
          : n,
      ),
    })),

  markEmailSent: notifId =>
    set(s => ({
      items: s.items.map(n =>
        n.id === notifId
          ? { ...n, channels: { ...n.channels, email: { sent: true, sentAt: new Date() } } }
          : n,
      ),
    })),

  markPushSent: notifId =>
    set(s => ({
      items: s.items.map(n =>
        n.id === notifId ? { ...n, channels: { ...n.channels, push: { sent: true } } } : n,
      ),
    })),

  removeById: id => set(s => ({ items: s.items.filter(n => n.id !== id) })),
}))

export const selectUnreadCount = (s: NotificationsState) =>
  s.items.filter(n => !n.read).length
