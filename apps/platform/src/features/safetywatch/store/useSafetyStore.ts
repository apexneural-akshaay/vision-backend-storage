import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ActivePage, Alert, Sensor, Zone, Facility } from '../types';
import { MOCK_ALERTS, MOCK_SENSORS, MOCK_ZONES, MOCK_FACILITIES } from '../data/mockData';

interface SafetyStore {
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  alerts: Alert[];
  sensors: Sensor[];
  zones: Zone[];
  facilities: Facility[];
}

export const useSafetyStore = create<SafetyStore>()(
  persist(
    (set) => ({
      activePage: 'overview',
      setActivePage: (page) => set({ activePage: page }),
      alerts: MOCK_ALERTS,
      sensors: MOCK_SENSORS,
      zones: MOCK_ZONES,
      facilities: MOCK_FACILITIES,
    }),
    { name: 'safetywatch-ui' },
  ),
);
