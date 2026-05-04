import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck, Video, Bell, MapPin, Users, CheckCircle, Monitor } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from '@/components/user-shared'
import { WelcomeStep } from '../steps/WelcomeStep'
import { OrgSetupStep } from '../steps/OrgSetupStep'
import { BranchStep } from '../steps/BranchStep'
import { MacPairingStep } from '../steps/MacPairingStep'
import { CameraSetupStep } from '../steps/CameraSetupStep'
import { InviteTeamStep } from '../steps/InviteTeamStep'
import { DoneStep } from '../steps/DoneStep'
import { useAuthStore } from '@/stores/user-auth.store'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import type { Industry } from '@/types'

// ─── Owner flow ────────────────────────────────────────────────────────────────

type OwnerStep = 'welcome' | 'org' | 'branch' | 'mac' | 'cameras' | 'team' | 'done'

const OWNER_STEPS: { key: OwnerStep; label: string }[] = [
  { key: 'welcome',  label: 'Welcome'  },
  { key: 'org',      label: 'Org'      },
  { key: 'branch',   label: 'Branch'   },
  { key: 'mac',      label: 'Mac'      },
  { key: 'cameras',  label: 'Cameras'  },
  { key: 'team',     label: 'Team'     },
  { key: 'done',     label: 'Done'     },
]

interface OwnerState {
  orgName: string; industry: Industry; regionName: string
  branchName: string; branchAddress: string
  regionId: string; branchId: string; macId: string | null
  camerasNamed: number; invitesSent: number
}

const OwnerOnboarding = ({ onFinish }: { onFinish: () => void }) => {
  const completeOnboarding = useAuthStore(s => s.completeOnboarding)
  const addRegion = useHierarchyStore(s => s.addRegion)
  const addBranch = useHierarchyStore(s => s.addBranch)
  const [step, setStep] = useState<OwnerStep>('welcome')
  const [state, setState] = useState<OwnerState>({
    orgName: '', industry: 'retail', regionName: '',
    branchName: '', branchAddress: '',
    regionId: '', branchId: '', macId: null,
    camerasNamed: 0, invitesSent: 0,
  })

  const stepIndex = OWNER_STEPS.findIndex(s => s.key === step)

  const onOrgDone = (orgName: string, industry: Industry, regionName: string) => {
    completeOnboarding(orgName, industry)
    const regionId = addRegion({ orgId: 'org-001', name: regionName })
    setState(s => ({ ...s, orgName, industry, regionName, regionId }))
    setStep('branch')
  }
  const onBranchDone = (branchName: string, address: string) => {
    const branchId = addBranch({ orgId: 'org-001', regionId: state.regionId, name: branchName, address })
    setState(s => ({ ...s, branchName, branchAddress: address, branchId }))
    setStep('mac')
  }
  const onMacDone = (macId: string | null) => {
    setState(s => ({ ...s, macId }))
    setStep(macId ? 'cameras' : 'team')
  }
  const onCamerasDone = (count: number) => {
    setState(s => ({ ...s, camerasNamed: count }))
    setStep('team')
  }
  const onTeamDone = (count: number) => {
    setState(s => ({ ...s, invitesSent: count }))
    setStep('done')
  }

  return (
    <OnboardingShell steps={OWNER_STEPS.map(s => s.label)} currentIndex={stepIndex}>
      {step === 'welcome'  && <WelcomeStep onNext={() => setStep('org')} />}
      {step === 'org'      && <OrgSetupStep onNext={onOrgDone} />}
      {step === 'branch'   && <BranchStep regionName={state.regionName} onNext={onBranchDone} />}
      {step === 'mac'      && <MacPairingStep branchId={state.branchId} onNext={onMacDone} onSkip={() => onMacDone(null)} />}
      {step === 'cameras'  && state.macId && (
        <CameraSetupStep macId={state.macId} industry={state.industry} onNext={onCamerasDone} onSkip={() => onCamerasDone(0)} />
      )}
      {step === 'team'     && <InviteTeamStep regionId={state.regionId} branchId={state.branchId} onNext={onTeamDone} onSkip={() => onTeamDone(0)} />}
      {step === 'done'     && (
        <DoneStep
          state={{ orgCreated: !!state.orgName, branchCreated: !!state.branchId, macPaired: !!state.macId, camerasNamed: state.camerasNamed > 0, teamInvited: state.invitesSent > 0 }}
          onFinish={onFinish}
        />
      )}
    </OnboardingShell>
  )
}

// ─── StoreManager flow (4 screens) ───────────────────────────────────────────

type SMStep = 'welcome' | 'live' | 'notifications' | 'done'

const SM_STEPS = ['Welcome', 'Live review', 'Notifications', 'Done']

const StoreManagerOnboarding = ({ onFinish }: { onFinish: () => void }) => {
  const [step, setStep] = useState<SMStep>('welcome')
  const stepIndex = ['welcome', 'live', 'notifications', 'done'].indexOf(step)

  return (
    <OnboardingShell steps={SM_STEPS} currentIndex={stepIndex}>
      {step === 'welcome' && (
        <div className="flex flex-col gap-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 dark:bg-brand-500/20">
            <Video size={28} className="text-brand-500" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-50">Welcome, Store Manager</h2>
            <p className="mt-2 text-sm text-gray-500">Vision Platform monitors your store's safety in real time. Let's get you set up in 3 quick steps.</p>
          </div>
          <ul className="space-y-3">
            {['Monitor live camera feeds', 'Review safety events', 'Get instant alerts on your phone'].map(item => (
              <li key={item} className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                <CheckCircle size={16} className="shrink-0 text-emerald-500" />
                {item}
              </li>
            ))}
          </ul>
          <Button onClick={() => setStep('live')}>Get started</Button>
        </div>
      )}
      {step === 'live' && (
        <div className="flex flex-col gap-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 dark:bg-indigo-500/20">
            <Video size={28} className="text-indigo-500" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-50">Your live cameras</h2>
            <p className="mt-2 text-sm text-gray-500">Your Mac unit is streaming live. Go to Live view to see your cameras and review any flagged events.</p>
          </div>
          <div className="rounded-xl border border-dashed border-indigo-300 bg-indigo-50 px-4 py-6 text-center dark:border-indigo-700 dark:bg-indigo-950/30">
            <Video size={32} className="mx-auto mb-2 text-indigo-400" />
            <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">Live feed available after setup</p>
            <p className="mt-1 text-xs text-gray-500">Your cameras will appear here once the Mac unit is online</p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setStep('welcome')}>Back</Button>
            <Button className="flex-1" onClick={() => setStep('notifications')}>Next</Button>
          </div>
        </div>
      )}
      {step === 'notifications' && (
        <div className="flex flex-col gap-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-500/20">
            <Bell size={28} className="text-amber-500" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-50">Stay informed</h2>
            <p className="mt-2 text-sm text-gray-500">Enable notifications so you never miss a critical safety event, even when the app is in the background.</p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 dark:border-amber-700 dark:bg-amber-950/30">
            <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Recommended channels</p>
            <ul className="mt-2 space-y-1.5 text-xs text-amber-700 dark:text-amber-400">
              <li>• Browser push — instant critical alerts</li>
              <li>• WhatsApp — team-wide safety briefings</li>
              <li>• Email — daily compliance summaries</li>
            </ul>
          </div>
          <p className="text-xs text-gray-400">You can configure all channels in <span className="font-medium">Settings → Notifications</span></p>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setStep('live')}>Back</Button>
            <Button className="flex-1" onClick={() => setStep('done')}>Continue</Button>
          </div>
        </div>
      )}
      {step === 'done' && (
        <div className="flex flex-col gap-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-500/20">
            <CheckCircle size={32} className="text-emerald-500" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-50">You're ready!</h2>
            <p className="mt-2 text-sm text-gray-500">Your store is being monitored. Head to the live view to see your cameras.</p>
          </div>
          <Button onClick={onFinish}>Go to Live view</Button>
        </div>
      )}
    </OnboardingShell>
  )
}

// ─── RegionManager flow (3 screens) ──────────────────────────────────────────

type RMStep = 'welcome' | 'tour' | 'done'

const RM_STEPS = ['Welcome', 'Tour', 'Done']

const TOUR_STOPS = [
  { icon: MapPin, title: 'Analytics', desc: 'Compliance and event trends across all your branches in one view.' },
  { icon: Bell,   title: 'Alerts',    desc: 'Severity-grouped alerts let you triage critical issues first.' },
  { icon: Users,  title: 'Team',      desc: 'Invite store managers and assign them to branches.' },
]

const RegionManagerOnboarding = ({ onFinish }: { onFinish: () => void }) => {
  const [step, setStep] = useState<RMStep>('welcome')
  const [tourStop, setTourStop] = useState(0)
  const stepIndex = ['welcome', 'tour', 'done'].indexOf(step)

  return (
    <OnboardingShell steps={RM_STEPS} currentIndex={stepIndex}>
      {step === 'welcome' && (
        <div className="flex flex-col gap-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 dark:bg-brand-500/20">
            <MapPin size={28} className="text-brand-500" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-50">Welcome, Region Manager</h2>
            <p className="mt-2 text-sm text-gray-500">You oversee safety compliance across multiple branches. Vision Platform gives you a unified view.</p>
          </div>
          <div className="rounded-xl bg-gray-50 px-4 py-4 dark:bg-gray-800/50">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Your scope</p>
            <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">All branches in your region · Real-time monitoring · Analytics dashboard</p>
          </div>
          <Button onClick={() => setStep('tour')}>Take a quick tour</Button>
        </div>
      )}
      {step === 'tour' && (
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-2">
            {TOUR_STOPS.map((_, i) => (
              <div key={i} className={cn('h-1.5 flex-1 rounded-full transition-colors', i <= tourStop ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700')} />
            ))}
          </div>
          {(() => {
            const stop = TOUR_STOPS[tourStop]
            const Icon = stop.icon
            return (
              <div className="flex flex-col gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 dark:bg-brand-500/20">
                  <Icon size={28} className="text-brand-500" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-50">{stop.title}</h2>
                  <p className="mt-2 text-sm text-gray-500">{stop.desc}</p>
                </div>
              </div>
            )
          })()}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => tourStop === 0 ? setStep('welcome') : setTourStop(t => t - 1)}>
              {tourStop === 0 ? 'Back' : 'Previous'}
            </Button>
            <Button className="flex-1" onClick={() => tourStop < TOUR_STOPS.length - 1 ? setTourStop(t => t + 1) : setStep('done')}>
              {tourStop < TOUR_STOPS.length - 1 ? 'Next' : 'Finish tour'}
            </Button>
          </div>
        </div>
      )}
      {step === 'done' && (
        <div className="flex flex-col gap-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-500/20">
            <CheckCircle size={32} className="text-emerald-500" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-50">All set!</h2>
            <p className="mt-2 text-sm text-gray-500">Head to Analytics to see compliance trends across your region.</p>
          </div>
          <Button onClick={onFinish}>Open Analytics</Button>
        </div>
      )}
    </OnboardingShell>
  )
}

// ─── Monitor flow (1 screen) ──────────────────────────────────────────────────

const MonitorOnboarding = ({ onFinish }: { onFinish: () => void }) => (
  <OnboardingShell steps={['Welcome']} currentIndex={0}>
    <div className="flex flex-col gap-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
        <Monitor size={28} className="text-gray-600 dark:text-gray-300" />
      </div>
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-50">Welcome, Monitor</h2>
        <p className="mt-2 text-sm text-gray-500">You have view-only access to live feeds and events. No changes to settings or alerts needed.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[
          { icon: Video, label: 'Live feeds',   desc: 'Watch all cameras live' },
          { icon: Bell,  label: 'Events',        desc: 'Review flagged events' },
        ].map(card => {
          const Icon = card.icon
          return (
            <div key={card.label} className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
              <Icon size={18} className="mb-1 text-brand-500" />
              <p className="text-sm font-medium text-gray-900 dark:text-gray-50">{card.label}</p>
              <p className="text-xs text-gray-500">{card.desc}</p>
            </div>
          )
        })}
      </div>
      <Button onClick={onFinish}>Go to Live view</Button>
    </div>
  </OnboardingShell>
)

// ─── Shell ─────────────────────────────────────────────────────────────────────

const OnboardingShell = ({
  steps, currentIndex, children,
}: {
  steps: string[]
  currentIndex: number
  children: React.ReactNode
}) => (
  <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-brand-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
    <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-4 py-6 md:py-10">
      <header className="mb-6 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
          <ShieldCheck size={18} />
        </div>
        <span className="text-base font-semibold text-gray-900 dark:text-gray-50">Vision Platform</span>
      </header>

      <nav className="mb-6 flex items-center justify-center gap-2" aria-label="Onboarding progress">
        {steps.map((label, idx) => (
          <span
            key={label}
            className={cn(
              'h-1.5 rounded-full transition-all duration-300',
              idx <= currentIndex ? 'w-6 bg-brand-500' : 'w-3 bg-gray-200 dark:bg-gray-700',
            )}
            aria-label={`${label}${idx === currentIndex ? ' (current)' : ''}`}
          />
        ))}
      </nav>

      <section className="flex-1 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-8">
        {children}
      </section>
    </div>
  </div>
)

// ─── Page entry point ─────────────────────────────────────────────────────────

export const OnboardingPage = () => {
  const navigate = useNavigate()
  const role = useAuthStore(s => s.user?.role)

  const onFinish = () => {
    if (role === 'RegionManager') navigate('/app/analytics', { replace: true })
    else if (role === 'StoreManager' || role === 'Monitor') navigate('/app/live', { replace: true })
    else navigate('/', { replace: true })
  }

  if (role === 'StoreManager') return <StoreManagerOnboarding onFinish={onFinish} />
  if (role === 'RegionManager') return <RegionManagerOnboarding onFinish={onFinish} />
  if (role === 'Monitor') return <MonitorOnboarding onFinish={onFinish} />
  return <OwnerOnboarding onFinish={onFinish} />
}
