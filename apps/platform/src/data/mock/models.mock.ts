export interface ZooModel {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  description: string;
  accuracy: number;
  latency: number;
  size: number;
  classes: number;
  backbone: string;
  industries: string[];
  deployedCount: number;
  taskType: string;
}

/* ═══════════════════════════════════════════════════
   3 Main Categories:
   1. Base Models — generalized, works across all industries
   2. Domain Specific — industry-specific models with deep subcategories
   3. Esoteric Models — niche, experimental, research-oriented
   ═══════════════════════════════════════════════════ */

export const mockModels: ZooModel[] = [

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  1. BASE MODELS (generalized)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  { id: "b1", name: "People Counter Pro", category: "Base Models", subcategory: "People Counting", description: "High-accuracy people counting for any indoor/outdoor environment", accuracy: 96.2, latency: 12, size: 45, classes: 1, backbone: "YOLOv8n", industries: ["Retail", "Hospitality", "Education"], deployedCount: 142, taskType: "Detection" },
  { id: "b2", name: "Face Detection HD", category: "Base Models", subcategory: "Face Detection", description: "Multi-face detection with landmark extraction", accuracy: 98.1, latency: 8, size: 28, classes: 1, backbone: "RetinaFace", industries: ["Security", "Access Control"], deployedCount: 203, taskType: "Detection" },
  { id: "b3", name: "Age & Gender Detector", category: "Base Models", subcategory: "Demographics", description: "Real-time demographic analysis from face detection", accuracy: 89.5, latency: 18, size: 62, classes: 8, backbone: "ResNet-50", industries: ["Retail", "Marketing"], deployedCount: 87, taskType: "Classification" },
  { id: "b4", name: "Vehicle Counter", category: "Base Models", subcategory: "Vehicle Detection", description: "Multi-class vehicle counting and classification", accuracy: 94.8, latency: 15, size: 52, classes: 6, backbone: "YOLOv8s", industries: ["Traffic", "Parking"], deployedCount: 96, taskType: "Detection" },
  { id: "b5", name: "License Plate Reader", category: "Base Models", subcategory: "Vehicle Detection", description: "End-to-end plate detection and OCR", accuracy: 97.3, latency: 22, size: 78, classes: 1, backbone: "CRNN+YOLO", industries: ["Traffic", "Security"], deployedCount: 64, taskType: "Detection+OCR" },
  { id: "b6", name: "PPE Compliance", category: "Base Models", subcategory: "Safety", description: "Hard hat, vest, goggles, gloves detection — works across all industries", accuracy: 93.7, latency: 14, size: 48, classes: 5, backbone: "YOLOv8m", industries: ["Manufacturing", "Construction", "Warehouse"], deployedCount: 115, taskType: "Detection" },
  { id: "b7", name: "Fire & Smoke Detector", category: "Base Models", subcategory: "Safety", description: "Early fire and smoke visual detection for any environment", accuracy: 91.2, latency: 11, size: 35, classes: 2, backbone: "YOLOv8n", industries: ["Safety", "Industrial"], deployedCount: 78, taskType: "Detection" },
  { id: "b8", name: "Intrusion Detector", category: "Base Models", subcategory: "Security", description: "Perimeter breach and intrusion detection with zone alerting", accuracy: 95.6, latency: 10, size: 32, classes: 1, backbone: "YOLOv8n", industries: ["Security"], deployedCount: 156, taskType: "Detection" },
  { id: "b9", name: "Object Counter", category: "Base Models", subcategory: "General Detection", description: "General purpose multi-class object counting", accuracy: 94.5, latency: 10, size: 32, classes: 80, backbone: "YOLOv8n", industries: ["General"], deployedCount: 189, taskType: "Detection" },
  { id: "b10", name: "Crowd Density Estimator", category: "Base Models", subcategory: "People Counting", description: "Crowd density estimation and overcrowding alerts", accuracy: 90.8, latency: 16, size: 56, classes: 1, backbone: "CSRNet", industries: ["Events", "Safety"], deployedCount: 73, taskType: "Regression" },
  { id: "b11", name: "Spill Detection", category: "Base Models", subcategory: "Safety", description: "Liquid spill detection on floors — retail, industrial, public spaces", accuracy: 89.4, latency: 13, size: 40, classes: 1, backbone: "YOLOv8n", industries: ["Safety", "Retail"], deployedCount: 34, taskType: "Segmentation" },
  { id: "b12", name: "Forklift Safety Zone", category: "Base Models", subcategory: "Safety", description: "Forklift proximity warning and pedestrian safety zone monitoring", accuracy: 95.1, latency: 11, size: 38, classes: 2, backbone: "YOLOv8s", industries: ["Warehouse", "Manufacturing"], deployedCount: 47, taskType: "Detection" },
  { id: "b13", name: "Queue Monitor", category: "Base Models", subcategory: "Queue Management", description: "Queue length and wait time estimation — any counter or checkout", accuracy: 95.2, latency: 11, size: 36, classes: 1, backbone: "YOLOv8n", industries: ["Retail", "Banking", "Healthcare"], deployedCount: 72, taskType: "Detection" },
  { id: "b14", name: "Tailgating Detector", category: "Base Models", subcategory: "Security", description: "Detects unauthorized tailgating through access-controlled doors", accuracy: 90.7, latency: 12, size: 38, classes: 2, backbone: "YOLOv8s", industries: ["Security"], deployedCount: 48, taskType: "Detection" },
  { id: "b15", name: "Surface Defect Inspector", category: "Base Models", subcategory: "Quality Inspection", description: "Surface defect detection for quality inspection on any material", accuracy: 93.2, latency: 20, size: 65, classes: 6, backbone: "YOLOv8m", industries: ["Manufacturing"], deployedCount: 25, taskType: "Segmentation" },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  2. DOMAIN SPECIFIC
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // ── Retail ──

  // Retail > Malls
  { id: "d1", name: "Mall Footfall Analytics", category: "Domain Specific", subcategory: "Retail > Malls", description: "Entrance/exit footfall counting with zone heatmaps for malls", accuracy: 96.5, latency: 10, size: 32, classes: 1, backbone: "YOLOv8n", industries: ["Retail"], deployedCount: 142, taskType: "Detection" },
  { id: "d2", name: "Escalator Safety Monitor", category: "Domain Specific", subcategory: "Retail > Malls", description: "Detects unsafe behavior on escalators and elevators", accuracy: 91.2, latency: 14, size: 42, classes: 4, backbone: "YOLOv8s", industries: ["Retail", "Safety"], deployedCount: 38, taskType: "Detection" },

  // Retail > Supermarkets
  { id: "d3", name: "Shelf Stock Monitor", category: "Domain Specific", subcategory: "Retail > Supermarkets", description: "Out-of-stock and planogram compliance detection on shelves", accuracy: 90.3, latency: 25, size: 82, classes: 12, backbone: "YOLOv8l", industries: ["Retail"], deployedCount: 67, taskType: "Segmentation" },
  { id: "d4", name: "Aisle Traffic Flow", category: "Domain Specific", subcategory: "Retail > Supermarkets", description: "Aisle-level traffic flow analysis and heatmap generation", accuracy: 93.5, latency: 12, size: 38, classes: 1, backbone: "YOLOv8n", industries: ["Retail"], deployedCount: 54, taskType: "Detection" },
  { id: "d5", name: "Checkout Queue Optimizer", category: "Domain Specific", subcategory: "Retail > Supermarkets", description: "Billing counter queue prediction and staffing alerts", accuracy: 94.8, latency: 11, size: 36, classes: 1, backbone: "YOLOv8n", industries: ["Retail"], deployedCount: 72, taskType: "Detection" },

  // Retail > Showrooms
  { id: "d6", name: "Saree Showroom Analytics", category: "Domain Specific", subcategory: "Retail > Showrooms", description: "Customer interaction tracking for saree displays", accuracy: 87.6, latency: 18, size: 58, classes: 3, backbone: "YOLOv8s", industries: ["Retail"], deployedCount: 15, taskType: "Detection" },
  { id: "d7", name: "Auto Showroom Dwell Time", category: "Domain Specific", subcategory: "Retail > Showrooms", description: "Vehicle-level customer dwell time and engagement", accuracy: 90.1, latency: 16, size: 48, classes: 2, backbone: "YOLOv8s", industries: ["Retail", "Automotive"], deployedCount: 22, taskType: "Detection" },

  // Retail > Jewellery Stores
  { id: "d8", name: "Jewellery Counter Monitor", category: "Domain Specific", subcategory: "Retail > Jewellery Stores", description: "Customer dwell time and interaction at jewellery counters", accuracy: 91.8, latency: 14, size: 44, classes: 2, backbone: "YOLOv8n", industries: ["Retail"], deployedCount: 22, taskType: "Detection" },
  { id: "d9", name: "Jewellery Theft Prevention", category: "Domain Specific", subcategory: "Retail > Jewellery Stores", description: "Suspicious hand movement detection near display cases", accuracy: 88.4, latency: 12, size: 52, classes: 3, backbone: "YOLOv8m+Pose", industries: ["Retail", "Security"], deployedCount: 11, taskType: "Detection" },

  // ── Education ──

  // Education > Schools
  { id: "d10", name: "School Bus Tracker", category: "Domain Specific", subcategory: "Education > Schools", description: "Student boarding/alighting counting at bus stops", accuracy: 93.1, latency: 12, size: 38, classes: 2, backbone: "YOLOv8n", industries: ["Education", "Transport"], deployedCount: 42, taskType: "Detection" },
  { id: "d11", name: "Playground Safety Monitor", category: "Domain Specific", subcategory: "Education > Schools", description: "Fall and injury detection on school playgrounds", accuracy: 89.2, latency: 15, size: 50, classes: 4, backbone: "YOLOv8s+Pose", industries: ["Education", "Safety"], deployedCount: 18, taskType: "Detection" },
  { id: "d12", name: "School Gate Access", category: "Domain Specific", subcategory: "Education > Schools", description: "Authorized person identification at school entry/exit", accuracy: 95.6, latency: 10, size: 34, classes: 2, backbone: "RetinaFace+ArcFace", industries: ["Education", "Security"], deployedCount: 55, taskType: "Detection" },

  // Education > Colleges
  { id: "d13", name: "Classroom Attendance", category: "Domain Specific", subcategory: "Education > Colleges", description: "Automated student attendance via face recognition", accuracy: 88.9, latency: 20, size: 68, classes: 4, backbone: "YOLOv8m", industries: ["Education"], deployedCount: 28, taskType: "Detection" },
  { id: "d14", name: "Campus Flow Analytics", category: "Domain Specific", subcategory: "Education > Colleges", description: "Campus-wide student flow and crowd density monitoring", accuracy: 92.1, latency: 14, size: 46, classes: 3, backbone: "YOLOv8s", industries: ["Education"], deployedCount: 18, taskType: "Detection" },
  { id: "d15", name: "Lab Safety Compliance", category: "Domain Specific", subcategory: "Education > Colleges", description: "Lab coat, goggles, gloves compliance in college labs", accuracy: 91.4, latency: 16, size: 55, classes: 4, backbone: "YOLOv8m", industries: ["Education", "Safety"], deployedCount: 12, taskType: "Detection" },

  // Education > Universities
  { id: "d16", name: "Exam Hall Monitor", category: "Domain Specific", subcategory: "Education > Universities", description: "Malpractice and suspicious behavior detection during exams", accuracy: 86.7, latency: 22, size: 72, classes: 5, backbone: "YOLOv8m+Pose", industries: ["Education"], deployedCount: 8, taskType: "Detection" },
  { id: "d17", name: "Library Occupancy", category: "Domain Specific", subcategory: "Education > Universities", description: "Seat occupancy and available space estimation in libraries", accuracy: 94.3, latency: 11, size: 35, classes: 2, backbone: "YOLOv8n", industries: ["Education"], deployedCount: 25, taskType: "Detection" },

  // Education > Coaching Centers
  { id: "d18", name: "Student Engagement Tracker", category: "Domain Specific", subcategory: "Education > Coaching Centers", description: "Attention and engagement scoring from student body language", accuracy: 82.5, latency: 24, size: 78, classes: 4, backbone: "ResNet-50+Pose", industries: ["Education"], deployedCount: 6, taskType: "Classification" },

  // ── Healthcare ──

  // Healthcare > Hospitals
  { id: "d19", name: "Patient Fall Detection", category: "Domain Specific", subcategory: "Healthcare > Hospitals", description: "Real-time patient fall detection and instant alerting", accuracy: 94.7, latency: 9, size: 30, classes: 2, backbone: "YOLOv8n+Pose", industries: ["Healthcare"], deployedCount: 38, taskType: "Detection" },
  { id: "d20", name: "Hand Hygiene Monitor", category: "Domain Specific", subcategory: "Healthcare > Hospitals", description: "Hand wash compliance at sanitizer stations", accuracy: 90.8, latency: 14, size: 42, classes: 3, backbone: "YOLOv8s", industries: ["Healthcare"], deployedCount: 29, taskType: "Detection" },
  { id: "d21", name: "Ward Occupancy Tracker", category: "Domain Specific", subcategory: "Healthcare > Hospitals", description: "Bed occupancy and patient movement tracking in wards", accuracy: 92.3, latency: 13, size: 40, classes: 3, backbone: "YOLOv8s", industries: ["Healthcare"], deployedCount: 15, taskType: "Detection" },

  // Healthcare > Clinics
  { id: "d22", name: "Waiting Room Monitor", category: "Domain Specific", subcategory: "Healthcare > Clinics", description: "Patient waiting time estimation and queue management", accuracy: 93.1, latency: 11, size: 36, classes: 1, backbone: "YOLOv8n", industries: ["Healthcare"], deployedCount: 21, taskType: "Detection" },

  // Healthcare > Pharmacies
  { id: "d23", name: "Pharmacy Rush Predictor", category: "Domain Specific", subcategory: "Healthcare > Pharmacies", description: "Queue counting and rush-hour prediction at pharmacy counters", accuracy: 95.2, latency: 10, size: 32, classes: 1, backbone: "YOLOv8n", industries: ["Healthcare", "Retail"], deployedCount: 33, taskType: "Detection" },

  // ── Hospitality ──

  // Hospitality > Hotels
  { id: "d24", name: "Hotel Lobby Analytics", category: "Domain Specific", subcategory: "Hospitality > Hotels", description: "Guest flow and concierge queue analytics in lobbies", accuracy: 94.1, latency: 13, size: 42, classes: 1, backbone: "YOLOv8n", industries: ["Hospitality"], deployedCount: 32, taskType: "Detection" },
  { id: "d25", name: "Pool Safety Monitor", category: "Domain Specific", subcategory: "Hospitality > Hotels", description: "Drowning risk detection and pool area safety monitoring", accuracy: 89.5, latency: 11, size: 38, classes: 3, backbone: "YOLOv8s+Pose", industries: ["Hospitality", "Safety"], deployedCount: 14, taskType: "Detection" },

  // Hospitality > Restaurants
  { id: "d26", name: "Restaurant Occupancy", category: "Domain Specific", subcategory: "Hospitality > Restaurants", description: "Table and seat occupancy tracking for restaurants", accuracy: 92.4, latency: 16, size: 55, classes: 3, backbone: "YOLOv8s", industries: ["Hospitality"], deployedCount: 45, taskType: "Detection" },
  { id: "d27", name: "Kitchen Hygiene Monitor", category: "Domain Specific", subcategory: "Hospitality > Restaurants", description: "Chef cap, gloves, apron compliance in commercial kitchens", accuracy: 90.6, latency: 15, size: 48, classes: 4, backbone: "YOLOv8m", industries: ["Hospitality", "Safety"], deployedCount: 19, taskType: "Detection" },

  // Hospitality > Cafes
  { id: "d28", name: "Cafe Footfall Analytics", category: "Domain Specific", subcategory: "Hospitality > Cafes", description: "Customer footfall and peak-hour analytics for cafes", accuracy: 93.8, latency: 11, size: 36, classes: 1, backbone: "YOLOv8n", industries: ["Hospitality"], deployedCount: 29, taskType: "Detection" },

  // Hospitality > Resorts
  { id: "d29", name: "Resort Amenity Usage", category: "Domain Specific", subcategory: "Hospitality > Resorts", description: "Gym, spa, and activity area utilization tracking", accuracy: 88.9, latency: 14, size: 44, classes: 5, backbone: "YOLOv8s", industries: ["Hospitality"], deployedCount: 8, taskType: "Detection" },

  // ── Manufacturing ──

  // Manufacturing > Assembly Lines
  { id: "d30", name: "Assembly Line QC", category: "Domain Specific", subcategory: "Manufacturing > Assembly Lines", description: "Defect detection on manufacturing assembly lines", accuracy: 96.8, latency: 30, size: 95, classes: 8, backbone: "YOLOv8x", industries: ["Manufacturing"], deployedCount: 19, taskType: "Segmentation" },
  { id: "d31", name: "Worker Safety Compliance", category: "Domain Specific", subcategory: "Manufacturing > Assembly Lines", description: "PPE + restricted zone compliance on factory floor", accuracy: 93.7, latency: 14, size: 48, classes: 5, backbone: "YOLOv8m", industries: ["Manufacturing"], deployedCount: 115, taskType: "Detection" },

  // Manufacturing > Warehouses
  { id: "d32", name: "Pallet Counter", category: "Domain Specific", subcategory: "Manufacturing > Warehouses", description: "Pallet stacking count and dock bay occupancy tracking", accuracy: 92.7, latency: 13, size: 40, classes: 3, backbone: "YOLOv8s", industries: ["Warehouse", "Logistics"], deployedCount: 35, taskType: "Detection" },
  { id: "d33", name: "Package Counter", category: "Domain Specific", subcategory: "Manufacturing > Warehouses", description: "Conveyor belt package counting and barcode region detection", accuracy: 96.3, latency: 8, size: 28, classes: 2, backbone: "YOLOv8n", industries: ["Logistics"], deployedCount: 58, taskType: "Detection" },

  // Manufacturing > Factories
  { id: "d34", name: "Machine Status Monitor", category: "Domain Specific", subcategory: "Manufacturing > Factories", description: "Machine running/idle/error status detection via visual indicators", accuracy: 94.5, latency: 12, size: 35, classes: 3, backbone: "YOLOv8n", industries: ["Manufacturing"], deployedCount: 31, taskType: "Classification" },

  // ── Banking ──

  // Banking > Banks
  { id: "d35", name: "Bank Queue Monitor", category: "Domain Specific", subcategory: "Banking > Banks", description: "Queue length and wait time estimation at bank counters", accuracy: 95.2, latency: 11, size: 36, classes: 1, backbone: "YOLOv8n", industries: ["Banking"], deployedCount: 41, taskType: "Detection" },
  { id: "d36", name: "Locker Room Access", category: "Domain Specific", subcategory: "Banking > Banks", description: "Authorized person verification at bank locker rooms", accuracy: 97.1, latency: 15, size: 52, classes: 2, backbone: "RetinaFace+ArcFace", industries: ["Banking", "Security"], deployedCount: 18, taskType: "Detection" },

  // Banking > ATMs
  { id: "d37", name: "ATM Fraud Detector", category: "Domain Specific", subcategory: "Banking > ATMs", description: "Shoulder surfing, card skimming, suspicious behavior detection", accuracy: 87.8, latency: 14, size: 48, classes: 4, backbone: "YOLOv8s+Pose", industries: ["Banking", "Security"], deployedCount: 26, taskType: "Detection" },

  // ── Transportation ──

  // Transportation > Highways
  { id: "d38", name: "Wrong-Way Driver Alert", category: "Domain Specific", subcategory: "Transportation > Highways", description: "Detects vehicles driving against traffic flow", accuracy: 93.4, latency: 10, size: 34, classes: 1, backbone: "YOLOv8n", industries: ["Traffic", "Safety"], deployedCount: 28, taskType: "Detection" },

  // Transportation > Parking
  { id: "d39", name: "Parking Occupancy", category: "Domain Specific", subcategory: "Transportation > Parking", description: "Parking lot occupancy and space availability mapping", accuracy: 97.1, latency: 8, size: 25, classes: 2, backbone: "YOLOv8n", industries: ["Parking"], deployedCount: 85, taskType: "Detection" },

  // Transportation > Toll Plazas
  { id: "d40", name: "Toll Vehicle Classifier", category: "Domain Specific", subcategory: "Transportation > Toll Plazas", description: "Vehicle class detection for automated toll calculation", accuracy: 95.9, latency: 11, size: 40, classes: 7, backbone: "YOLOv8s", industries: ["Traffic"], deployedCount: 36, taskType: "Classification" },

  // Transportation > Airports
  { id: "d41", name: "Abandoned Bag Detector", category: "Domain Specific", subcategory: "Transportation > Airports", description: "Unattended luggage detection in airport terminals", accuracy: 89.6, latency: 14, size: 45, classes: 2, backbone: "YOLOv8s", industries: ["Security", "Aviation"], deployedCount: 22, taskType: "Detection" },

  // ── Construction ──

  // Construction > Sites
  { id: "d42", name: "Crane Safety Zone", category: "Domain Specific", subcategory: "Construction > Sites", description: "Worker entry detection in crane operation danger zones", accuracy: 91.8, latency: 14, size: 46, classes: 2, backbone: "YOLOv8s", industries: ["Construction", "Safety"], deployedCount: 16, taskType: "Detection" },

  // Construction > Solar Farms
  { id: "d43", name: "Panel Defect Scanner", category: "Domain Specific", subcategory: "Construction > Solar Farms", description: "Cracked, soiled, hotspot detection on solar panels", accuracy: 88.9, latency: 25, size: 70, classes: 4, backbone: "YOLOv8m", industries: ["Energy"], deployedCount: 10, taskType: "Segmentation" },

  // ── Smart Cities ──

  // Smart Cities > Traffic
  { id: "d44", name: "Traffic Signal Violation", category: "Domain Specific", subcategory: "Smart Cities > Traffic", description: "Red light jumping and signal violation detection", accuracy: 93.2, latency: 12, size: 42, classes: 3, backbone: "YOLOv8s", industries: ["Traffic", "Government"], deployedCount: 52, taskType: "Detection" },

  // Smart Cities > Public Spaces
  { id: "d45", name: "Littering Detector", category: "Domain Specific", subcategory: "Smart Cities > Public Spaces", description: "Littering and illegal dumping detection in public areas", accuracy: 86.4, latency: 16, size: 50, classes: 2, backbone: "YOLOv8s", industries: ["Government"], deployedCount: 14, taskType: "Detection" },
  { id: "d46", name: "Park Visitor Counter", category: "Domain Specific", subcategory: "Smart Cities > Public Spaces", description: "Visitor footfall and density monitoring in parks", accuracy: 92.6, latency: 11, size: 34, classes: 1, backbone: "YOLOv8n", industries: ["Government"], deployedCount: 20, taskType: "Detection" },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  3. ESOTERIC MODELS (niche/research)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  { id: "e1", name: "Gesture Recognizer", category: "Esoteric Models", subcategory: "Gesture & Interaction", description: "Hand gesture recognition for contactless control and kiosks", accuracy: 86.4, latency: 22, size: 72, classes: 10, backbone: "MediaPipe+Custom", industries: ["Interactive"], deployedCount: 8, taskType: "Classification" },
  { id: "e2", name: "Emotion Analyzer", category: "Esoteric Models", subcategory: "Emotion & Behavior", description: "Facial expression and emotion classification", accuracy: 82.1, latency: 28, size: 85, classes: 7, backbone: "ResNet-101", industries: ["Research"], deployedCount: 5, taskType: "Classification" },
  { id: "e3", name: "Loitering Detector", category: "Esoteric Models", subcategory: "Behavior Analysis", description: "Detects individuals loitering in restricted or sensitive areas", accuracy: 88.3, latency: 15, size: 42, classes: 1, backbone: "YOLOv8s+Tracking", industries: ["Security"], deployedCount: 31, taskType: "Detection" },
  { id: "e4", name: "Animal Detector", category: "Esoteric Models", subcategory: "Wildlife & Agriculture", description: "Wildlife and stray animal detection for rural and highway safety", accuracy: 91.3, latency: 15, size: 50, classes: 15, backbone: "YOLOv8m", industries: ["Agriculture", "Wildlife"], deployedCount: 12, taskType: "Detection" },
  { id: "e5", name: "Drone Detector", category: "Esoteric Models", subcategory: "Aerial & Defense", description: "Aerial drone detection and tracking in restricted airspace", accuracy: 88.7, latency: 10, size: 34, classes: 1, backbone: "YOLOv8n", industries: ["Security", "Defense"], deployedCount: 6, taskType: "Detection" },
  { id: "e6", name: "Stampede Risk Monitor", category: "Esoteric Models", subcategory: "Crowd Dynamics", description: "Crowd pressure and flow anomaly detection for stampede prevention", accuracy: 85.2, latency: 20, size: 68, classes: 3, backbone: "YOLOv8m+OptFlow", industries: ["Security", "Events"], deployedCount: 9, taskType: "Detection" },
  { id: "e7", name: "Fence Climbing Detection", category: "Esoteric Models", subcategory: "Behavior Analysis", description: "Detects people climbing or cutting perimeter fences", accuracy: 91.3, latency: 12, size: 40, classes: 2, backbone: "YOLOv8s+Pose", industries: ["Security"], deployedCount: 42, taskType: "Detection" },
  { id: "e8", name: "Smoke Plume Analyzer", category: "Esoteric Models", subcategory: "Environmental", description: "Industrial smoke plume density and color analysis for emission monitoring", accuracy: 84.6, latency: 18, size: 55, classes: 3, backbone: "ResNet-50+Custom", industries: ["Environmental", "Industrial"], deployedCount: 4, taskType: "Classification" },
];

/* Category order for the tree */
export const categoryOrder = [
  "Base Models",
  "Domain Specific",
  "Esoteric Models",
];

/* Industry subcategory order under Domain Specific */
export const domainSubcategoryOrder = [
  "Retail",
  "Education",
  "Healthcare",
  "Hospitality",
  "Manufacturing",
  "Banking",
  "Transportation",
  "Construction",
  "Smart Cities",
];
