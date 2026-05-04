import { useState, type KeyboardEvent } from 'react'
import { X } from 'lucide-react'
import { Input } from '@/components/user-shared'

interface PhoneNumberChipsProps {
  label?: string
  helperText?: string
  values: string[]
  onChange: (values: string[]) => void
  placeholder?: string
}

export const PhoneNumberChips = ({
  label,
  helperText,
  values,
  onChange,
  placeholder,
}: PhoneNumberChipsProps) => {
  const [draft, setDraft] = useState('')

  const commit = () => {
    const v = draft.trim()
    if (!v) return
    if (values.includes(v)) {
      setDraft('')
      return
    }
    onChange([...values, v])
    setDraft('')
  }

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      commit()
    }
    if (e.key === 'Backspace' && !draft && values.length > 0) {
      onChange(values.slice(0, -1))
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {label && <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</p>}
      {values.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {values.map(v => (
            <li
              key={v}
              className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 py-1 pl-3 pr-1 text-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <span className="font-mono text-xs">{v}</span>
              <button
                type="button"
                onClick={() => onChange(values.filter(x => x !== v))}
                aria-label={`Remove ${v}`}
                className="cursor-pointer rounded-full p-1 text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                <X size={11} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Input
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onKeyDown={handleKey}
        onBlur={commit}
        placeholder={placeholder ?? '+91 98765 43210'}
        helperText={helperText}
      />
    </div>
  )
}
