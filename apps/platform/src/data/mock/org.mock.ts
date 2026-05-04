import { subYears } from 'date-fns'
import type { Organization } from '@/types'

export const MOCK_ORG: Organization = {
  id: 'org-001',
  name: 'Acme Retail Group',
  industry: 'retail',
  createdAt: subYears(new Date(), 2),
}
