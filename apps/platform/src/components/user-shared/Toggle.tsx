import { cn } from '@/lib/cn'

interface ToggleProps {
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
  ariaLabel?: string
  id?: string
}

export const Toggle = ({ checked, onChange, disabled, ariaLabel, id }: ToggleProps) => (
  <button
    id={id}
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={cn(
      'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-gray-950',
      'disabled:cursor-not-allowed disabled:opacity-50',
      checked ? 'bg-brand-500' : 'bg-gray-300 dark:bg-gray-700',
    )}
  >
    <span
      className={cn(
        'inline-block h-5 w-5 translate-y-0.5 transform rounded-full bg-white shadow transition-transform duration-200',
        checked ? 'translate-x-[22px]' : 'translate-x-0.5',
      )}
    />
  </button>
)
