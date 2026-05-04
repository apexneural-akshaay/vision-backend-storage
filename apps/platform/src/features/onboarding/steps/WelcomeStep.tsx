import { ArrowRight, Camera, Shield, BellRing } from 'lucide-react'
import { Button } from '@/components/user-shared'

interface WelcomeStepProps {
  onNext: () => void
}

const POINTS = [
  {
    icon: Camera,
    title: 'Connect your cameras',
    description: 'Add RTSP streams, NVRs, or scan your network in minutes.',
  },
  {
    icon: Shield,
    title: 'Define safety zones',
    description: 'Draw zones and set PPE rules for real-time compliance.',
  },
  {
    icon: BellRing,
    title: 'Get instant alerts',
    description: 'Receive WhatsApp, email, and in-app notifications.',
  },
]

export const WelcomeStep = ({ onNext }: WelcomeStepProps) => (
  <div className="flex flex-col gap-6">
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-50 md:text-3xl">
        Let's set up your safety monitoring
      </h1>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
        Vision Platform turns your existing cameras into an AI-powered safety system.
      </p>
    </div>

    <ul className="flex flex-col gap-3">
      {POINTS.map(p => {
        const Icon = p.icon
        return (
          <li
            key={p.title}
            className="flex items-start gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-800"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-500/15">
              <Icon size={18} className="text-brand-600 dark:text-brand-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                {p.title}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{p.description}</p>
            </div>
          </li>
        )
      })}
    </ul>

    <Button onClick={onNext} size="lg" rightIcon={<ArrowRight size={16} />} fullWidth>
      Get started
    </Button>
  </div>
)
