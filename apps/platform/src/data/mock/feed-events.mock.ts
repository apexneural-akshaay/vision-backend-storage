export type EventSeverity = "info" | "warning" | "critical";

export type PipelineType = "ppe" | "fire" | "defect" | "vehicle" | "access";

export type DetectionType =
  // PPE
  | "ppe_violation"
  | "missing_helmet"
  | "missing_bag"
  | "missing_vest"
  // Fire & Smoke
  | "fire_detected"
  | "smoke_detected"
  // Surface Defect
  | "surface_crack"
  | "surface_corrosion"
  // Vehicle / Forklift
  | "forklift_proximity"
  | "vehicle_speeding"
  // Access Control
  | "unauthorized_access"
  | "intrusion"
  | "tailgating";

export interface BoundingBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface FeedEvent {
  id: string;
  cameraId: string;
  type: DetectionType;
  pipeline: PipelineType;
  label: string;
  severity: EventSeverity;
  confidence: number;
  timestamp: string;
  boundingBox: BoundingBox;
  acknowledged: boolean;
}

const detectionLabels: Record<DetectionType, string> = {
  ppe_violation:      "PPE Violation",
  missing_helmet:     "Missing Helmet",
  missing_bag:        "Missing Safety Bag",
  missing_vest:       "Missing Safety Vest",
  fire_detected:      "Fire Detected",
  smoke_detected:     "Smoke Detected",
  surface_crack:      "Surface Crack",
  surface_corrosion:  "Surface Corrosion",
  forklift_proximity: "Forklift Proximity Alert",
  vehicle_speeding:   "Vehicle Speeding",
  unauthorized_access:"Unauthorized Access",
  intrusion:          "Zone Intrusion",
  tailgating:         "Tailgating Detected",
};

const severityMap: Record<DetectionType, EventSeverity> = {
  ppe_violation:      "critical",
  missing_helmet:     "warning",
  missing_bag:        "warning",
  missing_vest:       "warning",
  fire_detected:      "critical",
  smoke_detected:     "critical",
  surface_crack:      "warning",
  surface_corrosion:  "warning",
  forklift_proximity: "critical",
  vehicle_speeding:   "warning",
  unauthorized_access:"critical",
  intrusion:          "critical",
  tailgating:         "warning",
};

export const pipelineMap: Record<DetectionType, PipelineType> = {
  ppe_violation:      "ppe",
  missing_helmet:     "ppe",
  missing_bag:        "ppe",
  missing_vest:       "ppe",
  fire_detected:      "fire",
  smoke_detected:     "fire",
  surface_crack:      "defect",
  surface_corrosion:  "defect",
  forklift_proximity: "vehicle",
  vehicle_speeding:   "vehicle",
  unauthorized_access:"access",
  intrusion:          "access",
  tailgating:         "access",
};

// Weighted pool — PPE ~45%, Fire ~15%, Defect ~15%, Vehicle ~13%, Access ~12%
const weightedTypes: DetectionType[] = [
  "missing_helmet", "missing_helmet", "missing_helmet",
  "missing_bag", "missing_bag",
  "ppe_violation", "ppe_violation",
  "missing_vest",
  "fire_detected", "smoke_detected", "smoke_detected",
  "surface_crack", "surface_crack", "surface_corrosion",
  "forklift_proximity", "forklift_proximity", "vehicle_speeding",
  "unauthorized_access", "intrusion", "tailgating",
];

function randomBox(): BoundingBox {
  return {
    x: 5 + Math.random() * 60,
    y: 5 + Math.random() * 50,
    w: 8 + Math.random() * 18,
    h: 12 + Math.random() * 30,
  };
}

export function generateFeedEvents(cameraId: string): FeedEvent[] {
  const count = 5 + Math.floor(Math.random() * 8);
  return Array.from({ length: count }, (_, i) => {
    const type = weightedTypes[Math.floor(Math.random() * weightedTypes.length)];
    return {
      id: `evt-${cameraId}-${i + 1}`,
      cameraId,
      type,
      pipeline: pipelineMap[type],
      label: detectionLabels[type],
      severity: severityMap[type],
      confidence: 70 + Math.floor(Math.random() * 28),
      timestamp: new Date(Date.now() - Math.floor(Math.random() * 14400000)).toISOString(),
      boundingBox: randomBox(),
      acknowledged: Math.random() > 0.6,
    };
  }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export function createRandomEvent(cameraId: string, index: number): FeedEvent {
  const type = weightedTypes[Math.floor(Math.random() * weightedTypes.length)];
  return {
    id: `evt-${cameraId}-live-${Date.now()}-${index}`,
    cameraId,
    type,
    pipeline: pipelineMap[type],
    label: detectionLabels[type],
    severity: severityMap[type],
    confidence: 70 + Math.floor(Math.random() * 28),
    timestamp: new Date().toISOString(),
    boundingBox: randomBox(),
    acknowledged: false,
  };
}

/* Pre-generated recent events across multiple cameras for the dashboard */
const cameraIds = [
  "cam-mm-branch-client-1-1-1-1", "cam-mm-branch-client-1-1-1-3",
  "cam-mm-branch-client-2-2-1-5", "cam-mm-branch-client-3-3-1-2",
  "cam-mm-branch-client-1-1-2-8", "cam-mm-branch-client-4-4-1-1",
  "cam-mm-branch-client-5-5-1-4", "cam-mm-branch-client-2-2-2-6",
];

export const mockRecentEvents: FeedEvent[] = Array.from({ length: 60 }, (_, i) => {
  const camId = cameraIds[i % cameraIds.length];
  const type = weightedTypes[Math.floor(Math.random() * weightedTypes.length)];
  return {
    id: `recent-evt-${i + 1}`,
    cameraId: camId,
    type,
    pipeline: pipelineMap[type],
    label: detectionLabels[type],
    severity: severityMap[type],
    confidence: 72 + Math.floor(Math.random() * 26),
    timestamp: new Date(Date.now() - i * 180000 - Math.floor(Math.random() * 60000)).toISOString(),
    boundingBox: randomBox(),
    acknowledged: Math.random() > 0.5,
  };
}).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

export { detectionLabels, severityMap };
