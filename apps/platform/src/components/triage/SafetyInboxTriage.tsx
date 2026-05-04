import { useState } from 'react'
import { X, ChevronRight, AlertTriangle, CheckCircle, HelpCircle } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from '@/components/user-shared'

export type TriageVerdict = 'correct' | 'false_positive' | 'uncertain'
export type TriageSeverity = 'minor' | 'moderate' | 'serious' | 'critical'

export interface TriageResult {
  verdict: TriageVerdict
  severity: TriageSeverity
  note: string
  actions: string[]
}

interface SafetyInboxTriageProps {
  eventTitle: string
  onSave: (result: TriageResult) => void
  onDismiss: () => void
}

const VERDICTS: { value: TriageVerdict; label: string; icon: typeof CheckCircle; cls: string }[] = [
  { value: 'correct',        label: 'Correct',       icon: CheckCircle,   cls: 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' },
  { value: 'false_positive', label: 'False positive', icon: X,             cls: 'border-gray-400 bg-gray-50 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
  { value: 'uncertain',      label: 'Uncertain',      icon: HelpCircle,    cls: 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300' },
]

const SEVERITIES: { value: TriageSeverity; label: string; color: string }[] = [
  { value: 'minor',    label: 'Minor',    color: 'border-blue-400 bg-blue-50 text-blue-700 data-[sel=true]:bg-blue-500 data-[sel=true]:text-white' },
  { value: 'moderate', label: 'Moderate', color: 'border-amber-400 bg-amber-50 text-amber-700 data-[sel=true]:bg-amber-500 data-[sel=true]:text-white' },
  { value: 'serious',  label: 'Serious',  color: 'border-orange-400 bg-orange-50 text-orange-700 data-[sel=true]:bg-orange-500 data-[sel=true]:text-white' },
  { value: 'critical', label: 'Critical', color: 'border-red-400 bg-red-50 text-red-700 data-[sel=true]:bg-red-600 data-[sel=true]:text-white' },
]

const QUICK_ACTIONS = [
  'Notify store manager',
  'Escalate to region',
  'Log for training',
  'Request camera review',
  'Schedule safety briefing',
  'File incident report',
]

export const SafetyInboxTriage = ({ eventTitle, onSave, onDismiss }: SafetyInboxTriageProps) => {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [verdict, setVerdict] = useState<TriageVerdict | null>(null)
  const [severity, setSeverity] = useState<TriageSeverity | null>(null)
  const [actions, setActions] = useState<string[]>([])
  const [note, setNote] = useState('')

  const toggleAction = (a: string) =>
    setActions(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a])

  const handleSave = () => {
    if (!verdict || !severity) return
    onSave({ verdict, severity, note, actions })
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Triage</p>
          <p className="mt-0.5 line-clamp-2 text-sm font-medium text-gray-900 dark:text-gray-50">{eventTitle}</p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
          aria-label="Close triage panel"
        >
          <X size={16} />
        </button>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-0 border-b border-gray-100 dark:border-gray-800">
        {(['Verify', 'Severity', 'Actions'] as const).map((label, i) => (
          <div
            key={label}
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 py-2 text-xs font-medium',
              step === i + 1
                ? 'border-b-2 border-brand-500 text-brand-700 dark:text-brand-300'
                : step > i + 1
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-gray-400',
            )}
          >
            {step > i + 1 ? <CheckCircle size={11} /> : <span>{i + 1}</span>}
            {label}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {step === 1 && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-gray-600 dark:text-gray-400">Was this event correctly detected?</p>
            {VERDICTS.map(v => {
              const Icon = v.icon
              return (
                <button
                  key={v.value}
                  type="button"
                  onClick={() => setVerdict(v.value)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition-all cursor-pointer',
                    verdict === v.value ? v.cls : 'border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800',
                  )}
                >
                  <Icon size={18} />
                  <span className="font-medium">{v.label}</span>
                </button>
              )
            })}
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-gray-600 dark:text-gray-400">How severe was this incident?</p>
            <div className="grid grid-cols-2 gap-2">
              {SEVERITIES.map(s => (
                <button
                  key={s.value}
                  type="button"
                  data-sel={severity === s.value}
                  onClick={() => setSeverity(s.value)}
                  className={cn(
                    'rounded-xl border-2 py-3 text-sm font-semibold transition-all cursor-pointer',
                    s.color,
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <div>
              <p className="mb-2 text-sm text-gray-600 dark:text-gray-400">Quick actions</p>
              <div className="flex flex-wrap gap-2">
                {QUICK_ACTIONS.map(a => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAction(a)}
                    className={cn(
                      'rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                      actions.includes(a)
                        ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300',
                    )}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-sm text-gray-600 dark:text-gray-400">Notes (optional)</p>
              <textarea
                rows={3}
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Add any additional context…"
                className="w-full resize-none rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm focus:border-brand-400 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
              />
            </div>

            {/* Summary */}
            <div className="rounded-xl bg-gray-50 px-4 py-3 text-xs dark:bg-gray-800/50">
              <div className="flex items-center gap-2">
                <AlertTriangle size={12} className="text-gray-400" />
                <span className="font-semibold text-gray-700 dark:text-gray-200">Review summary</span>
              </div>
              <ul className="mt-2 space-y-0.5 text-gray-500">
                <li>Verdict: <span className="font-medium capitalize text-gray-700 dark:text-gray-200">{verdict}</span></li>
                <li>Severity: <span className="font-medium capitalize text-gray-700 dark:text-gray-200">{severity}</span></li>
                {actions.length > 0 && <li>Actions: {actions.length} selected</li>}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 px-4 py-3 dark:border-gray-800">
        <div className="flex items-center gap-2">
          {step > 1 && (
            <Button variant="ghost" size="sm" onClick={() => setStep(s => (s - 1) as 1 | 2 | 3)}>
              Back
            </Button>
          )}
          <div className="flex-1" />
          {step < 3 ? (
            <Button
              size="sm"
              disabled={step === 1 ? !verdict : !severity}
              onClick={() => setStep(s => (s + 1) as 2 | 3)}
              rightIcon={<ChevronRight size={14} />}
            >
              {step === 1 ? 'Set Severity' : 'Actions'}
            </Button>
          ) : (
            <Button size="sm" onClick={handleSave} disabled={!verdict || !severity}>
              Save & Next
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
