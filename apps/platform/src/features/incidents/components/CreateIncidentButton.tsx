import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import { Button, Dialog, type ButtonProps } from '@/components/user-shared'
import { IncidentForm } from './IncidentForm'
import type { Alert, VisionEvent } from '@/types'

interface CreateIncidentButtonProps {
  source:
    | { kind: 'alert'; alert: Alert }
    | { kind: 'event'; event: VisionEvent }
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
  fullWidth?: boolean
  label?: string
}

export const CreateIncidentButton = ({
  source,
  variant = 'secondary',
  size = 'sm',
  fullWidth,
  label = 'Create incident',
}: CreateIncidentButtonProps) => {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant={variant}
        size={size}
        fullWidth={fullWidth}
        leftIcon={<AlertCircle size={14} />}
        onClick={e => {
          e.preventDefault()
          e.stopPropagation()
          setOpen(true)
        }}
      >
        {label}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Create incident" size="lg">
        <IncidentForm
          source={source}
          onCreated={id => {
            setOpen(false)
            navigate(`/app/incidents/${id}`)
          }}
          onCancel={() => setOpen(false)}
        />
      </Dialog>
    </>
  )
}
