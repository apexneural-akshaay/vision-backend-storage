import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'interactive'
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900',
        variant === 'elevated' && 'shadow-card',
        variant === 'interactive' &&
          'cursor-pointer shadow-card transition-shadow duration-150 hover:shadow-card-hover',
        className,
      )}
      {...props}
    />
  ),
)
Card.displayName = 'Card'

export const CardHeader = ({ className, ...p }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'flex items-center justify-between border-b border-gray-200 dark:border-gray-800 px-5 py-4',
      className,
    )}
    {...p}
  />
)

export const CardTitle = ({ className, ...p }: HTMLAttributes<HTMLHeadingElement>) => (
  <h3
    className={cn('text-base font-semibold text-gray-900 dark:text-gray-50', className)}
    {...p}
  />
)

export const CardBody = ({ className, ...p }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('px-5 py-4', className)} {...p} />
)

export const CardFooter = ({ className, ...p }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'flex items-center border-t border-gray-200 dark:border-gray-800 px-5 py-3',
      className,
    )}
    {...p}
  />
)
