import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { Dialog, Tabs, type TabItem } from '@/components/user-shared'
import { RTSPForm } from './RTSPForm'
import { NVRForm } from './NVRForm'
import { NetworkScanForm } from './NetworkScanForm'
import type { Camera } from '@/types'

type TabKey = 'rtsp' | 'nvr' | 'scan'

interface AddCameraDialogProps {
  open: boolean
  onClose: () => void
  initialTab?: TabKey
  defaultMacId?: string
  defaultChannel?: number
  onAdded?: (cams: Camera[]) => void
}

const TABS: TabItem<TabKey>[] = [
  { value: 'rtsp', label: 'RTSP' },
  { value: 'nvr', label: 'NVR / DVR' },
  { value: 'scan', label: 'Network Scan' },
]

export const AddCameraDialog = ({
  open,
  onClose,
  initialTab = 'rtsp',
  defaultMacId,
  defaultChannel,
  onAdded,
}: AddCameraDialogProps) => {
  const [tab, setTab] = useState<TabKey>(initialTab)

  useEffect(() => {
    if (open) setTab(initialTab)
  }, [open, initialTab])

  const handleAdded = (cams: Camera[]) => {
    toast.success(
      cams.length === 1 ? `Added "${cams[0].name}"` : `Added ${cams.length} cameras`,
    )
    onAdded?.(cams)
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} title="Add camera" size="lg">
      <div className="flex flex-col gap-4">
        <Tabs items={TABS} value={tab} onChange={setTab} fullWidth />

        {tab === 'rtsp' && (
          <RTSPForm
            defaultMacId={defaultMacId}
            defaultChannel={defaultChannel}
            onAdded={cam => handleAdded([cam])}
          />
        )}
        {tab === 'nvr' && <NVRForm defaultMacId={defaultMacId} onAdded={handleAdded} />}
        {tab === 'scan' && <NetworkScanForm defaultMacId={defaultMacId} onAdded={handleAdded} />}
      </div>
    </Dialog>
  )
}
