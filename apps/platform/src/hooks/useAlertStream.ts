import { useEffect, useRef } from 'react'
import { differenceInSeconds } from 'date-fns'
import type { Alert, AlertSeverity, AlertType } from '@/types'
import { useAlertsStore } from '@/stores/alerts.store'
import { useNotificationsStore } from '@/stores/notifications.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useSettingsStore } from '@/stores/settings.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { showAlertToast } from '@/components/notifications/AlertToast'
import { sendWhatsAppTemplate } from '@/lib/whatsapp.service'
import { channelPolicyFor } from '@/lib/alerts.helpers'

const randomBetween = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min

const uid = () => `alert-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

const OFFLINE_THRESHOLD_SEC = 60

/** Is this alert in the current user's scope? */
const inUserScope = (alert: Alert): boolean => {
  const user = useAuthStore.getState().user
  if (!user) return false
  if (user.role === 'Owner') return true
  if (user.role === 'RegionManager') {
    // Org-wide alerts (no regionId) still visible if they have no scope
    return !alert.regionId || alert.regionId === user.regionId
  }
  // StoreManager / Monitor
  return !alert.branchId || alert.branchId === user.branchId
}

export const useAlertStream = () => {
  const timerRef = useRef<number | null>(null)
  const offlineCheckRef = useRef<number | null>(null)
  const heartbeatRef = useRef<number | null>(null)
  const dedupRef = useRef<Map<string, boolean>>(new Map())

  useEffect(() => {
    // Immediately refresh lastSeen for all online cameras to prevent false
    // offline alerts caused by stale timestamps rehydrated from localStorage.
    useCamerasStore.getState().refreshOnlineHeartbeats()
    heartbeatRef.current = window.setInterval(() => {
      useCamerasStore.getState().refreshOnlineHeartbeats()
    }, 20_000)

    const fireAlert = (alert: Alert) => {
      const dedupKey = `${alert.type}:${alert.cameraId ?? alert.macId ?? 'global'}`
      if (dedupRef.current.get(dedupKey) && alert.type !== 'ppe_violation') return
      if (alert.type !== 'ppe_violation') dedupRef.current.set(dedupKey, true)

      // Always persist alert globally (cross-user)
      useAlertsStore.getState().addAlert(alert)
      useNotificationsStore.getState().add(alert)

      // In-app toast / WhatsApp / email / push only fire if the alert is in the
      // current user's scope (so Owners see everything, StoreManagers only
      // see their branch).
      if (!inUserScope(alert)) return

      const policy = channelPolicyFor(alert)
      if (policy.inApp) showAlertToast(alert)

      const channels = useSettingsStore.getState().notificationChannels
      if (
        policy.whatsapp &&
        channels.whatsapp.enabled &&
        channels.whatsapp.enabledSeverities.includes(alert.severity)
      ) {
        const notifId = `notif-${alert.id}`
        sendWhatsAppTemplate(alert, channels.whatsapp).then(
          res => {
            if (res.success) useNotificationsStore.getState().markWhatsAppSent(notifId)
            else useNotificationsStore.getState().markWhatsAppFailed(notifId)
          },
          () => useNotificationsStore.getState().markWhatsAppFailed(notifId),
        )
      }

      if (
        policy.email &&
        channels.email.enabled &&
        channels.email.enabledSeverities.includes(alert.severity)
      ) {
        console.log('[Vision Platform Email] Sent:', alert.title, '→', channels.email.emailAddresses)
        setTimeout(() => {
          useNotificationsStore.getState().markEmailSent(`notif-${alert.id}`)
        }, 400)
      }

      if (
        policy.push &&
        channels.push.enabled &&
        channels.push.permissionGranted &&
        document.hidden &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted' &&
        channels.push.enabledSeverities.includes(alert.severity)
      ) {
        try {
          new Notification(alert.title, { body: alert.message, tag: alert.type })
          useNotificationsStore.getState().markPushSent(`notif-${alert.id}`)
        } catch (e) {
          console.warn('[Vision Platform] Push notification failed:', e)
        }
      }
    }

    // === Camera offline check every 30s ===
    const checkOffline = () => {
      const now = new Date()
      const cameras = useCamerasStore.getState().cameras
      cameras.forEach(camera => {
        const key = `camera_offline:${camera.id}`
        const lastSeen =
          camera.lastSeen instanceof Date ? camera.lastSeen : new Date(camera.lastSeen)
        const offline =
          camera.status === 'offline' ||
          differenceInSeconds(now, lastSeen) > OFFLINE_THRESHOLD_SEC

        if (offline && !dedupRef.current.get(key)) {
          fireAlert({
            id: uid(),
            type: 'camera_offline',
            severity: 'critical',
            title: 'Camera offline',
            message: `${camera.name} stopped reporting`,
            orgId: camera.orgId,
            regionId: camera.regionId,
            branchId: camera.branchId,
            macId: camera.macId,
            cameraId: camera.id,
            cameraName: camera.name,
            timestamp: new Date(),
            status: 'active',
          })
          dedupRef.current.set(key, true)
        }

        if (!offline && dedupRef.current.get(key)) {
          dedupRef.current.delete(key)
        }
      })

      // Mac high CPU check (non-dedup — fires once per overload)
      const macs = useHierarchyStore.getState().macs
      macs.forEach(mac => {
        const key = `mac_high_cpu:${mac.id}`
        if (mac.status === 'online' && mac.cpuUsage >= 90 && !dedupRef.current.get(key)) {
          fireAlert({
            id: uid(),
            type: 'mac_high_cpu',
            severity: 'critical',
            title: 'Mac CPU overloaded',
            message: `${mac.displayName} at ${mac.cpuUsage}% CPU`,
            orgId: mac.orgId,
            regionId: mac.regionId,
            branchId: mac.branchId,
            macId: mac.id,
            timestamp: new Date(),
            status: 'active',
          })
          dedupRef.current.set(key, true)
        }
        if (mac.cpuUsage < 80 && dedupRef.current.get(key)) {
          dedupRef.current.delete(key)
        }
      })
    }

    offlineCheckRef.current = window.setInterval(checkOffline, 30_000)

    // === Random alert generator ===
    const genRandom = (): Alert | null => {
      const cameras = useCamerasStore
        .getState()
        .cameras.filter(c => c.status === 'online')
      if (cameras.length === 0) return null
      const cam = cameras[Math.floor(Math.random() * cameras.length)]
      const roll = Math.random()
      let type: AlertType
      let severity: AlertSeverity
      let title = ''
      let message = ''

      const PPE_MESSAGES = [
        'Hard hat not worn',
        'PPE kit not worn',
        'Safety vest missing',
        'No face mask worn',
        'Safety gloves not worn',
        'High-visibility jacket missing',
        'Safety boots not detected',
        'Ear protection not worn',
      ]
      const ZONE_MESSAGES = [
        'Person in restricted zone',
        'Unauthorized access detected',
        'Perimeter breached',
        'Person loitering in no-entry area',
        'Staff-only area accessed',
      ]

      if (roll < 0.5) {
        type = 'ppe_violation'
        severity = Math.random() < 0.25 ? 'critical' : 'warning'
        title = severity === 'critical' ? 'PPE violation detected' : 'PPE violation'
        message = PPE_MESSAGES[Math.floor(Math.random() * PPE_MESSAGES.length)]
      } else if (roll < 0.75) {
        type = 'zone_intrusion'
        severity = 'warning'
        title = 'Unauthorized zone entry'
        message = ZONE_MESSAGES[Math.floor(Math.random() * ZONE_MESSAGES.length)]
      } else if (roll < 0.88) {
        type = 'camera_stream_degraded'
        severity = 'warning'
        title = 'Camera stream degraded'
        message = `${cam.name} FPS is dropping`
      } else {
        type = 'license_expiring'
        severity = 'info'
        title = 'License expiring soon'
        message = 'Your license expires in 14 days'
      }
      return {
        id: uid(),
        type,
        severity,
        title,
        message,
        orgId: cam.orgId,
        regionId: type === 'license_expiring' ? undefined : cam.regionId,
        branchId: type === 'license_expiring' ? undefined : cam.branchId,
        macId: type === 'license_expiring' ? undefined : cam.macId,
        cameraId: type === 'license_expiring' ? undefined : cam.id,
        cameraName: type === 'license_expiring' ? undefined : cam.name,
        zoneId: type === 'ppe_violation' || type === 'zone_intrusion' ? cam.zones[0] : undefined,
        timestamp: new Date(),
        status: 'active',
      }
    }

    const scheduleNext = () => {
      const critical = Math.random() < 0.22
      const delay = critical ? randomBetween(120_000, 240_000) : randomBetween(20_000, 60_000)
      timerRef.current = window.setTimeout(() => {
        const a = genRandom()
        if (a) fireAlert(a)
        scheduleNext()
      }, delay)
    }

    timerRef.current = window.setTimeout(scheduleNext, 10_000)

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
      if (offlineCheckRef.current) window.clearInterval(offlineCheckRef.current)
      if (heartbeatRef.current) window.clearInterval(heartbeatRef.current)
    }
  }, [])
}
