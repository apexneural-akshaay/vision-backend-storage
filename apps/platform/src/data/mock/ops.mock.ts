export interface Incident {
  id: string;
  title: string;
  severity: "info" | "warning" | "critical";
  deviceSerial: string;
  clientName: string;
  status: "open" | "resolved";
  timestamp: string;
  message: string;
}

export interface DeploymentJob {
  id: string;
  type: string;
  target: string;
  status: "queued" | "running" | "complete" | "failed" | "cancelled";
  progress: number;
  startedAt: string;
  eta?: string;
}

export const mockIncidents: Incident[] = [
  { id: "inc-1", title: "PPE detection pipeline OOM crash", severity: "critical", deviceSerial: "MM-0001", clientName: "ArmorBuild Construction", status: "open", timestamp: new Date(Date.now() - 600000).toISOString(), message: "YOLOv8-PPE-v3.1 exited with code 137 — out of memory on Hard Hat Zone A feed" },
  { id: "inc-2", title: "Hard hat camera feed offline", severity: "critical", deviceSerial: "MM-0004", clientName: "SteelForge Industries", status: "open", timestamp: new Date(Date.now() - 1200000).toISOString(), message: "CAM-07 (Welding Area) offline for 15 minutes — PPE compliance blind spot" },
  { id: "inc-3", title: "PPE model inference latency spike", severity: "warning", deviceSerial: "MM-0008", clientName: "ChemPro Solutions", status: "open", timestamp: new Date(Date.now() - 1800000).toISOString(), message: "YOLOv8-FullPPE inference latency increased from 14ms to 92ms on Chemical Handling Bay" },
  { id: "inc-4", title: "Disk space critical — PPE event log", severity: "critical", deviceSerial: "MM-0012", clientName: "PetroShield Refinery", status: "open", timestamp: new Date(Date.now() - 2400000).toISOString(), message: "Disk at 95% — PPE violation recordings may fail on Refinery Block A" },
  { id: "inc-5", title: "PPE pipeline packet loss", severity: "warning", deviceSerial: "MM-0015", clientName: "MineCore Operations", status: "resolved", timestamp: new Date(Date.now() - 3600000).toISOString(), message: "Packet loss at 6% on Shaft 3 RTSP feeds — reduced hard hat detection accuracy" },
  { id: "inc-6", title: "Device offline — PPE zone unmonitored", severity: "critical", deviceSerial: "MM-0022", clientName: "AutoAssembly Systems", status: "open", timestamp: new Date(Date.now() - 4200000).toISOString(), message: "No heartbeat for 10 minutes — Assembly Bay PPE compliance not being enforced" },
  { id: "inc-7", title: "PPE model version mismatch", severity: "info", deviceSerial: "MM-0030", clientName: "PharmaSafe Labs", status: "resolved", timestamp: new Date(Date.now() - 5400000).toISOString(), message: "Running YOLOv8-PPE-v2.9 instead of expected v3.1 — gloves detection accuracy may differ" },
  { id: "inc-8", title: "GPU temperature warning — PPE inference", severity: "warning", deviceSerial: "MM-0035", clientName: "PortLogix Terminals", status: "resolved", timestamp: new Date(Date.now() - 7200000).toISOString(), message: "GPU at 88°C during full-PPE inference on Terminal Gate cameras" },
  { id: "inc-9", title: "RTSP reconnection failed — PPE zone", severity: "critical", deviceSerial: "MM-0041", clientName: "PowerGrid Utilities", status: "open", timestamp: new Date(Date.now() - 9000000).toISOString(), message: "Boiler Room RTSP stream failed to reconnect after 3 attempts — PPE monitoring halted" },
  { id: "inc-10", title: "PPE compliance model update failed", severity: "warning", deviceSerial: "MM-0048", clientName: "FoodGuard Processing", status: "open", timestamp: new Date(Date.now() - 10800000).toISOString(), message: "YOLOv8-PPE-v3.1 update failed with exit code 1 — still running v2.9" },
];

export const mockJobs: DeploymentJob[] = [
  { id: "job-1", type: "PPE Model Deploy", target: "ArmorBuild Construction — All Sites", status: "running", progress: 68, startedAt: new Date(Date.now() - 1200000).toISOString(), eta: "5 min" },
  { id: "job-2", type: "YOLOv8-PPE-v3.1 Update", target: "MM-0008", status: "running", progress: 42, startedAt: new Date(Date.now() - 600000).toISOString(), eta: "12 min" },
  { id: "job-3", type: "Hard Hat Model Deploy", target: "SteelForge Industries — Plant B", status: "queued", progress: 0, startedAt: new Date(Date.now() - 300000).toISOString() },
  { id: "job-4", type: "PPE Pipeline Deploy", target: "ChemPro Solutions", status: "running", progress: 85, startedAt: new Date(Date.now() - 1800000).toISOString(), eta: "2 min" },
  { id: "job-5", type: "PPE App Update", target: "PetroShield — All Devices", status: "complete", progress: 100, startedAt: new Date(Date.now() - 3600000).toISOString() },
  { id: "job-6", type: "Vest Detection Model", target: "MineCore Operations — Site 1", status: "failed", progress: 34, startedAt: new Date(Date.now() - 2400000).toISOString() },
  { id: "job-7", type: "Config Push — PPE Thresholds", target: "AutoAssembly Systems", status: "running", progress: 55, startedAt: new Date(Date.now() - 900000).toISOString(), eta: "8 min" },
  { id: "job-8", type: "Gloves Model Deploy", target: "PharmaSafe Labs — Plant 2", status: "queued", progress: 0, startedAt: new Date(Date.now() - 120000).toISOString() },
  { id: "job-9", type: "YOLOv8-PPE Batch Update", target: "MM-0030 to MM-0035", status: "complete", progress: 100, startedAt: new Date(Date.now() - 7200000).toISOString() },
  { id: "job-10", type: "PPE Pipeline Deploy", target: "PowerGrid Utilities", status: "cancelled", progress: 22, startedAt: new Date(Date.now() - 5400000).toISOString() },
  { id: "job-11", type: "FullPPE Model Deploy", target: "FoodGuard Processing", status: "running", progress: 91, startedAt: new Date(Date.now() - 2700000).toISOString(), eta: "1 min" },
  { id: "job-12", type: "Config Push — Alert Thresholds", target: "WarehouseX Logistics — All Branches", status: "queued", progress: 0, startedAt: new Date(Date.now() - 60000).toISOString() },
];
