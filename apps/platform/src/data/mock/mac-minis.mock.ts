export interface MacMini {
  id: string;
  branchId: string;
  clientId: string;
  serial: string;
  status: "online" | "offline" | "degraded";
  os: string;
  ip: string;
  cpu: number;
  ram: number;
  disk: number;
  gpu: number;
  cameraCount: number;
  liveCameras: number;
  appVersion: string;
  lastHeartbeat: string;
  uptime: string;
  cpuModel: string;
  ramTotal: string;
  diskTotal: string;
  gpuModel: string;
}

export function generateMacMinis(branchId: string, clientId: string): MacMini[] {
  return [1, 2].map((n) => ({
    id: `mm-${branchId}-${n}`,
    branchId,
    clientId,
    serial: `MM-${branchId.replace("branch-", "").toUpperCase()}-${String(n).padStart(3, "0")}`,
    status: (["online", "online", "degraded"] as const)[Math.floor(Math.random() * 3)],
    os: "macOS 14.2.1",
    ip: `10.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    cpu: 20 + Math.floor(Math.random() * 60),
    ram: 30 + Math.floor(Math.random() * 50),
    disk: 40 + Math.floor(Math.random() * 40),
    gpu: 15 + Math.floor(Math.random() * 70),
    cameraCount: 16,
    liveCameras: 12 + Math.floor(Math.random() * 4),
    appVersion: "2.4.1",
    lastHeartbeat: new Date(Date.now() - Math.floor(Math.random() * 60000)).toISOString(),
    uptime: `${Math.floor(Math.random() * 30)}d ${Math.floor(Math.random() * 24)}h`,
    cpuModel: "Apple M2 Pro",
    ramTotal: "32 GB",
    diskTotal: "512 GB SSD",
    gpuModel: "Apple M2 Pro GPU (19-core)",
  }));
}
