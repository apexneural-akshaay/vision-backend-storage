import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Session {
  id: string
  device: string
  browser: string
  os: string
  ip: string
  location: string
  lastSeen: string
  isCurrent: boolean
}

export interface LoginEvent {
  id: string
  timestamp: string
  ip: string
  location: string
  device: string
  browser: string
  status: 'success' | 'failed'
  reason?: string
}

export interface TwoFactorState {
  enabled: boolean
  method: 'totp' | null
  backupCodesRemaining: number
}

interface SecurityState {
  twoFactor: TwoFactorState
  sessions: Session[]
  loginHistory: LoginEvent[]

  enableTwoFactor: () => void
  disableTwoFactor: () => void
  terminateSession: (id: string) => void
  terminateAllOther: () => void
}

const MOCK_SESSIONS: Session[] = [
  { id: 's1', device: 'MacBook Pro',    browser: 'Chrome 124', os: 'macOS 14',   ip: '103.21.58.12',  location: 'Mumbai, IN',    lastSeen: 'Now',            isCurrent: true  },
  { id: 's2', device: 'iPhone 15 Pro',  browser: 'Safari 17',  os: 'iOS 17',     ip: '103.21.58.14',  location: 'Mumbai, IN',    lastSeen: '2 hours ago',    isCurrent: false },
  { id: 's3', device: 'Windows PC',     browser: 'Edge 124',   os: 'Windows 11', ip: '49.207.192.3',  location: 'Hyderabad, IN', lastSeen: 'Yesterday',      isCurrent: false },
  { id: 's4', device: 'iPad Air',       browser: 'Safari 17',  os: 'iPadOS 17',  ip: '103.21.60.22',  location: 'Pune, IN',      lastSeen: '3 days ago',     isCurrent: false },
]

const MOCK_HISTORY: LoginEvent[] = [
  { id: 'l1', timestamp: '2026-04-26 12:18',  ip: '103.21.58.12',  location: 'Mumbai, IN',    device: 'MacBook Pro',   browser: 'Chrome 124', status: 'success' },
  { id: 'l2', timestamp: '2026-04-25 09:44',  ip: '103.21.58.14',  location: 'Mumbai, IN',    device: 'iPhone 15 Pro', browser: 'Safari 17',  status: 'success' },
  { id: 'l3', timestamp: '2026-04-24 18:02',  ip: '185.220.101.5', location: 'Frankfurt, DE', device: 'Unknown',       browser: 'Chrome 123', status: 'failed', reason: 'Wrong password' },
  { id: 'l4', timestamp: '2026-04-23 11:30',  ip: '49.207.192.3',  location: 'Hyderabad, IN', device: 'Windows PC',    browser: 'Edge 124',   status: 'success' },
  { id: 'l5', timestamp: '2026-04-22 08:15',  ip: '103.21.58.12',  location: 'Mumbai, IN',    device: 'MacBook Pro',   browser: 'Chrome 124', status: 'success' },
  { id: 'l6', timestamp: '2026-04-21 17:55',  ip: '185.220.101.9', location: 'Amsterdam, NL', device: 'Unknown',       browser: 'Firefox 125', status: 'failed', reason: 'Suspicious location' },
  { id: 'l7', timestamp: '2026-04-20 10:20',  ip: '103.21.60.22',  location: 'Pune, IN',      device: 'iPad Air',      browser: 'Safari 17',  status: 'success' },
]

export const useSecurityStore = create<SecurityState>()(
  persist(
    (set) => ({
      twoFactor: { enabled: false, method: null, backupCodesRemaining: 0 },
      sessions: MOCK_SESSIONS,
      loginHistory: MOCK_HISTORY,

      enableTwoFactor: () =>
        set({ twoFactor: { enabled: true, method: 'totp', backupCodesRemaining: 8 } }),

      disableTwoFactor: () =>
        set({ twoFactor: { enabled: false, method: null, backupCodesRemaining: 0 } }),

      terminateSession: (id) =>
        set(s => ({ sessions: s.sessions.filter(sess => sess.id !== id) })),

      terminateAllOther: () =>
        set(s => ({ sessions: s.sessions.filter(sess => sess.isCurrent) })),
    }),
    { name: 'vp_security_v1' },
  ),
)
