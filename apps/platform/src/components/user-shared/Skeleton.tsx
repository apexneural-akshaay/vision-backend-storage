import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export const Skeleton = ({ className, ...p }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'animate-pulse rounded-md bg-gray-200 dark:bg-gray-800',
      className,
    )}
    {...p}
  />
)
