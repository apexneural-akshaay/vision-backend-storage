import {
  Home,
  Video,
  MonitorSmartphone,
  Camera,
  Zap,
  Bell,
  BarChart2,
  ClipboardList,
  Settings as Cog,
  Shield,
  Sparkles,
  Layers,
  GitMerge,
  FlaskConical,
  type LucideIcon,
} from 'lucide-react';
import type { UserRole } from '@/types';

/**
 * Customer-app navigation config.
 *
 * Each item declares the legacy UI roles (Owner/RegionManager/StoreManager/Monitor)
 * that may see it. The legacy → backend role mapping is:
 *   Owner          → org_admin
 *   RegionManager  → org_viewer
 *   StoreManager   → branch_admin
 *   Monitor        → branch_viewer
 *
 * The customer-app shell is gated to `org` + `branch` user_types only,
 * so platform users never reach this nav.
 */

export interface NavItem {
  path: string;
  label: string;
  i18nKey: string;
  icon: LucideIcon;
  roles: UserRole[];
  matchPrefixes?: string[];
  badge?: 'alertCount' | 'new';
  special?: boolean;
  divider?: boolean;
  sectionLabel?: string;
}

const ALL_ROLES: UserRole[] = ['Owner', 'RegionManager', 'StoreManager', 'Monitor'];

export const NAV_ITEMS: NavItem[] = [
  {
    path: '/app/home',
    label: 'Home',
    i18nKey: 'nav.home',
    icon: Home,
    roles: ALL_ROLES,
  },
  {
    path: '/app/safetywatch',
    label: 'Safety Watch',
    i18nKey: 'nav.analytics',
    icon: BarChart2,
    roles: ['Owner', 'RegionManager'],
    matchPrefixes: ['/app/safetywatch', '/app/analytics'],
  },
  { path: '', label: '', i18nKey: '', icon: Home, roles: ALL_ROLES, divider: true },
  {
    path: '/app/ai/models',
    label: 'Models',
    i18nKey: 'nav.models',
    icon: Layers,
    roles: ['Owner', 'RegionManager', 'StoreManager'],
    matchPrefixes: ['/app/ai/models', '/app/pipelines'],
  },
  {
    path: '/app/ai/deployments',
    label: 'Deployments',
    i18nKey: 'nav.deployments',
    icon: GitMerge,
    roles: ['Owner', 'RegionManager', 'StoreManager'],
    matchPrefixes: ['/app/ai/deployments'],
  },
  {
    path: '/app/ai/testbench',
    label: 'Testing',
    i18nKey: 'nav.testing',
    icon: FlaskConical,
    roles: ['Owner', 'RegionManager', 'StoreManager'],
    matchPrefixes: ['/app/ai/testbench'],
    badge: 'new',
  },
  { path: '', label: '', i18nKey: '', icon: Home, roles: ALL_ROLES, divider: true },
  {
    path: '/app/vega',
    label: 'Vega AI',
    i18nKey: 'nav.vega',
    icon: Sparkles,
    roles: ['Owner', 'RegionManager'],
    special: true,
  },
  {
    path: '/app/live',
    label: 'Live',
    i18nKey: 'nav.live',
    icon: Video,
    roles: ALL_ROLES,
  },
  {
    path: '/app/macs',
    label: 'Mac Units',
    i18nKey: 'nav.macUnits',
    icon: MonitorSmartphone,
    roles: ALL_ROLES,
  },
  {
    path: '/app/devices',
    label: 'Cameras',
    i18nKey: 'nav.cameras',
    icon: Camera,
    roles: ALL_ROLES,
    matchPrefixes: ['/app/devices', '/app/cameras'],
  },
  {
    path: '/app/events',
    label: 'Events',
    i18nKey: 'nav.events',
    icon: Zap,
    roles: ALL_ROLES,
  },
  {
    path: '/app/alerts',
    label: 'Alerts',
    i18nKey: 'nav.alerts',
    icon: Bell,
    roles: ALL_ROLES,
    badge: 'alertCount',
  },
  {
    path: '/app/incidents',
    label: 'Incidents',
    i18nKey: 'nav.incidents',
    icon: ClipboardList,
    roles: ['Owner', 'RegionManager', 'StoreManager'],
  },
  {
    path: '/app/access',
    label: 'Access Control',
    i18nKey: 'nav.accessControl',
    icon: Shield,
    roles: ['Owner', 'RegionManager'],
    matchPrefixes: ['/app/access'],
  },
  {
    path: '/app/settings',
    label: 'Settings',
    i18nKey: 'nav.settings',
    icon: Cog,
    roles: ALL_ROLES,
    matchPrefixes: ['/app/settings'],
  },
];

export const navFor = (role: UserRole | undefined | null): NavItem[] => {
  if (!role) return [];
  return NAV_ITEMS.filter((n) => n.roles.includes(role));
};

export const isActivePath = (current: string, item: NavItem): boolean => {
  if (item.divider || item.sectionLabel) return false;
  if (item.matchPrefixes) {
    return item.matchPrefixes.some((p) => current === p || current.startsWith(p + '/'));
  }
  return current === item.path || current.startsWith(item.path + '/');
};
