import type { ReactNode } from 'react'
import { ShieldCheck } from 'lucide-react'

interface AuthLayoutProps {
  children: ReactNode
  title: string
  subtitle?: string
}

export const AuthLayout = ({ children, title, subtitle }: AuthLayoutProps) => (
  <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-brand-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-10">
      <div className="mb-6 flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white">
          <ShieldCheck size={20} />
        </div>
        <span className="text-lg font-semibold text-gray-900 dark:text-gray-50">
          Vision Platform
        </span>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-8">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-50 md:text-2xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
        )}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  </div>
)
