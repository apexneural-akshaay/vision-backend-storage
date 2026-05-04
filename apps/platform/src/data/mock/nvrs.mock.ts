export interface NVRChannel {
  channelNumber: number;
  label: string;
  status: "live" | "offline" | "no-signal";
  resolution: string;
  fps: number;
  bitrate: string;
  rtspUrl: string;
  lastFrame: string;
  nightVision: boolean;
  recordingEnabled: boolean;
  poe: boolean;
}

export interface NVR {
  id: string;
  macMiniId: string;
  brand: string;
  model: string;
  deviceId: string;
  ip: string;
  port: number;
  mac: string;
  firmware: string;
  channelCount: number;
  connectionType: "PoE" | "Ethernet" | "WiFi";
  status: "online" | "offline" | "degraded";
  hddTotal: number;   // TB
  hddUsed: number;    // TB
  hddHealth: "healthy" | "warning" | "failed";
  retentionDays: number;
  recordingStatus: "recording" | "paused" | "stopped";
  bandwidthIn: number;   // Mbps
  bandwidthOut: number;  // Mbps
  channels: NVRChannel[];
  lastSeen: string;
}

const nvrBrands = [
  { brand: "Hikvision", models: ["DS-7616NI-K2", "DS-7608NI-K2/8P", "DS-7732NI-K4"] },
  { brand: "Dahua", models: ["NVR4116-8P-I", "NVR4208-8P-AI", "NVR5232-16P-I"] },
  { brand: "Axis", models: ["S3008", "S1132", "S1116"] },
  { brand: "Hanwha", models: ["QRN-1610S", "QRN-830S", "XRN-3010A"] },
];

const channelLabels = [
  "Hard Hat Zone A", "Hard Hat Zone B", "High Visibility Zone", "Chemical Handling Bay",
  "Loading Dock", "Assembly Floor", "Welding Area", "Machine Shop",
  "Storage Yard", "Hazmat Zone", "Production Floor", "Quality Control",
  "Maintenance Bay", "Boiler Room", "Forklift Area", "Entry Checkpoint",
  "Perimeter North", "Perimeter South", "Emergency Exit 1", "Emergency Exit 2",
  "Generator Room", "Utility Area", "Safety Office", "Break Room",
  "Stairwell A", "Stairwell B", "Corridor 1F", "Corridor 2F",
  "Roof Access", "Substation",  "Pump Room", "Compressor Bay",
];

function randomMac(): string {
  return Array.from({ length: 6 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, "0").toUpperCase()).join(":");
}

function generateNVRChannels(nvrId: string, count: number, ip: string): NVRChannel[] {
  return Array.from({ length: count }, (_, i) => {
    const isLive = Math.random() > 0.12;
    return {
      channelNumber: i + 1,
      label: channelLabels[i % channelLabels.length],
      status: isLive ? "live" : (Math.random() > 0.5 ? "offline" : "no-signal"),
      resolution: i < 4 ? "3840x2160" : i < 10 ? "1920x1080" : "1280x720",
      fps: isLive ? (20 + Math.floor(Math.random() * 10)) : 0,
      bitrate: isLive ? `${(2 + Math.random() * 6).toFixed(1)} Mbps` : "0 Mbps",
      rtspUrl: `rtsp://${ip}:554/Streaming/Channels/${(i + 1) * 101}`,
      lastFrame: isLive
        ? new Date(Date.now() - Math.floor(Math.random() * 3000)).toISOString()
        : new Date(Date.now() - Math.floor(Math.random() * 3600000)).toISOString(),
      nightVision: Math.random() > 0.35,
      recordingEnabled: Math.random() > 0.1,
      poe: Math.random() > 0.2,
    };
  });
}

export function generateNVRs(macMiniId: string): NVR[] {
  // 50% chance of 1 NVR, 30% chance of 2, 20% chance of 0
  const rand = Math.random();
  const count = rand > 0.5 ? 1 : rand > 0.2 ? 2 : 0;
  if (count === 0) return [];

  return Array.from({ length: count }, (_, i) => {
    const brandInfo = nvrBrands[Math.floor(Math.random() * nvrBrands.length)];
    const model = brandInfo.models[Math.floor(Math.random() * brandInfo.models.length)];
    const channelCount = [8, 16, 32][Math.floor(Math.random() * 3)];
    const ip = `192.168.${10 + Math.floor(Math.random() * 10)}.${50 + Math.floor(Math.random() * 50)}`;
    const hddTotal = [4, 8, 16][Math.floor(Math.random() * 3)];

    return {
      id: `nvr-${macMiniId}-${i + 1}`,
      macMiniId,
      brand: brandInfo.brand,
      model,
      deviceId: `NVR-${String(Math.floor(100 + Math.random() * 900))}`,
      ip,
      port: 8000 + Math.floor(Math.random() * 100),
      mac: randomMac(),
      firmware: `v${Math.floor(Math.random() * 2) + 3}.${Math.floor(Math.random() * 9)}.${Math.floor(Math.random() * 10)}`,
      channelCount,
      connectionType: (["PoE", "Ethernet", "PoE"] as const)[Math.floor(Math.random() * 3)],
      status: (["online", "online", "online", "degraded", "offline"] as const)[Math.floor(Math.random() * 5)],
      hddTotal,
      hddUsed: parseFloat((hddTotal * (0.2 + Math.random() * 0.6)).toFixed(1)),
      hddHealth: Math.random() > 0.85 ? "warning" : "healthy",
      retentionDays: [7, 14, 30, 60][Math.floor(Math.random() * 4)],
      recordingStatus: (["recording", "recording", "recording", "paused", "stopped"] as const)[Math.floor(Math.random() * 5)],
      bandwidthIn: parseFloat((20 + Math.random() * 60).toFixed(1)),
      bandwidthOut: parseFloat((5 + Math.random() * 15).toFixed(1)),
      channels: generateNVRChannels(`nvr-${macMiniId}-${i + 1}`, channelCount, ip),
      lastSeen: new Date(Date.now() - Math.floor(Math.random() * 30000)).toISOString(),
    };
  });
}
