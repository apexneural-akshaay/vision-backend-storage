export interface PipelineNodeSummary {
  type: string;
  label: string;
  category: string;
}

export interface Pipeline {
  id: string;
  name: string;
  description: string;
  nodeCount: number;
  status: "draft" | "active" | "paused" | "error";
  deployTargets: number;
  createdBy: string;
  lastModified: string;
  model: string;
  modelVersion: string;
  flagged: boolean;
  deployedTo: string[];
  nodes: PipelineNodeSummary[];
}

export const mockPipelines: Pipeline[] = [
  {
    id: "pipe-1", name: "People Counter Pipeline", description: "Count people entering/exiting with alerts",
    nodeCount: 8, status: "active", deployTargets: 42, createdBy: "ML Engineer",
    lastModified: new Date(Date.now() - 86400000).toISOString(),
    model: "YOLOv8n-People", modelVersion: "v2.4", flagged: false,
    deployedTo: ["Branch Mumbai HQ", "Branch Delhi Office"],
    nodes: [
      { type: "stream_input", label: "Camera Feed", category: "Triggers" },
      { type: "object_detect", label: "Person Detect", category: "Detection" },
      { type: "track", label: "Tracker", category: "Tracking" },
      { type: "count", label: "Counter", category: "Tracking" },
      { type: "filter_confidence", label: "Min 60%", category: "Filters" },
      { type: "threshold", label: "Crowd Threshold", category: "Conditions" },
      { type: "send_alert", label: "Ops Alert", category: "Actions" },
      { type: "store_data", label: "Save Counts", category: "Actions" },
    ],
  },
  {
    id: "pipe-2", name: "Intruder Alert System", description: "Perimeter monitoring with instant notifications",
    nodeCount: 12, status: "active", deployTargets: 28, createdBy: "Security Lead",
    lastModified: new Date(Date.now() - 172800000).toISOString(),
    model: "YOLOv8m-Security", modelVersion: "v3.1", flagged: false,
    deployedTo: ["Branch Nagpur Warehouse", "Branch Pune Factory"],
    nodes: [
      { type: "stream_input", label: "Perimeter Cam", category: "Triggers" },
      { type: "object_detect", label: "Person Detect", category: "Detection" },
      { type: "filter_zone", label: "Restricted Zone", category: "Filters" },
      { type: "track", label: "Tracker", category: "Tracking" },
      { type: "dwell_time", label: "Loiter Check", category: "Tracking" },
      { type: "threshold", label: "Dwell > 10s", category: "Conditions" },
      { type: "draw_boxes", label: "Annotate", category: "Visualization" },
      { type: "snapshot", label: "Capture Frame", category: "Actions" },
      { type: "send_alert", label: "Security Alert", category: "Actions" },
      { type: "email", label: "Email Guard", category: "Actions" },
      { type: "record", label: "Record Clip", category: "Actions" },
      { type: "store_data", label: "Log Event", category: "Actions" },
    ],
  },
  {
    id: "pipe-3", name: "PPE Compliance Check", description: "Safety equipment detection and violation alerts",
    nodeCount: 10, status: "active", deployTargets: 15, createdBy: "Safety Officer",
    lastModified: new Date(Date.now() - 259200000).toISOString(),
    model: "YOLOv8s-PPE", modelVersion: "v2.0", flagged: true,
    deployedTo: ["Branch Pune Factory"],
    nodes: [
      { type: "stream_input", label: "Factory Cam", category: "Triggers" },
      { type: "object_detect", label: "PPE Detect", category: "Detection" },
      { type: "classify", label: "Helmet/Vest Check", category: "Recognition" },
      { type: "filter_confidence", label: "Min 70%", category: "Filters" },
      { type: "if_else", label: "Violation?", category: "Conditions" },
      { type: "draw_boxes", label: "Mark Violations", category: "Visualization" },
      { type: "snapshot", label: "Evidence Snap", category: "Actions" },
      { type: "send_alert", label: "Safety Alert", category: "Actions" },
      { type: "email", label: "Email Supervisor", category: "Actions" },
      { type: "store_data", label: "Log Violation", category: "Actions" },
    ],
  },
  {
    id: "pipe-4", name: "Traffic Flow Analyzer", description: "Vehicle counting and speed estimation pipeline",
    nodeCount: 15, status: "paused", deployTargets: 8, createdBy: "ML Engineer",
    lastModified: new Date(Date.now() - 432000000).toISOString(),
    model: "YOLOv8m-Vehicle", modelVersion: "v1.8", flagged: false,
    deployedTo: ["Branch Hyderabad Campus"],
    nodes: [
      { type: "stream_input", label: "Road Cam", category: "Triggers" },
      { type: "object_detect", label: "Vehicle Detect", category: "Detection" },
      { type: "track", label: "Vehicle Tracker", category: "Tracking" },
      { type: "count", label: "Vehicle Count", category: "Tracking" },
      { type: "speed", label: "Speed Estimate", category: "Tracking" },
      { type: "direction", label: "Direction", category: "Tracking" },
      { type: "line_crossing", label: "Lane Cross", category: "Tracking" },
      { type: "heatmap", label: "Traffic Heatmap", category: "Tracking" },
      { type: "filter_class", label: "Car/Truck Only", category: "Filters" },
      { type: "threshold", label: "Speed > 80", category: "Conditions" },
      { type: "draw_boxes", label: "Annotate", category: "Visualization" },
      { type: "draw_tracks", label: "Show Trails", category: "Visualization" },
      { type: "send_alert", label: "Speeding Alert", category: "Actions" },
      { type: "store_data", label: "Save Stats", category: "Actions" },
      { type: "log", label: "Debug Log", category: "Utilities" },
    ],
  },
  {
    id: "pipe-5", name: "Retail Heatmap Generator", description: "Customer movement heatmaps for retail stores",
    nodeCount: 9, status: "draft", deployTargets: 0, createdBy: "Data Analyst",
    lastModified: new Date(Date.now() - 604800000).toISOString(),
    model: "YOLOv8n-People", modelVersion: "v2.4", flagged: false,
    deployedTo: [],
    nodes: [
      { type: "stream_input", label: "Store Cam", category: "Triggers" },
      { type: "object_detect", label: "Person Detect", category: "Detection" },
      { type: "track", label: "Customer Tracker", category: "Tracking" },
      { type: "dwell_time", label: "Zone Dwell", category: "Tracking" },
      { type: "heatmap", label: "Activity Map", category: "Tracking" },
      { type: "sample", label: "Every 5th Frame", category: "Filters" },
      { type: "draw_zones", label: "Zone Overlay", category: "Visualization" },
      { type: "store_data", label: "Save Heatmap", category: "Actions" },
      { type: "record", label: "Timelapse", category: "Actions" },
    ],
  },
  {
    id: "pipe-6", name: "License Plate Logger", description: "Plate detection, OCR, and database logging",
    nodeCount: 11, status: "active", deployTargets: 18, createdBy: "ML Engineer",
    lastModified: new Date(Date.now() - 345600000).toISOString(),
    model: "YOLOv8s-Plate + PaddleOCR", modelVersion: "v1.3", flagged: false,
    deployedTo: ["Branch Mumbai HQ", "Branch Hyderabad Campus", "Branch Delhi Office"],
    nodes: [
      { type: "stream_input", label: "Gate Cam", category: "Triggers" },
      { type: "object_detect", label: "Vehicle Detect", category: "Detection" },
      { type: "plate_detect", label: "Plate Detect", category: "Detection" },
      { type: "plate_ocr", label: "Read Plate", category: "Recognition" },
      { type: "filter_confidence", label: "Min 80%", category: "Filters" },
      { type: "deduplicate", label: "Dedup Plates", category: "Filters" },
      { type: "if_else", label: "Whitelist?", category: "Conditions" },
      { type: "draw_boxes", label: "Annotate", category: "Visualization" },
      { type: "snapshot", label: "Save Frame", category: "Actions" },
      { type: "store_data", label: "Log Plate", category: "Actions" },
      { type: "send_alert", label: "Unknown Plate Alert", category: "Actions" },
    ],
  },
  {
    id: "pipe-7", name: "Face Recognition Access", description: "Face match + access control pipeline",
    nodeCount: 7, status: "error", deployTargets: 5, createdBy: "Security Lead",
    lastModified: new Date(Date.now() - 518400000).toISOString(),
    model: "RetinaFace + ArcFace", modelVersion: "v2.1", flagged: true,
    deployedTo: ["Branch Mumbai HQ"],
    nodes: [
      { type: "stream_input", label: "Door Cam", category: "Triggers" },
      { type: "face_detect", label: "Face Detect", category: "Detection" },
      { type: "face_match", label: "Face Match", category: "Recognition" },
      { type: "if_else", label: "Authorized?", category: "Conditions" },
      { type: "send_alert", label: "Access Alert", category: "Actions" },
      { type: "snapshot", label: "Log Photo", category: "Actions" },
      { type: "store_data", label: "Access Log", category: "Actions" },
    ],
  },
  {
    id: "pipe-8", name: "Queue Wait Time", description: "Queue detection and wait time estimation",
    nodeCount: 6, status: "draft", deployTargets: 0, createdBy: "Data Analyst",
    lastModified: new Date(Date.now() - 691200000).toISOString(),
    model: "YOLOv8n-People", modelVersion: "v2.4", flagged: false,
    deployedTo: [],
    nodes: [
      { type: "stream_input", label: "Queue Cam", category: "Triggers" },
      { type: "object_detect", label: "Person Detect", category: "Detection" },
      { type: "track", label: "Queue Tracker", category: "Tracking" },
      { type: "count", label: "Queue Length", category: "Tracking" },
      { type: "dwell_time", label: "Wait Time", category: "Tracking" },
      { type: "store_data", label: "Save Metrics", category: "Actions" },
    ],
  },
];

export const pipelineTemplates: { id: string; name: string; description: string; nodeCount: number; icon: string }[] = [
  { id: "tpl-1", name: "People Counter", description: "Stream → Detect → Count → Alert", nodeCount: 4, icon: "👥" },
  { id: "tpl-2", name: "Intruder Alert", description: "Stream → Detect → Zone Filter → Alert", nodeCount: 5, icon: "🚨" },
  { id: "tpl-3", name: "PPE Check", description: "Stream → Detect PPE → Classify → Alert", nodeCount: 5, icon: "🦺" },
  { id: "tpl-4", name: "Traffic Analysis", description: "Stream → Detect → Track → Count → Store", nodeCount: 6, icon: "🚗" },
  { id: "tpl-5", name: "Heatmap Generator", description: "Stream → Detect → Track → Heatmap → Record", nodeCount: 5, icon: "🗺️" },
  { id: "tpl-6", name: "Plate Logger", description: "Stream → Detect Plate → OCR → Store", nodeCount: 5, icon: "🔤" },
  { id: "tpl-7", name: "Face Access", description: "Stream → Detect Face → Match → Alert/Record", nodeCount: 5, icon: "🔒" },
  { id: "tpl-8", name: "Dwell Time Tracker", description: "Stream → Detect → Track → Dwell → Alert", nodeCount: 5, icon: "⏱️" },
];
