import { useMemo } from 'react'
import { Select } from '@/components/user-shared'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { useRoleScope } from '@/hooks/useRoleScope'

interface MacChannelPickerProps {
  macId: string
  channel: number
  onMacChange: (macId: string) => void
  onChannelChange: (channel: number) => void
  excludeCameraId?: string
}

export const MacChannelPicker = ({
  macId,
  channel,
  onMacChange,
  onChannelChange,
  excludeCameraId,
}: MacChannelPickerProps) => {
  const { macs } = useRoleScope()
  const branches = useHierarchyStore(s => s.branches)
  const cameras = useCamerasStore(s => s.cameras)

  const usedChannels = useMemo(() => {
    return new Set(
      cameras
        .filter(c => c.macId === macId && c.id !== excludeCameraId)
        .map(c => c.channelNumber),
    )
  }, [cameras, macId, excludeCameraId])

  const available = Array.from({ length: 16 }, (_, i) => i + 1).filter(
    ch => !usedChannels.has(ch) || ch === channel,
  )

  const macOptions = macs.map(m => ({
    value: m.id,
    label: `${m.displayName} — ${branches.find(b => b.id === m.branchId)?.name ?? ''}`,
  }))

  return (
    <div className="grid grid-cols-2 gap-3">
      <Select
        label="Mac unit"
        value={macId}
        onChange={e => onMacChange(e.target.value)}
        options={macOptions}
      />
      <Select
        label="Channel"
        value={String(channel)}
        onChange={e => onChannelChange(parseInt(e.target.value, 10))}
        options={available.map(n => ({
          value: String(n),
          label: `CH ${String(n).padStart(2, '0')}`,
        }))}
      />
    </div>
  )
}
