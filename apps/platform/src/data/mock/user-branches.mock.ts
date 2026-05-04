import type { Branch } from '@/types'

export const MOCK_BRANCHES: Branch[] = [
  {
    id: 'br-001',
    regionId: 'reg-001',
    orgId: 'org-001',
    name: 'Banjara Hills Store',
    address: 'Road No. 12, Banjara Hills, Hyderabad',
    managerId: 'user-sm-001',
  },
  {
    id: 'br-002',
    regionId: 'reg-001',
    orgId: 'org-001',
    name: 'Madhapur Outlet',
    address: 'Hitech City Rd, Madhapur, Hyderabad',
    managerId: 'user-sm-002',
  },
  {
    id: 'br-003',
    regionId: 'reg-002',
    orgId: 'org-001',
    name: 'Andheri West Store',
    address: 'Link Road, Andheri West, Mumbai',
    managerId: 'user-sm-003',
  },
  {
    id: 'br-004',
    regionId: 'reg-002',
    orgId: 'org-001',
    name: 'Bandra Kurla Complex',
    address: 'BKC, Bandra East, Mumbai',
    managerId: 'user-sm-004',
  },
]
