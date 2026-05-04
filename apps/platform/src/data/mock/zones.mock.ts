import type { Zone } from '@/types'

// A few seed zones on the most-viewed cameras.
export const MOCK_ZONES: Zone[] = [
  {
    id: 'zone-001',
    cameraId: 'mac-001-cam-01', // Banjara Hills — Main Entrance
    name: 'Entry Zone',
    points: [
      { x: 0.1, y: 0.3 },
      { x: 0.45, y: 0.3 },
      { x: 0.45, y: 0.85 },
      { x: 0.1, y: 0.85 },
    ],
    color: '#6366F1',
    rules: {
      ppeRequired: ['hard_hat', 'vest'],
      sensitivity: 'high',
      alertAfterViolations: 2,
      withinMinutes: 10,
    },
  },
  {
    id: 'zone-002',
    cameraId: 'mac-001-cam-06', // Stock Room Entry
    name: 'Restricted Area',
    points: [
      { x: 0.15, y: 0.2 },
      { x: 0.85, y: 0.2 },
      { x: 0.85, y: 0.9 },
      { x: 0.15, y: 0.9 },
    ],
    color: '#EF4444',
    rules: {
      ppeRequired: ['hard_hat'],
      sensitivity: 'medium',
      alertAfterViolations: 3,
      withinMinutes: 15,
    },
  },
  {
    id: 'zone-003',
    cameraId: 'mac-003-cam-06', // Madhapur — Security Cabin
    name: 'Restricted',
    points: [
      { x: 0.2, y: 0.4 },
      { x: 0.8, y: 0.4 },
      { x: 0.8, y: 0.95 },
      { x: 0.2, y: 0.95 },
    ],
    color: '#F59E0B',
    rules: {
      ppeRequired: ['hard_hat', 'vest', 'gloves'],
      sensitivity: 'high',
      alertAfterViolations: 1,
      withinMinutes: 5,
    },
  },
]
