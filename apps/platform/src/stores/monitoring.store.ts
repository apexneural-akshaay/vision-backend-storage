import { create } from "zustand";
import { mockAlerts, type DeviceAlert } from "@/data/mock/alerts.mock";

/* ═══════════════════════════════════
   Live device metrics (simulated)
   ═══════════════════════════════════ */

export interface LiveDeviceMetrics {
  cpu: number;
  ram: number;
  gpu: number;
  disk: number;
  temp: number;
  networkIn: number;   // Mbps
  networkOut: number;   // Mbps
  cpuHistory: number[]; // rolling 60 points
  gpuHistory: number[]; // rolling 60 points
}

export interface MonitoringState {
  wsStatus: "connected" | "reconnecting" | "disconnected";
  deviceHealth: Record<string, LiveDeviceMetrics>;
  alerts: DeviceAlert[];
  unreadAlertCount: number;
  lastUpdated: Record<string, string>;

  // Actions
  updateDeviceHealth: (deviceId: string, metrics: Partial<LiveDeviceMetrics>) => void;
  addAlert: (alert: DeviceAlert) => void;
  acknowledgeAlert: (alertId: string) => void;
  resolveAlert: (alertId: string) => void;
  markAllRead: () => void;
  setWsStatus: (status: MonitoringState["wsStatus"]) => void;
}

export const useMonitoringStore = create<MonitoringState>((set, get) => ({
  wsStatus: "connected",
  deviceHealth: {},
  alerts: mockAlerts,
  unreadAlertCount: mockAlerts.filter((a) => !a.acknowledged && !a.resolved).length,
  lastUpdated: {},

  updateDeviceHealth: (deviceId, metrics) => set((state) => {
    const prev = state.deviceHealth[deviceId] ?? {
      cpu: 40, ram: 55, gpu: 35, disk: 50, temp: 52,
      networkIn: 12, networkOut: 8, cpuHistory: [], gpuHistory: [],
    };

    const updated: LiveDeviceMetrics = { ...prev, ...metrics };

    // Rolling history
    if (metrics.cpu !== undefined) {
      updated.cpuHistory = [...prev.cpuHistory.slice(-59), metrics.cpu];
    }
    if (metrics.gpu !== undefined) {
      updated.gpuHistory = [...prev.gpuHistory.slice(-59), metrics.gpu];
    }

    return {
      deviceHealth: { ...state.deviceHealth, [deviceId]: updated },
      lastUpdated: { ...state.lastUpdated, [deviceId]: new Date().toISOString() },
    };
  }),

  addAlert: (alert) => set((state) => ({
    alerts: [alert, ...state.alerts].slice(0, 200),
    unreadAlertCount: state.unreadAlertCount + 1,
  })),

  acknowledgeAlert: (alertId) => set((state) => ({
    alerts: state.alerts.map((a) => a.id === alertId ? { ...a, acknowledged: true } : a),
    unreadAlertCount: Math.max(0, state.unreadAlertCount - 1),
  })),

  resolveAlert: (alertId) => set((state) => ({
    alerts: state.alerts.map((a) => a.id === alertId ? { ...a, resolved: true, resolvedAt: new Date().toISOString() } : a),
  })),

  markAllRead: () => set((state) => ({
    alerts: state.alerts.map((a) => ({ ...a, acknowledged: true })),
    unreadAlertCount: 0,
  })),

  setWsStatus: (status) => set({ wsStatus: status }),
}));
