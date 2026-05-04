import { TeamsSetupCard } from '@/features/user-settings/components/TeamsSetupCard'
import { WebhookSetupCard } from '@/features/user-settings/components/WebhookSetupCard'

export const IntegrationsPage = () => (
  <div className="flex max-w-2xl flex-col gap-4">
    <TeamsSetupCard />
    <WebhookSetupCard />
  </div>
)
