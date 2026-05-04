import type { Action, UserRole } from '@/types'

const PERMISSIONS: Record<UserRole, Action[]> = {
  Owner: [
    'view_all',
    'manage_org',
    'manage_regions',
    'manage_branches',
    'manage_macs',
    'manage_cameras',
    'manage_zones',
    'ack_alerts',
    'export',
    'manage_api_keys',
    'use_vega',
  ],
  RegionManager: [
    'view_region',
    'manage_branches',
    'manage_macs',
    'manage_cameras',
    'manage_zones',
    'ack_alerts',
    'export',
    'use_vega',
  ],
  StoreManager: [
    'view_branch',
    'manage_cameras',
    'manage_zones',
    'ack_alerts',
    'export',
  ],
  Monitor: ['view_branch'],
}

export const can = (role: UserRole | undefined | null, action: Action): boolean => {
  if (!role) return false
  return PERMISSIONS[role].includes(action)
}

export const defaultRouteFor = (_role: UserRole): string => '/app/home'
