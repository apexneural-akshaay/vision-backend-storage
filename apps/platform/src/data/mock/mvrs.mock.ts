export interface MVRChannel {
  channelNumber: number;
  label: string;
  position: "front" | "rear" | "driver" | "left" | "right" | "interior";
  status: "live" | "offline" | "no-signal";
  resolution: string;
  fps: number;
  bitrate: string;
  rtspUrl: string;
  lastFrame: string;
  nightVision: boolean;
}

export interface MVRGps {
  lat: number;
  lng: number;
  speed: number;        // km/h
  heading: number;      // degrees
  altitude: number;
  accuracy: number;     // meters
  lastUpdated: string;
  geofenceStatus: "inside" | "outside";
  geofenceName: string;
}

export interface MVR {
  id: string;
  macMiniId: string;
  brand: string;
  model: string;
  vehicleId: string;
  simNumber: string;
  imei: string;
  firmware: string;
  channelCount: number;
  connectionType: "4G" | "WiFi" | "Ethernet";
  signalStrength: number;  // 0-100
  status: "online" | "offline" | "moving" | "parked" | "no-signal";
  gps: MVRGps;
  sdTotal: number;      // GB
  sdUsed: number;       // GB
  sdHealth: "healthy" | "warning" | "failed";
  channels: MVRChannel[];
  lastSeen: string;
}

const mvrBrands = [
  { brand: "Streamax", models: ["C6-LITE", "C6-PRO", "M1N"] },
  { brand: "Howen", models: ["HW-MR04", "HW-MR08"] },
  { brand: "Dahua", models: ["MNVR-4104", "MNVR-4108"] },
];

const positions: MVRChannel["position"][] = ["front", "rear", "driver", "left", "right", "interior"];

const geofenceNames = [
  "Depot Zone A", "Warehouse District", "Service Route 1", "Restricted Zone",
  "Downtown Area", "Highway Corridor", "Industrial Park", "Residential Zone",
];

/* Indian city coordinates for GPS simulation */
const cityGPS: { lat: number; lng: number }[] = [
  { lat: 19.076, lng: 72.878 },   // Mumbai
  { lat: 28.614, lng: 77.209 },   // Delhi
  { lat: 12.972, lng: 77.595 },   // Bangalore
  { lat: 17.385, lng: 78.487 },   // Hyderabad
  { lat: 13.083, lng: 80.271 },   // Chennai
  { lat: 18.520, lng: 73.857 },   // Pune
  { lat: 22.573, lng: 88.364 },   // Kolkata
  { lat: 23.023, lng: 72.571 },   // Ahmedabad
];

function generateMVRChannels(mvrId: string, count: number, ip: string): MVRChannel[] {
  return Array.from({ length: count }, (_, i) => {
    const isLive = Math.random() > 0.15;
    return {
      channelNumber: i + 1,
      label: `${positions[i % positions.length].charAt(0).toUpperCase() + positions[i % positions.length].slice(1)} Camera`,
      position: positions[i % positions.length],
      status: isLive ? "live" : "offline",
      resolution: i < 2 ? "1920x1080" : "1280x720",
      fps: isLive ? (15 + Math.floor(Math.random() * 10)) : 0,
      bitrate: isLive ? `${(1 + Math.random() * 3).toFixed(1)} Mbps` : "0 Mbps",
      rtspUrl: `rtsp://${ip}:554/ch${i + 1}/main`,
      lastFrame: isLive
        ? new Date(Date.now() - Math.floor(Math.random() * 5000)).toISOString()
        : new Date(Date.now() - Math.floor(Math.random() * 3600000)).toISOString(),
      nightVision: Math.random() > 0.4,
    };
  });
}

export function generateMVRs(macMiniId: string): MVR[] {
  // 40% chance of 1 MVR, 20% chance of 2, 40% chance of 0
  const rand = Math.random();
  const count = rand > 0.6 ? 1 : rand > 0.4 ? 2 : 0;
  if (count === 0) return [];

  return Array.from({ length: count }, (_, i) => {
    const brandInfo = mvrBrands[Math.floor(Math.random() * mvrBrands.length)];
    const model = brandInfo.models[Math.floor(Math.random() * brandInfo.models.length)];
    const channelCount = [4, 6, 8][Math.floor(Math.random() * 3)];
    const ip = `10.4g.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    const gpsBase = cityGPS[Math.floor(Math.random() * cityGPS.length)];
    const sdTotal = [128, 256, 512][Math.floor(Math.random() * 3)];
    const isMoving = Math.random() > 0.4;
    const speed = isMoving ? 20 + Math.floor(Math.random() * 60) : 0;

    return {
      id: `mvr-${macMiniId}-${i + 1}`,
      macMiniId,
      brand: brandInfo.brand,
      model,
      vehicleId: `VH-${String(Math.floor(1000 + Math.random() * 9000))}`,
      simNumber: `+91 ${String(Math.floor(7000000000 + Math.random() * 3000000000))}`,
      imei: String(Math.floor(100000000000000 + Math.random() * 900000000000000)),
      firmware: `v${Math.floor(Math.random() * 2) + 2}.${Math.floor(Math.random() * 9)}.${Math.floor(Math.random() * 10)}`,
      channelCount,
      connectionType: Math.random() > 0.3 ? "4G" : Math.random() > 0.5 ? "WiFi" : "Ethernet",
      signalStrength: 30 + Math.floor(Math.random() * 65),
      status: isMoving ? "moving" : Math.random() > 0.15 ? "parked" : "offline",
      gps: {
        lat: gpsBase.lat + (Math.random() - 0.5) * 0.1,
        lng: gpsBase.lng + (Math.random() - 0.5) * 0.1,
        speed,
        heading: Math.floor(Math.random() * 360),
        altitude: 10 + Math.floor(Math.random() * 50),
        accuracy: 3 + Math.floor(Math.random() * 12),
        lastUpdated: new Date(Date.now() - Math.floor(Math.random() * 10000)).toISOString(),
        geofenceStatus: Math.random() > 0.2 ? "inside" : "outside",
        geofenceName: geofenceNames[Math.floor(Math.random() * geofenceNames.length)],
      },
      sdTotal,
      sdUsed: Math.floor(sdTotal * (0.2 + Math.random() * 0.6)),
      sdHealth: Math.random() > 0.85 ? "warning" : "healthy",
      channels: generateMVRChannels(`mvr-${macMiniId}-${i + 1}`, channelCount, ip),
      lastSeen: new Date(Date.now() - Math.floor(Math.random() * 30000)).toISOString(),
    };
  });
}
