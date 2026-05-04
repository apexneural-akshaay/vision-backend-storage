import { Check, Circle, ArrowRight, PartyPopper } from 'lucide-react'
import { Button } from '@/components/user-shared'
import { cn } from '@/lib/cn'

interface DoneStepProps {
  state: {
    orgCreated: boolean
    branchCreated: boolean
    macPaired: boolean
    camerasNamed: boolean
    teamInvited: boolean
  }
  onFinish: () => void
}

const Row = ({ done, label }: { done: boolean; label: string }) => (
  <li
    className={cn(
      'flex items-center gap-3 rounded-xl border p-3',
      done
        ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30'
        : 'border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950',
    )}
  >
    <div
      className={cn(
        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
        done
          ? 'bg-emerald-500 text-white'
          : 'border border-gray-300 dark:border-gray-700 text-gray-400',
      )}
    >
      {done ? <Check size={14} /> : <Circle size={14} />}
    </div>
    <span
      className={cn(
        'text-sm font-medium',
        done ? 'text-emerald-800 dark:text-emerald-200' : 'text-gray-500',
      )}
    >
      {label}
    </span>
  </li>
)

export const DoneStep = ({ state, onFinish }: DoneStepProps) => (
  <div className="flex flex-col gap-6">
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400">
        <PartyPopper size={28} />
      </div>
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-50">
          You're all set!
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Vision Platform is ready to monitor your sites.
        </p>
      </div>
    </div>

    <ul className="flex flex-col gap-2">
      <Row done={state.orgCreated} label="Organization created" />
      <Row done={state.branchCreated} label="First branch set up" />
      <Row done={state.macPaired} label="Mac paired" />
      <Row done={state.camerasNamed} label="Cameras named" />
      <Row done={state.teamInvited} label="Team invited" />
    </ul>

    <Button onClick={onFinish} size="lg" rightIcon={<ArrowRight size={16} />} fullWidth>
      Go to Live View
    </Button>
  </div>
)
