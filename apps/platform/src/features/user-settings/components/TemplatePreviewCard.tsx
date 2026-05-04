import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { Select } from '@/components/user-shared'
import {
  buildSampleTemplate,
  getSampleData,
  formatSampleTime,
} from '@/lib/whatsapp.service'

const TEMPLATES = [
  { value: 'vision_ppe_violation',  label: 'PPE Violation' },
  { value: 'vision_camera_offline', label: 'Camera Offline' },
  { value: 'vision_zone_intrusion', label: 'Zone Intrusion' },
  { value: 'vision_mac_offline',    label: 'Mac Unit Offline' },
  { value: 'vision_mac_high_cpu',   label: 'Mac CPU Overloaded' },
  { value: 'vision_storage_low',    label: 'Storage Low' },
  { value: 'vision_daily_summary',  label: 'Daily Safety Summary' },
  { value: 'vision_manual_sos',     label: 'Manual SOS Alert' },
]

const renderBody = (text: string) =>
  text.split(/(\*[^*]+\*)/g).map((chunk, i) =>
    chunk.startsWith('*') && chunk.endsWith('*') ? (
      <strong key={i} className="font-semibold">
        {chunk.slice(1, -1)}
      </strong>
    ) : (
      <span key={i}>{chunk}</span>
    ),
  )

export const TemplatePreviewCard = () => {
  const [selected, setSelected] = useState(TEMPLATES[0].value)
  const template = buildSampleTemplate(selected, getSampleData())

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-950">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
          <MessageCircle size={14} className="text-emerald-500" />
          Template preview
        </div>
        <Select
          className="max-w-[200px] h-9 text-xs"
          value={selected}
          onChange={e => setSelected(e.target.value)}
          options={TEMPLATES}
        />
      </div>

      <div className="rounded-lg bg-emerald-50 p-3 text-sm text-gray-900 shadow-sm dark:bg-emerald-950/40 dark:text-gray-50">
        <p className="font-semibold">{template.header}</p>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">
          {renderBody(template.body)}
        </p>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{template.footer}</p>
        <div className="mt-3 flex flex-col gap-1.5">
          {template.buttons.map((b, i) => (
            <div
              key={i}
              className="rounded-md bg-white py-2 text-center text-sm font-medium text-emerald-700 shadow-sm dark:bg-gray-900 dark:text-emerald-300"
            >
              {b.label}
            </div>
          ))}
        </div>
        <p className="mt-2 text-right text-[11px] text-gray-400">
          {formatSampleTime(new Date())} · ✓✓
        </p>
      </div>
    </div>
  )
}
