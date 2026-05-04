import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

const tones = {
  neutral: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  brand:   'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300',
  success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  danger:  'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300',
  info:    'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
} as const

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: keyof typeof tones
  size?: 'sm' | 'md'
}

export const Badge = ({ tone = 'neutral', size = 'sm', className, ...p }: BadgeProps) => (
  <span
    className={cn(
      'inline-flex items-center gap-1 rounded-full font-medium',
      size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm',
      tones[tone],
      className,
    )}
    {...p}
  />
)
