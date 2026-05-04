import { useState, useEffect } from 'react'
import { Button, Input, Select } from '@/components/user-shared'
import { PPE_LABELS, type Zone, type PPEType, type ZoneSensitivity } from '@/types'

interface ZoneRuleConfigProps {
  zone: Zone
  onSave: (updates: Partial<Zone>) => void
  onDelete: () => void
}

export const ZoneRuleConfig = ({ zone, onSave, onDelete }: ZoneRuleConfigProps) => {
  const [name, setName] = useState(zone.name)
  const [ppe, setPpe] = useState<PPEType[]>(zone.rules.ppeRequired)
  const [alertAfter, setAlertAfter] = useState(zone.rules.alertAfterViolations)
  const [withinMinutes, setWithinMinutes] = useState(zone.rules.withinMinutes)
  const [sensitivity, setSensitivity] = useState<ZoneSensitivity>(zone.rules.sensitivity)

  useEffect(() => {
    setName(zone.name)
    setPpe(zone.rules.ppeRequired)
    setAlertAfter(zone.rules.alertAfterViolations)
    setWithinMinutes(zone.rules.withinMinutes)
    setSensitivity(zone.rules.sensitivity)
  }, [zone.id])

  const togglePpe = (p: PPEType) => {
    setPpe(prev => (prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]))
  }

  const save = () => {
    onSave({
      name,
      rules: {
        ppeRequired: ppe,
        sensitivity,
        alertAfterViolations: alertAfter,
        withinMinutes,
      },
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <Input label="Zone name" value={name} onChange={e => setName(e.target.value)} />

      <div>
        <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          PPE required
        </p>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(PPE_LABELS) as PPEType[]).map(p => {
            const checked = ppe.includes(p)
            return (
              <label
                key={p}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 dark:border-gray-800 px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => togglePpe(p)}
                  className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                />
                {PPE_LABELS[p]}
              </label>
            )
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          Alert after violations
        </p>
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <input
            type="number"
            min={1}
            max={20}
            value={alertAfter}
            onChange={e => setAlertAfter(Math.max(1, parseInt(e.target.value || '1', 10)))}
            className="h-10 w-20 rounded-lg border border-gray-300 bg-white px-2 text-sm dark:border-gray-700 dark:bg-gray-900"
          />
          <span>violations in</span>
          <input
            type="number"
            min={1}
            max={60}
            value={withinMinutes}
            onChange={e => setWithinMinutes(Math.max(1, parseInt(e.target.value || '1', 10)))}
            className="h-10 w-20 rounded-lg border border-gray-300 bg-white px-2 text-sm dark:border-gray-700 dark:bg-gray-900"
          />
          <span>minutes</span>
        </div>
      </div>

      <Select
        label="Sensitivity"
        value={sensitivity}
        onChange={e => setSensitivity(e.target.value as ZoneSensitivity)}
        options={[
          { value: 'low', label: 'Low' },
          { value: 'medium', label: 'Medium' },
          { value: 'high', label: 'High' },
        ]}
      />

      <div className="flex gap-2 pt-2">
        <Button onClick={save} fullWidth>
          Save zone rules
        </Button>
        <Button
          variant="ghost"
          onClick={onDelete}
          className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
        >
          Delete
        </Button>
      </div>
    </div>
  )
}
