import { mockClients } from "./clients.mock";
import { mockBranches } from "./branches.mock";

export interface Device {
  id: string;
  serial: string;
  clientName: string;
  clientId: string;
  branchName: string;
  branchId: string;
  location: string;
  os: string;
  cpu: number;
  ram: number;
  gpu: number;
  disk: number;
  cameraCount: number;
  status: "online" | "offline" | "degraded";
  lastHeartbeat: string;
}

export const mockDevices: Device[] = mockBranches.slice(0, 40).flatMap((branch, bi) =>
  [1, 2].map((n) => ({
    id: `dev-${branch.id}-${n}`,
    serial: `MM-${String(bi * 2 + n).padStart(4, "0")}`,
    clientName: mockClients.find((c) => c.id === branch.clientId)?.name || "Unknown",
    clientId: branch.clientId,
    branchName: branch.name,
    branchId: branch.id,
    location: branch.city,
    os: "macOS 14.2.1",
    cpu: 15 + Math.floor(Math.random() * 65),
    ram: 25 + Math.floor(Math.random() * 55),
    gpu: 10 + Math.floor(Math.random() * 75),
    disk: 35 + Math.floor(Math.random() * 45),
    cameraCount: 16,
    status: (["online", "online", "online", "degraded", "offline"] as const)[Math.floor(Math.random() * 5)],
    lastHeartbeat: new Date(Date.now() - Math.floor(Math.random() * 300000)).toISOString(),
  })),
);
