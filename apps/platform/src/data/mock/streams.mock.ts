export interface Stream {
  id: string;
  macMiniId: string;
  name: string;
  url: string;
  status: "ok" | "error" | "degraded";
  latency: number;
  bitrate: string;
  packetLoss: number;
  resolution: string;
  fps: number;
}

export function generateStreams(macMiniId: string): Stream[] {
  return Array.from({ length: 4 }, (_, i) => ({
    id: `stream-${macMiniId}-${i + 1}`,
    macMiniId,
    name: `RTSP Stream ${i + 1}`,
    url: `rtsp://10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}:554/stream${i + 1}`,
    status: (["ok", "ok", "ok", "degraded"] as const)[Math.floor(Math.random() * 4)],
    latency: 10 + Math.floor(Math.random() * 90),
    bitrate: `${(2 + Math.random() * 6).toFixed(1)} Mbps`,
    packetLoss: Math.random() * 2,
    resolution: "1920x1080",
    fps: 25,
  }));
}
