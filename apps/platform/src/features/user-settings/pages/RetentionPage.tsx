import { useState } from 'react'
import toast from 'react-hot-toast'
import { Card, CardBody, CardHeader, CardTitle, Button } from '@/components/user-shared'
import { cn } from '@/lib/cn'
import { useSettingsStore } from '@/stores/settings.store'
import type { RetentionConfig } from '@/types'

const DAY_OPTIONS: RetentionConfig['retentionDays'][] = [7, 14, 30, 60, 90, 180]

export const RetentionPage = () => {
  const retention = useSettingsStore(s => s.retention)
  const setRetentionDays = useSettingsStore(s => s.setRetentionDays)
  const [selected, setSelected] = useState(retention.retentionDays)

  const save = () => {
    setRetentionDays(selected)
    toast.success(`Retention set to ${selected} days`)
  }

  const { storageUsedGb, storageTotalGb, storageUsedPercent } = retention
  const percent = storageUsedPercent

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <Card>
        <CardHeader><CardTitle>Storage retention</CardTitle></CardHeader>
        <CardBody>
          <p className="text-sm text-gray-500">
            Choose how long recordings and event clips are kept. Older data is automatically deleted.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {DAY_OPTIONS.map(d => (
              <button
                key={d}
                type="button"
                onClick={() => setSelected(d)}
                className={cn(
                  'cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                  selected === d
                    ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                    : 'border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-brand-300',
                )}
              >
                {d} days
              </button>
            ))}
          </div>

          <div className="mt-6 flex justify-end">
            <Button onClick={save} disabled={selected === retention.retentionDays}>
              Save retention
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader><CardTitle>Storage usage</CardTitle></CardHeader>
        <CardBody>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-2xl font-semibold text-gray-900 dark:text-gray-50">{percent}%</p>
              <p className="text-xs text-gray-500">
                {storageUsedGb} GB of {storageTotalGb} GB used
              </p>
            </div>
            {percent >= 85 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                Running low
              </span>
            )}
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div
              className={cn(
                'h-full transition-all',
                percent >= 85 ? 'bg-amber-500' : 'bg-brand-500',
              )}
              style={{ width: `${percent}%` }}
            />
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
