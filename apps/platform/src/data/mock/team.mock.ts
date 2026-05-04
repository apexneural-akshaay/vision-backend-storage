import { subDays, subHours } from 'date-fns'
import type { TeamMember } from '@/types'

export const MOCK_TEAM: TeamMember[] = [
  // Owner
  {
    id: 'user-owner',
    name: 'Arjun Mehta',
    email: 'arjun@acmeretail.com',
    role: 'Owner',
    joinedAt: subDays(new Date(), 720),
    lastLogin: subHours(new Date(), 2),
    status: 'active',
  },

  // Region Managers
  {
    id: 'user-rm-001',
    name: 'Priya Sharma',
    email: 'priya.hyd@acmeretail.com',
    role: 'RegionManager',
    regionId: 'reg-001',
    joinedAt: subDays(new Date(), 500),
    lastLogin: subHours(new Date(), 6),
    status: 'active',
  },
  {
    id: 'user-rm-002',
    name: 'Rahul Nair',
    email: 'rahul.mum@acmeretail.com',
    role: 'RegionManager',
    regionId: 'reg-002',
    joinedAt: subDays(new Date(), 500),
    lastLogin: subHours(new Date(), 24),
    status: 'active',
  },

  // Store Managers
  {
    id: 'user-sm-001',
    name: 'Divya Reddy',
    email: 'divya.banjara@acmeretail.com',
    role: 'StoreManager',
    regionId: 'reg-001',
    branchId: 'br-001',
    joinedAt: subDays(new Date(), 300),
    lastLogin: subHours(new Date(), 1),
    status: 'active',
  },
  {
    id: 'user-sm-002',
    name: 'Kiran Rao',
    email: 'kiran.madhapur@acmeretail.com',
    role: 'StoreManager',
    regionId: 'reg-001',
    branchId: 'br-002',
    joinedAt: subDays(new Date(), 250),
    lastLogin: subHours(new Date(), 4),
    status: 'active',
  },
  {
    id: 'user-sm-003',
    name: 'Neha Kapoor',
    email: 'neha.andheri@acmeretail.com',
    role: 'StoreManager',
    regionId: 'reg-002',
    branchId: 'br-003',
    joinedAt: subDays(new Date(), 180),
    lastLogin: subHours(new Date(), 10),
    status: 'active',
  },
  {
    id: 'user-sm-004',
    name: 'Arun Desai',
    email: 'arun.bkc@acmeretail.com',
    role: 'StoreManager',
    regionId: 'reg-002',
    branchId: 'br-004',
    joinedAt: subDays(new Date(), 120),
    lastLogin: subHours(new Date(), 30),
    status: 'active',
  },

  // Monitors
  {
    id: 'user-mon-001',
    name: 'Sanjay Kumar',
    email: 'sanjay.monitor@acmeretail.com',
    role: 'Monitor',
    regionId: 'reg-001',
    branchId: 'br-001',
    joinedAt: subDays(new Date(), 45),
    lastLogin: subHours(new Date(), 1),
    status: 'active',
  },
  {
    id: 'user-mon-002',
    name: 'Pooja Shetty',
    email: 'pooja.monitor@acmeretail.com',
    role: 'Monitor',
    regionId: 'reg-002',
    branchId: 'br-003',
    joinedAt: subDays(new Date(), 12),
    status: 'pending',
  },
]
