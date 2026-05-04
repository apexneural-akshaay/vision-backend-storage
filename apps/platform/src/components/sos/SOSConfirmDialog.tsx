import toast from 'react-hot-toast'
import { useAlertsStore } from '@/stores/alerts.store'
import { useAuthStore } from '@/stores/user-auth.store'
import type { Alert } from '@/types'

interface Props {
  open: boolean
  onClose: () => void
}

export const SOSConfirmDialog = ({ open, onClose }: Props) => {
  const addAlert = useAlertsStore(s => s.addAlert)
  const user     = useAuthStore(s => s.user)

  if (!open) return null

  const handleConfirm = () => {
    const alert: Alert = {
      id: `sos-${Date.now()}`,
      type: 'ppe_violation',
      severity: 'critical',
      title: '🆘 Emergency SOS',
      message: `Emergency alert triggered by ${user?.name ?? 'unknown user'}`,
      orgId: user?.orgId ?? 'org-001',
      regionId: user?.regionId,
      branchId: user?.branchId,
      timestamp: new Date(),
      status: 'active',
    }
    addAlert(alert)
    toast.error('Emergency alert sent to all channels', { duration: 5000 })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
          🆘 Send Emergency Alert?
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          This will immediately notify all managers via all channels.
        </p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 cursor-pointer rounded-lg border border-gray-300 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 cursor-pointer rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
          >
            Send Emergency Alert
          </button>
        </div>
      </div>
    </div>
  )
}
