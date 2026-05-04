import { useState } from 'react'
import toast from 'react-hot-toast'
import { GitBranch } from 'lucide-react'
import { Dialog, Button } from '@/components/user-shared'
import { PipelineSelector } from './PipelineSelector'
import { usePipelinesStore } from '@/stores/pipelines.store'
import type { Camera } from '@/types'

interface ConfigurePipelinesDialogProps {
  open: boolean
  onClose: () => void
  camera: Camera
}

export const ConfigurePipelinesDialog = ({ open, onClose, camera }: ConfigurePipelinesDialogProps) => {
  const getCameraPipelines = usePipelinesStore(s => s.getCameraPipelines)
  const setCameraPipelines = usePipelinesStore(s => s.setCameraPipelines)

  const [selected, setSelected] = useState<string[]>(() =>
    getCameraPipelines(camera.id).map(p => p.id),
  )

  const handleSave = () => {
    setCameraPipelines(camera.id, selected)
    toast.success(`Pipelines updated for ${camera.name}`)
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} title="Configure Pipelines" size="lg">
      <div className="flex flex-col gap-4">
        {/* Camera info header */}
        <div className="flex items-center gap-2 rounded-lg bg-gray-50 dark:bg-gray-800 px-3 py-2">
          <GitBranch size={14} className="text-brand-500" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{camera.name}</span>
          <span className="ml-auto text-xs text-gray-400">CH {String(camera.channelNumber).padStart(2, '0')}</span>
        </div>

        <p className="text-xs text-gray-500">
          Select the AI pipelines to activate on this camera. Only pipelines included in your plan are shown.
        </p>

        <PipelineSelector selected={selected} onChange={setSelected} />

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>
            Save · {selected.length} pipeline{selected.length !== 1 ? 's' : ''}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
