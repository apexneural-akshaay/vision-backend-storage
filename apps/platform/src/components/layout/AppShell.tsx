import { Outlet } from 'react-router-dom'
import { ErrorBoundary } from '@/components/user-shared'
import { Sidebar } from './UserSidebar'
import { Topbar } from './UserTopbar'
import { BottomNav } from './BottomNav'
import { CommandPalette } from '@/components/command-palette/CommandPalette'
import { OfflineBanner } from '@/components/offline/OfflineBanner'
import { VegaPanel } from '@/components/vega/VegaPanel'
import { useAlertStream } from '@/hooks/useAlertStream'
import { useCommandPalette } from '@/hooks/useCommandPalette'
import { useI18nSync } from '@/hooks/useI18nSync'
import { useWhiteLabelApply } from '@/hooks/useWhiteLabelApply'

export const AppShell = () => {
  useAlertStream()
  useCommandPalette()
  useI18nSync()
  useWhiteLabelApply()

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <OfflineBanner />
      <Sidebar className="hidden md:flex" />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
          <ErrorBoundary variant="page">
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>

      <BottomNav className="md:hidden" />
      <CommandPalette />
      <VegaPanel />
    </div>
  )
}
