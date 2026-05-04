import { useEffect, useRef } from "react";
import { useMonitoringStore } from "@/stores/monitoring.store";
import type { DeviceAlert } from "@/data/mock/alerts.mock";

/* ═══════════════════════════════════
   Simulated live monitoring updates
   Drives the monitoring store with
   realistic metric fluctuations.
   ═══════════════════════════════════ */

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function drift(current: number, range: number, min: number, max: number) {
  return clamp(current + (Math.random() - 0.5) * range, min, max);
}

const alertMessages: Record<string, { title: string; message: string; category: DeviceAlert["category"]; severity: DeviceAlert["severity"] }[]> = {
  "mac-mini": [
    { title: "CPU spike detected", message: "CPU usage exceeded 85% threshold", category: "cpu", severity: "warning" },
    { title: "GPU memory pressure", message: "GPU VRAM at 90% — consider reducing batch size", category: "gpu", severity: "warning" },
    { title: "Temperature rising", message: "Device temperature at 78°C", category: "temp", severity: "warning" },
  ],
  dvr: [
    { title: "Channel offline", message: "Camera channel went offline unexpectedly", category: "stream", severity: "warning" },
    { title: "Storage filling up", message: "DVR HDD usage exceeded 80%", category: "disk", severity: "warning" },
  ],
  mvr: [
    { title: "Weak signal", message: "4G signal dropped below 25%", category: "mvr", severity: "warning" },
    { title: "GPS stale", message: "No GPS update for 60+ seconds", category: "mvr", severity: "warning" },
  ],
};

let alertCounter = 100;

export function useMonitoringSimulation(deviceIds: string[]) {
  const updateHealth = useMonitoringStore((s) => s.updateDeviceHealth);
  const addAlert = useMonitoringStore((s) => s.addAlert);
  const visibleRef = useRef(true);

  useEffect(() => {
    const onVisChange = () => { visibleRef.current = document.visibilityState === "visible"; };
    document.addEventListener("visibilitychange", onVisChange);
    return () => document.removeEventListener("visibilitychange", onVisChange);
  }, []);

  // Metric fluctuation — every 2s
  useEffect(() => {
    if (deviceIds.length === 0) return;

    const interval = setInterval(() => {
      if (!visibleRef.current) return;

      const store = useMonitoringStore.getState();

      for (const id of deviceIds) {
        const prev = store.deviceHealth[id];
        if (!prev) {
          // Initialize
          updateHealth(id, {
            cpu: 30 + Math.floor(Math.random() * 40),
            ram: 45 + Math.floor(Math.random() * 30),
            gpu: 25 + Math.floor(Math.random() * 45),
            disk: 40 + Math.floor(Math.random() * 35),
            temp: 45 + Math.floor(Math.random() * 20),
            networkIn: 5 + Math.random() * 20,
            networkOut: 2 + Math.random() * 10,
          });
        } else {
          updateHealth(id, {
            cpu: Math.round(drift(prev.cpu, 6, 10, 98)),
            ram: Math.round(drift(prev.ram, 3, 20, 97)),
            gpu: Math.round(drift(prev.gpu, 8, 5, 98)),
            temp: Math.round(drift(prev.temp, 2, 35, 95)),
            networkIn: parseFloat(drift(prev.networkIn, 4, 1, 50).toFixed(1)),
            networkOut: parseFloat(drift(prev.networkOut, 2, 0.5, 25).toFixed(1)),
          });
        }
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [deviceIds, updateHealth]);

  // Random alert — every 30-45s
  useEffect(() => {
    if (deviceIds.length === 0) return;

    const interval = setInterval(() => {
      if (!visibleRef.current) return;

      alertCounter++;
      const type = ["mac-mini", "dvr", "mvr"][Math.floor(Math.random() * 3)] as "mac-mini" | "dvr" | "mvr";
      const msgs = alertMessages[type];
      const msg = msgs[Math.floor(Math.random() * msgs.length)];
      const deviceId = deviceIds[Math.floor(Math.random() * deviceIds.length)];

      addAlert({
        id: `live-alert-${alertCounter}`,
        deviceType: type,
        deviceId,
        deviceSerial: `${type === "mac-mini" ? "MM" : type === "dvr" ? "DVR" : "MVR"}-${String(alertCounter).padStart(4, "0")}`,
        clientName: "Live Monitor",
        category: msg.category,
        severity: msg.severity,
        title: msg.title,
        message: msg.message,
        timestamp: new Date().toISOString(),
        resolved: false,
        acknowledged: false,
      });
    }, 30000 + Math.random() * 15000);

    return () => clearInterval(interval);
  }, [deviceIds, addAlert]);
}
