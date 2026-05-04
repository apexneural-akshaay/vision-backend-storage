import { useState } from 'react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { Card, CardBody, CardHeader, CardTitle, Button, Select, Toggle } from '@/components/user-shared'
import { useAuthStore } from '@/stores/user-auth.store'
import { usePreferencesStore, type UserPreferences, type SupportedLocale } from '@/stores/preferences.store'

const LOCALE_OPTIONS: { value: SupportedLocale; label: string }[] = [
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'en-US', label: 'English (US)' },
  { value: 'hi',    label: 'Hindi' },
  { value: 'te',    label: 'Telugu' },
  { value: 'ta',    label: 'Tamil' },
  { value: 'mr',    label: 'Marathi' },
  { value: 'kn',    label: 'Kannada' },
  { value: 'bn',    label: 'Bengali' },
  { value: 'ar',    label: 'Arabic' },
  { value: 'de',    label: 'German' },
  { value: 'fr',    label: 'French' },
  { value: 'es',    label: 'Spanish' },
  { value: 'pt',    label: 'Portuguese' },
  { value: 'ja',    label: 'Japanese' },
  { value: 'zh-CN', label: 'Chinese (Simplified)' },
]

const TIMEZONES = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Europe/London',
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Tokyo',
]

const DATE_FORMATS: UserPreferences['dateFormat'][] = [
  'DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD', 'DD MMM YYYY', 'MMM DD, YYYY',
]

const QUIET_BEHAVIORS: { value: UserPreferences['quietHoursBehavior']; label: string }[] = [
  { value: 'suppress_all',  label: 'Suppress all notifications' },
  { value: 'critical_only', label: 'Critical alerts only' },
  { value: 'inapp_only',    label: 'In-app only (no push/WhatsApp)' },
]

function RadioGroup<T extends string>({
  label, options, value, onChange,
}: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(o => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={[
              'cursor-pointer rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors',
              value === o.value
                ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                : 'border-gray-300 text-gray-700 hover:border-brand-300 dark:border-gray-700 dark:text-gray-300',
            ].join(' ')}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export const PreferencesPage = () => {
  const { t } = useTranslation()
  const user = useAuthStore(s => s.user)
  const { getPrefs, updatePrefs } = usePreferencesStore()
  const prefs = getPrefs(user?.id ?? '')
  const [local, setLocal] = useState<UserPreferences>({ ...prefs })

  if (!user) return null

  const patch = (updates: Partial<UserPreferences>) => setLocal(p => ({ ...p, ...updates }))

  const save = (section: string) => {
    updatePrefs(user.id, local)
    toast.success(`${section} saved`)
  }

  const previewDate = (() => {
    const now = new Date()
    const d = now.getDate().toString().padStart(2, '0')
    const m = (now.getMonth() + 1).toString().padStart(2, '0')
    const y = now.getFullYear()
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    const mon = months[now.getMonth()]
    switch (local.dateFormat) {
      case 'DD/MM/YYYY':   return `${d}/${m}/${y}`
      case 'MM/DD/YYYY':   return `${m}/${d}/${y}`
      case 'YYYY-MM-DD':   return `${y}-${m}-${d}`
      case 'DD MMM YYYY':  return `${d} ${mon} ${y}`
      case 'MMM DD, YYYY': return `${mon} ${d}, ${y}`
    }
  })()

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      {/* Language */}
      <Card>
        <CardHeader><CardTitle>{t('prefs.language')}</CardTitle></CardHeader>
        <CardBody>
          <Select
            label={t('prefs.interfaceLanguage')}
            value={local.interfaceLanguage}
            onChange={e => patch({ interfaceLanguage: e.target.value as SupportedLocale })}
            options={LOCALE_OPTIONS.map(l => ({ value: l.value, label: l.label }))}
          />
          <div className="mt-4 flex justify-end">
            <Button onClick={() => save(t('prefs.language'))}>{t('common.save')}</Button>
          </div>
        </CardBody>
      </Card>

      {/* Timezone & Date */}
      <Card>
        <CardHeader><CardTitle>{t('prefs.timezoneDate')}</CardTitle></CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Select
              label={t('prefs.timezone')}
              value={local.timezone}
              onChange={e => patch({ timezone: e.target.value })}
              options={TIMEZONES.map(tz => ({ value: tz, label: tz }))}
            />
            <div>
              <Select
                label={t('prefs.dateFormat')}
                value={local.dateFormat}
                onChange={e => patch({ dateFormat: e.target.value as UserPreferences['dateFormat'] })}
                options={DATE_FORMATS.map(f => ({ value: f, label: f }))}
              />
              <p className="mt-1 text-xs text-gray-400">Preview: {previewDate}</p>
            </div>
          </div>
          <div className="mt-4">
            <RadioGroup
              label={t('prefs.timeFormat')}
              options={[{ value: '12h', label: '12-hour (2:30 PM)' }, { value: '24h', label: '24-hour (14:30)' }]}
              value={local.timeFormat}
              onChange={v => patch({ timeFormat: v })}
            />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">{t('prefs.showSeconds')}</span>
            <Toggle checked={local.showSeconds} onChange={v => patch({ showSeconds: v })} />
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={() => save(t('prefs.timezoneDate'))}>{t('common.save')}</Button>
          </div>
        </CardBody>
      </Card>

      {/* Display */}
      <Card>
        <CardHeader><CardTitle>{t('prefs.display')}</CardTitle></CardHeader>
        <CardBody>
          <div className="flex flex-col gap-4">
            <RadioGroup
              label={t('prefs.theme')}
              options={[{ value: 'light', label: t('prefs.light') }, { value: 'dark', label: t('prefs.dark') }, { value: 'system', label: t('prefs.system') }]}
              value={local.theme}
              onChange={v => patch({ theme: v })}
            />
            <RadioGroup
              label={t('prefs.density')}
              options={[{ value: 'comfortable', label: t('prefs.comfortable') }, { value: 'cozy', label: t('prefs.cozy') }, { value: 'compact', label: t('prefs.compact') }]}
              value={local.density}
              onChange={v => patch({ density: v })}
            />
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={() => save(t('prefs.display'))}>{t('common.save')}</Button>
          </div>
        </CardBody>
      </Card>

      {/* Quiet Hours */}
      <Card>
        <CardHeader><CardTitle>{t('prefs.quietHours')}</CardTitle></CardHeader>
        <CardBody>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('prefs.enableQuietHours')}</p>
              <p className="text-xs text-gray-500">Suppress or limit notifications during set hours</p>
            </div>
            <Toggle checked={local.quietHoursEnabled} onChange={v => patch({ quietHoursEnabled: v })} />
          </div>
          {local.quietHoursEnabled && (
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Start time</label>
                <input
                  type="time"
                  value={local.quietHoursStart}
                  onChange={e => patch({ quietHoursStart: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">End time</label>
                <input
                  type="time"
                  value={local.quietHoursEnd}
                  onChange={e => patch({ quietHoursEnd: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                />
              </div>
              <div className="col-span-2">
                <Select
                  label="Behavior during quiet hours"
                  value={local.quietHoursBehavior}
                  onChange={e => patch({ quietHoursBehavior: e.target.value as UserPreferences['quietHoursBehavior'] })}
                  options={QUIET_BEHAVIORS}
                />
              </div>
            </div>
          )}
          <div className="mt-4 flex justify-end">
            <Button onClick={() => save(t('prefs.quietHours'))}>{t('common.save')}</Button>
          </div>
        </CardBody>
      </Card>

      {/* Accessibility */}
      <Card>
        <CardHeader><CardTitle>{t('prefs.accessibility')}</CardTitle></CardHeader>
        <CardBody>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">{t('prefs.reduceMotion')}</span>
              <Toggle checked={local.reduceMotion} onChange={v => patch({ reduceMotion: v })} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">{t('prefs.highContrast')}</span>
              <Toggle checked={local.highContrast} onChange={v => patch({ highContrast: v })} />
            </div>
          </div>
          <div className="mt-4">
            <RadioGroup
              label={t('prefs.textSize')}
              options={[
                { value: 'small', label: t('prefs.small') },
                { value: 'medium', label: t('prefs.medium') },
                { value: 'large', label: t('prefs.large') },
                { value: 'xl', label: t('prefs.xl') },
              ]}
              value={local.textSize}
              onChange={v => patch({ textSize: v })}
            />
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={() => save(t('prefs.accessibility'))}>{t('common.save')}</Button>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
