import toast from 'react-hot-toast'
import { AlertOctagon, AlertTriangle, Info, ChevronRight, ArrowDown } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle, Button, Toggle, Select } from '@/components/user-shared'
import { useSLAStore, type SLASeverity } from '@/stores/sla.store'
import { cn } from '@/lib/cn'

const SEVERITY_META: Record<SLASeverity, { label: string; icon: typeof AlertOctagon; color: string; bg: string; ring: string }> = {
  critical: { label: 'Critical', icon: AlertOctagon,  color: 'text-red-600 dark:text-red-400',    bg: 'bg-red-50 dark:bg-red-950/30',    ring: 'ring-red-200 dark:ring-red-900/50'   },
  warning:  { label: 'Warning',  icon: AlertTriangle,  color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/30', ring: 'ring-amber-200 dark:ring-amber-900/50'},
  info:     { label: 'Info',     icon: Info,           color: 'text-blue-600 dark:text-blue-400',   bg: 'bg-blue-50 dark:bg-blue-950/30',   ring: 'ring-blue-200 dark:ring-blue-900/50' },
}

const DURATION_OPTIONS = [
  { value: '2',    label: '2 min'   },
  { value: '5',    label: '5 min'   },
  { value: '10',   label: '10 min'  },
  { value: '15',   label: '15 min'  },
  { value: '30',   label: '30 min'  },
  { value: '60',   label: '1 hour'  },
  { value: '120',  label: '2 hours' },
  { value: '240',  label: '4 hours' },
  { value: '480',  label: '8 hours' },
]

const ESCALATE_OPTIONS = [
  { value: 'none',   label: 'No escalation' },
  { value: 'tier-1', label: 'Tier 1 — Operators'   },
  { value: 'tier-2', label: 'Tier 2 — Supervisors' },
  { value: 'tier-3', label: 'Tier 3 — Management'  },
]

const CHANNEL_LABELS: Record<string, string> = {
  whatsapp: 'WhatsApp',
  email:    'Email',
  sms:      'SMS',
}

export const AlertSLAPage = () => {
  const { enabled, rules, escalationTiers, setEnabled, updateRule } = useSLAStore()

  const saveAll = () => toast.success('SLA settings saved')

  return (
    <div className="flex max-w-2xl flex-col gap-4">

      {/* Master toggle */}
      <Card>
        <CardBody>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800 dark:text-gray-200">SLA Enforcement</p>
              <p className="text-sm text-gray-500">Automatically escalate alerts that are not acknowledged within the defined time window.</p>
            </div>
            <Toggle checked={enabled} onChange={setEnabled} />
          </div>
        </CardBody>
      </Card>

      {/* Per-severity rules */}
      <Card>
        <CardHeader><CardTitle>Response Time Rules</CardTitle></CardHeader>
        <CardBody>
          <div className="flex flex-col gap-4">
            {(['critical', 'warning', 'info'] as SLASeverity[]).map(sev => {
              const rule = rules[sev]
              const meta = SEVERITY_META[sev]
              const Icon = meta.icon
              return (
                <div
                  key={sev}
                  className={cn(
                    'rounded-xl p-4 ring-1 transition-opacity',
                    meta.bg, meta.ring,
                    !enabled && 'opacity-50 pointer-events-none',
                  )}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon size={15} className={meta.color} />
                      <span className={cn('text-sm font-semibold', meta.color)}>{meta.label}</span>
                    </div>
                    <Toggle
                      checked={rule.enabled}
                      onChange={v => updateRule(sev, { enabled: v })}
                    />
                  </div>

                  <div className={cn('grid grid-cols-2 gap-3 transition-opacity', !rule.enabled && 'opacity-40 pointer-events-none')}>
                    <Select
                      label="Acknowledge within"
                      value={String(rule.ackWithin)}
                      onChange={e => updateRule(sev, { ackWithin: Number(e.target.value) })}
                      options={DURATION_OPTIONS}
                    />
                    <Select
                      label="Resolve within"
                      value={String(rule.resolveWithin)}
                      onChange={e => updateRule(sev, { resolveWithin: Number(e.target.value) })}
                      options={DURATION_OPTIONS}
                    />
                    <Select
                      label="Escalate to"
                      value={rule.escalateTo}
                      onChange={e => updateRule(sev, { escalateTo: e.target.value })}
                      options={ESCALATE_OPTIONS}
                    />
                    {rule.escalateTo !== 'none' && (
                      <Select
                        label="Escalate after"
                        value={String(rule.escalateAfter)}
                        onChange={e => updateRule(sev, { escalateAfter: Number(e.target.value) })}
                        options={DURATION_OPTIONS}
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </CardBody>
      </Card>

      {/* Escalation chain */}
      <Card>
        <CardHeader><CardTitle>Escalation Chain</CardTitle></CardHeader>
        <CardBody>
          <p className="mb-4 text-sm text-gray-500">Alerts escalate through tiers in order if unacknowledged past the deadline.</p>
          <div className="flex flex-col items-start gap-0">
            {escalationTiers.map((tier, idx) => (
              <div key={tier.id} className="w-full">
                <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                    {tier.order}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{tier.label}</p>
                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                      <div className="flex flex-wrap gap-1">
                        {tier.assigneeNames.map(n => (
                          <span key={n} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                            {n}
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {tier.notifyChannels.map(ch => (
                          <span key={ch} className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                            {CHANNEL_LABELS[ch]}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                {idx < escalationTiers.length - 1 && (
                  <div className="ml-3.5 flex h-5 items-center">
                    <ArrowDown size={12} className="text-gray-300 dark:text-gray-600" />
                  </div>
                )}
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-gray-400">To change tier membership, update the On-Call schedule and team roles.</p>
        </CardBody>
      </Card>

      <div className="flex justify-end">
        <Button onClick={saveAll}>Save SLA Settings</Button>
      </div>
    </div>
  )
}
