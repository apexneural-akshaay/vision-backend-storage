export interface Camera {
  id: string;
  macMiniId: string;
  label: string;
  status: "live" | "offline";
  resolution: string;
  fps: number;
  lastSeen: string;
  zone: string;
  pipelineModel: string;
  detectionTypes: string[];
  codec: string;
}

const zones = [
  "Hard Hat Zone A", "Hard Hat Zone B", "High Visibility Zone", "Chemical Handling Bay",
  "Loading Dock", "Assembly Floor", "Welding Area", "Machine Shop",
  "Storage Yard", "Hazmat Zone", "Production Floor", "Quality Control",
  "Maintenance Bay", "Boiler Room", "Forklift Area", "Entry Checkpoint",
];

const pipelineModels = [
  "YOLOv8-PPE-v3.1", "YOLOv8-HardHat-v2.4", "YOLOv8-Vest-v2.1",
  "YOLOv8-Gloves-v1.8", "EfficientDet-PPE-v2.0", "YOLOv8-FullPPE-v3.0",
];

const detectionTypeOptions = [
  ["ppe_violation", "missing_helmet"],
  ["missing_helmet"],
  ["ppe_violation", "missing_helmet", "missing_bag"],
  ["ppe_violation"],
  ["missing_helmet", "missing_bag"],
  ["ppe_violation", "missing_helmet"],
  ["ppe_violation", "missing_bag"],
  ["missing_helmet"],
  ["ppe_violation", "missing_helmet", "missing_bag"],
  ["ppe_violation", "missing_helmet"],
  ["missing_bag", "ppe_violation"],
  ["ppe_violation", "missing_helmet", "missing_bag"],
  ["ppe_violation", "missing_helmet"],
  ["missing_helmet"],
  ["ppe_violation", "missing_bag"],
  ["ppe_violation", "missing_helmet"],
];

const pipelineNames = [
  ["PPE Compliance", "Hard Hat Monitor"],
  ["Hard Hat Detection", "PPE Compliance"],
  ["PPE Compliance", "Vest Detection", "Safety Monitor"],
  ["PPE Compliance"],
  ["Hard Hat Monitor", "Vest Detection"],
  ["PPE Compliance", "Hard Hat Monitor"],
  ["PPE Compliance", "Gloves Detection"],
  ["Hard Hat Detection"],
  ["PPE Compliance", "Full-Body PPE", "Safety Monitor"],
  ["PPE Compliance", "Hard Hat Monitor"],
  ["Gloves Detection", "PPE Compliance"],
  ["PPE Compliance", "Hard Hat Monitor", "Vest Detection"],
  ["PPE Compliance", "Hard Hat Detection"],
  ["Hard Hat Monitor"],
  ["PPE Compliance", "Vest Detection"],
  ["PPE Compliance", "Hard Hat Monitor"],
];

export function generateCameras(macMiniId: string): Camera[] {
  return Array.from({ length: 16 }, (_, i) => ({
    id: `cam-${macMiniId}-${i + 1}`,
    macMiniId,
    label: `CAM-${String(i + 1).padStart(2, "0")}`,
    status: Math.random() > 0.12 ? "live" : "offline",
    resolution: "1920x1080",
    fps: i % 3 === 0 ? 30 : 25,
    lastSeen: new Date(Date.now() - Math.floor(Math.random() * 120000)).toISOString(),
    zone: zones[i % zones.length],
    pipelineModel: pipelineModels[i % pipelineModels.length],
    detectionTypes: detectionTypeOptions[i % detectionTypeOptions.length],
    codec: i % 4 === 0 ? "H.265" : "H.264",
  }));
}

export { pipelineNames };
