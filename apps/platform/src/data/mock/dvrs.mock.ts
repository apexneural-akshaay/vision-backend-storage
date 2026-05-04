export interface DVRChannel {
  channelNumber: number;
  label: string;
  status: "live" | "offline" | "no-signal" | "blocked";
  resolution: string;
  fps: number;
  bitrate: string;
  rtspUrl: string;
  lastFrame: string;
  recordingEnabled: boolean;
}

export interface DVR {
  id: string;
  macMiniId: string;
  brand: string;
  model: string;
  ip: string;
  port: number;
  firmware: string;
  channelCount: number;
  connectionType: "LAN" | "WAN";
  connectionStatus: "connected" | "disconnected" | "degraded";
  hddTotal: number;      // GB
  hddUsed: number;       // GB
  hddHealth: "healthy" | "warning" | "failed";
  recordingStatus: "recording" | "stopped" | "error";
  retentionDays: number;
  channels: DVRChannel[];
  lastSeen: string;
}

const brands = [
  { brand: "Hikvision", models: ["DS-7608NI-K2", "DS-7616NI-K2", "DS-7632NI-K2"] },
  { brand: "Dahua", models: ["NVR4208-8P", "NVR4216-16P", "NVR4232-16P"] },
  { brand: "Axis", models: ["S1116", "S1132"] },
  { brand: "Bosch", models: ["DIVAR-3000", "DIVAR-5000"] },
];

const channelLabels = [
  "Main Entrance", "Rear Exit", "Parking Lot A", "Parking Lot B", "Loading Dock",
  "Lobby", "Corridor 1F", "Corridor 2F", "Stairwell A", "Stairwell B",
  "Server Room", "Warehouse", "Gate A", "Gate B", "Rooftop",
  "Cafeteria", "Reception", "Office Floor", "Assembly Area", "Storage Room",
  "Emergency Exit 1", "Emergency Exit 2", "Elevator Hall", "Break Room",
  "Perimeter North", "Perimeter South", "Perimeter East", "Perimeter West",
  "Conference Room", "IT Room", "Generator Room", "Utility Area",
];

function generateChannels(dvrId: string, count: number, ip: string): DVRChannel[] {
  return Array.from({ length: count }, (_, i) => {
    const isLive = Math.random() > 0.1;
    const status: DVRChannel["status"] = isLive ? "live" : Math.random() > 0.5 ? "offline" : "no-signal";
    return {
      channelNumber: i + 1,
      label: channelLabels[i % channelLabels.length],
      status,
      resolution: i % 4 === 0 ? "2560x1440" : "1920x1080",
      fps: status === "live" ? (25 + Math.floor(Math.random() * 6)) : 0,
      bitrate: status === "live" ? `${(2 + Math.random() * 5).toFixed(1)} Mbps` : "0 Mbps",
      rtspUrl: `rtsp://${ip}:554/ch${i + 1}/main`,
      lastFrame: status === "live"
        ? new Date(Date.now() - Math.floor(Math.random() * 5000)).toISOString()
        : new Date(Date.now() - Math.floor(Math.random() * 3600000)).toISOString(),
      recordingEnabled: Math.random() > 0.15,
    };
  });
}

export function generateDVRs(macMiniId: string): DVR[] {
  const count = Math.random() > 0.3 ? 2 : 1;
  return Array.from({ length: count }, (_, i) => {
    const brandInfo = brands[Math.floor(Math.random() * brands.length)];
    const model = brandInfo.models[Math.floor(Math.random() * brandInfo.models.length)];
    const channelCount = [8, 16, 16, 32][Math.floor(Math.random() * 4)];
    const ip = `192.168.${1 + Math.floor(Math.random() * 10)}.${100 + i}`;
    const hddTotal = [2000, 4000, 8000][Math.floor(Math.random() * 3)];
    const hddUsed = Math.floor(hddTotal * (0.3 + Math.random() * 0.55));

    return {
      id: `dvr-${macMiniId}-${i + 1}`,
      macMiniId,
      brand: brandInfo.brand,
      model,
      ip,
      port: 554,
      firmware: `v${Math.floor(Math.random() * 3) + 4}.${Math.floor(Math.random() * 9)}.${Math.floor(Math.random() * 20)}`,
      channelCount,
      connectionType: Math.random() > 0.2 ? "LAN" : "WAN",
      connectionStatus: Math.random() > 0.1 ? "connected" : Math.random() > 0.5 ? "degraded" : "disconnected",
      hddTotal,
      hddUsed,
      hddHealth: Math.random() > 0.9 ? "warning" : "healthy",
      recordingStatus: Math.random() > 0.05 ? "recording" : "stopped",
      retentionDays: [7, 14, 30, 60][Math.floor(Math.random() * 4)],
      channels: generateChannels(`dvr-${macMiniId}-${i + 1}`, channelCount, ip),
      lastSeen: new Date(Date.now() - Math.floor(Math.random() * 30000)).toISOString(),
    };
  });
}
