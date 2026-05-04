import {
  // Industrial / Custom
  Cable, Factory, Gauge as GaugeIcon, Radio as RadioIcon, Wifi, Cpu as CpuIcon, PenTool, CodeXml, FileJson,
  Globe2, Database as DatabaseIcon, FunctionSquare, Terminal, UploadCloud, Puzzle,
  // Models
  Scan, ScanFace, CarFront, PersonStanding, Scissors, FileText, QrCode, AlertTriangle, Wand2,
  Tag, Brain, Sparkles, Eye, Compass, Mountain,
  // Visualizations
  Square, MapPin, Eraser, Sparkles as SparklesIcon, Type as TypeIcon, Dot, Hexagon, Route,
  CircleDot, Triangle as TriangleIcon, Grid3X3,
  // Logic
  Filter, SlidersHorizontal, Split, GitBranch, Pause, Variable, Shuffle, Combine, TrendingUp,
  Clock, Timer, Repeat2, GitMerge, RefreshCw, Package, Repeat, Bug,
  // Data Storage
  ImageDown, Database, FileOutput, Cloud, Clapperboard, Webhook, Database as DbIcon,
  // Notifications
  MessageCircle, Smartphone, PhoneCall, Send, BellRing, Bell, Mail, Users2, MessagesSquare,
  Hash, Ticket,
  // Transformation
  Crop, Maximize, Move, Layers as LayersIcon,
  // Classical CV
  Ruler, Palette, Blend, Contrast, Droplet, ScanSearch, PaintBucket,
  // Video
  Target, Gauge, Milestone, Play, PauseCircle, Layers, Activity, UserCheck, Camera, GitCompare,
  // Advanced
  Code2, Calculator, Boxes,
} from "lucide-react";

import type { ArchBlockDef, BlockCategory, BlockDef } from "../types/block.types";

/* ════════════════════════════════════════════════════════════════════
   MODEL (25)
   ════════════════════════════════════════════════════════════════════ */

const MODEL: BlockDef[] = [
  { type: "object_detect",      label: "Object Detection Model",      description: "Predict the location of objects with bounding boxes.", category: "Model", icon: Scan,           inputs: ["image"], outputs: ["detections"], badges: ["popular"] },
  { type: "instance_segment",   label: "Instance Segmentation Model", description: "Predict the shape, size, and location of objects.",    category: "Model", icon: Scissors,       inputs: ["image"], outputs: ["masks"],      badges: ["popular"] },
  { type: "classify",           label: "Single-Label Classification Model", description: "Apply a single tag to an image.",                category: "Model", icon: Tag,            inputs: ["image"], outputs: ["class"],      badges: ["popular"] },
  { type: "multi_classify",     label: "Multi-Label Classification Model",  description: "Apply multiple tags to an image.",               category: "Model", icon: Tag,            inputs: ["image"], outputs: ["classes"] },
  { type: "semantic_segment",   label: "Semantic Segmentation Model", description: "Assign a class label to every pixel in the image.",    category: "Model", icon: Scissors,       inputs: ["image"], outputs: ["mask"] },
  { type: "keypoint_detect",    label: "Keypoint Detection Model",    description: "Detect keypoints on bodies, faces or objects.",        category: "Model", icon: PersonStanding, inputs: ["image"], outputs: ["keypoints"] },
  { type: "face_detect",        label: "Face Detection Model",        description: "Detect faces in an image.",                            category: "Model", icon: ScanFace,       inputs: ["image"], outputs: ["faces"] },
  { type: "plate_detect",       label: "License Plate Detection",     description: "Detect license plates in an image.",                   category: "Model", icon: CarFront,       inputs: ["image"], outputs: ["plates"] },
  { type: "depth_estimate",     label: "Depth Estimation",            description: "Run Depth Estimation on an image.",                    category: "Model", icon: Mountain,       inputs: ["image"], outputs: ["depth_map"] },
  { type: "gaze_detect",        label: "Gaze Detection",              description: "Estimate gaze direction from faces.",                  category: "Model", icon: Eye,            inputs: ["faces"], outputs: ["gaze"] },
  // VLMs
  { type: "claude_vision",      label: "Anthropic Claude",            description: "Run Anthropic's Claude with vision capabilities.",     category: "Model", icon: Brain,          inputs: ["image"], outputs: ["response"] },
  { type: "gemini_vision",      label: "Google Gemini",               description: "Run Google's Gemini with vision capabilities.",        category: "Model", icon: Sparkles,       inputs: ["image"], outputs: ["response"] },
  { type: "openai_vision",      label: "OpenAI",                      description: "Run OpenAI's GPT models with vision capabilities.",    category: "Model", icon: Sparkles,       inputs: ["image"], outputs: ["response"] },
  { type: "florence2",          label: "Florence-2 Model",            description: "Run Florence-2 on an image.",                          category: "Model", icon: Sparkles,       inputs: ["image"], outputs: ["response"] },
  { type: "qwen25_vl",          label: "Qwen2.5-VL",                  description: "Run Qwen2.5-VL on an image.",                          category: "Model", icon: Sparkles,       inputs: ["image"], outputs: ["response"], badges: ["needs-gpu"] },
  { type: "smolvlm2",           label: "SmolVLM2",                    description: "Run SmolVLM2 on an image.",                            category: "Model", icon: Sparkles,       inputs: ["image"], outputs: ["response"], badges: ["popular"] },
  { type: "moondream2",         label: "Moondream2",                  description: "Run Moondream2 on an image.",                          category: "Model", icon: Sparkles,       inputs: ["image"], outputs: ["response"] },
  { type: "qwen3_vl",           label: "Qwen3-VL",                    description: "Run Qwen3-VL on an image.",                            category: "Model", icon: Sparkles,       inputs: ["image"], outputs: ["response"], badges: ["needs-gpu"] },
  // Zero-shot / prompt-driven
  { type: "yolo_world",         label: "YOLO-World",                  description: "Open-vocabulary object detection via text prompt.",    category: "Model", icon: Wand2,          inputs: ["image"], outputs: ["detections"] },
  { type: "grounding_dino",     label: "Grounding DINO",              description: "Grounded object detection via text prompt.",           category: "Model", icon: Wand2,          inputs: ["image"], outputs: ["detections"] },
  { type: "sam2",               label: "Segment Anything 2",          description: "Prompt-driven segmentation with SAM 2.",               category: "Model", icon: Scissors,       inputs: ["image"], outputs: ["masks"] },
  // Embeddings
  { type: "clip_embedding",     label: "CLIP Embedding Model",        description: "Generate an embedding of an image or string.",         category: "Model", icon: Compass,        inputs: ["image"], outputs: ["embedding"] },
  { type: "perception_encoder", label: "Perception Encoder Embedding Model", description: "Generate an embedding of an image or string.",  category: "Model", icon: Compass,        inputs: ["image"], outputs: ["embedding"] },
  { type: "clip_compare",       label: "Clip Comparison",             description: "Compare CLIP image and text embeddings.",              category: "Model", icon: Compass,        inputs: ["embedding", "embedding"], outputs: ["similarity"] },
  // OCR
  { type: "ocr",                label: "OCR Model",                   description: "Extract text from an image using DocTR OCR.",          category: "Model", icon: FileText,       inputs: ["image"], outputs: ["text"], badges: ["in-development"] },
  { type: "glm_ocr",            label: "GLM-OCR",                     description: "Run GLM-OCR on an image to recognize text.",           category: "Model", icon: FileText,       inputs: ["image"], outputs: ["text"] },
  { type: "easyocr",            label: "EasyOCR",                     description: "Extract text from an image using EasyOCR.",            category: "Model", icon: FileText,       inputs: ["image"], outputs: ["text"] },
  { type: "google_ocr",         label: "Google Vision OCR",           description: "Cloud OCR via Google Vision API.",                     category: "Model", icon: FileText,       inputs: ["image"], outputs: ["text"] },
  // Codes
  { type: "barcode_qr",         label: "Barcode / QR Detection",      description: "Read barcodes and QR codes from an image.",            category: "Model", icon: QrCode,         inputs: ["image"], outputs: ["codes"] },
  { type: "anomaly_detect",     label: "Anomaly Detection",           description: "Flag unusual content in an image.",                    category: "Model", icon: AlertTriangle,  inputs: ["image"], outputs: ["anomalies"] },
];

/* ════════════════════════════════════════════════════════════════════
   VISUALIZATION (21)
   ════════════════════════════════════════════════════════════════════ */

const VISUALIZATION: BlockDef[] = [
  { type: "bounding_box_viz",    label: "Bounding Box Visualization",         description: "Draw a box around detected objects in an image.", category: "Visualization", icon: Square,         inputs: ["image", "detections"], outputs: ["image"], badges: ["popular"] },
  { type: "polygon_viz",         label: "Polygon Visualization",              description: "Draw a polygon around detected objects.",         category: "Visualization", icon: Hexagon,        inputs: ["image", "masks"],      outputs: ["image"], badges: ["popular"] },
  { type: "label_viz",           label: "Label Visualization",                description: "Draw labels at specific coordinates.",            category: "Visualization", icon: Tag,            inputs: ["image", "detections"], outputs: ["image"], badges: ["popular"] },
  { type: "classification_label_viz", label: "Classification Label Visualization", description: "Display single- or multi-label classification results.", category: "Visualization", icon: Tag, inputs: ["image", "class"],      outputs: ["image"] },
  { type: "background_color_viz",label: "Background Color Visualization",     description: "Mask everything outside detected regions.",       category: "Visualization", icon: PaintBucket,    inputs: ["image", "detections"], outputs: ["image"] },
  { type: "text_display",        label: "Text Display",                       description: "Overlay arbitrary text on an image.",             category: "Visualization", icon: TypeIcon,       inputs: ["image", "text"],       outputs: ["image"] },
  { type: "blur_viz",            label: "Blur Visualization",                 description: "Blur regions of an image (privacy).",             category: "Visualization", icon: SparklesIcon,   inputs: ["image", "detections"], outputs: ["image"] },
  { type: "pixelate_viz",        label: "Pixelate",                           description: "Pixelate regions of an image.",                   category: "Visualization", icon: Eraser,         inputs: ["image", "detections"], outputs: ["image"] },
  { type: "heatmap_viz",         label: "Heatmap Visualization",              description: "Render an activity heatmap overlay.",             category: "Visualization", icon: MapPin,         inputs: ["image", "tracks"],     outputs: ["image"] },
  { type: "dot_viz",             label: "Dot",                                description: "Draw dots at specific points.",                   category: "Visualization", icon: Dot,            inputs: ["image", "detections"], outputs: ["image"] },
  { type: "circle_viz",          label: "Circle",                             description: "Draw circle overlays on an image.",               category: "Visualization", icon: CircleDot,      inputs: ["image", "detections"], outputs: ["image"] },
  { type: "corner_viz",          label: "Corner",                             description: "Draw corner markers.",                            category: "Visualization", icon: Square,         inputs: ["image", "detections"], outputs: ["image"] },
  { type: "ellipse_viz",         label: "Ellipse",                            description: "Draw ellipse overlays.",                          category: "Visualization", icon: CircleDot,      inputs: ["image", "detections"], outputs: ["image"] },
  { type: "triangle_viz",        label: "Triangle",                           description: "Draw triangle markers.",                          category: "Visualization", icon: TriangleIcon,   inputs: ["image", "detections"], outputs: ["image"] },
  { type: "halo_viz",            label: "Halo",                               description: "Radial halo around detections.",                  category: "Visualization", icon: Sparkles,       inputs: ["image", "detections"], outputs: ["image"] },
  { type: "mask_viz",            label: "Mask",                               description: "Overlay segmentation masks.",                     category: "Visualization", icon: LayersIcon,     inputs: ["image", "masks"],      outputs: ["image"] },
  { type: "trace_viz",           label: "Trace",                              description: "Draw movement trails for tracked objects.",       category: "Visualization", icon: Route,          inputs: ["image", "tracks"],     outputs: ["image"] },
  { type: "polygon_zone_viz",    label: "Polygon Zone",                       description: "Render defined zones on the frame.",              category: "Visualization", icon: MapPin,         inputs: ["image"],               outputs: ["image"] },
  { type: "reference_path_viz", label: "Reference Path",                      description: "Draw the expected path for deviation checks.",    category: "Visualization", icon: Milestone,      inputs: ["image"],               outputs: ["image"] },
  { type: "line_counter_viz",    label: "Line Counter Visualization",         description: "Visualize a counting line with totals.",          category: "Visualization", icon: GitBranch,      inputs: ["image"],               outputs: ["image"] },
  { type: "keypoint_viz",        label: "Keypoint",                           description: "Draw skeleton keypoints.",                        category: "Visualization", icon: PersonStanding, inputs: ["image", "keypoints"],  outputs: ["image"] },
  { type: "grid_viz",            label: "Grid",                               description: "Draw a grid overlay on an image.",                category: "Visualization", icon: Grid3X3,        inputs: ["image"],               outputs: ["image"] },
];

/* ════════════════════════════════════════════════════════════════════
   LOGIC AND BRANCHING (10)
   ════════════════════════════════════════════════════════════════════ */

const LOGIC: BlockDef[] = [
  { type: "continue_if",          label: "Continue If",           description: "Proceed only if a condition is true.",          category: "LogicBranching", icon: GitBranch,         inputs: ["input"],      outputs: ["pass"], badges: ["popular"] },
  { type: "detections_filter",    label: "Detections Filter",     description: "Keep detections matching a predicate.",         category: "LogicBranching", icon: Filter,            inputs: ["detections"], outputs: ["filtered"] },
  { type: "overlap_filter",       label: "Overlap Filter",        description: "Filter detections by IoU overlap.",             category: "LogicBranching", icon: Filter,            inputs: ["detections"], outputs: ["filtered"] },
  { type: "confidence_filter",    label: "Confidence Filter",     description: "Drop detections below a confidence threshold.", category: "LogicBranching", icon: SlidersHorizontal, inputs: ["detections"], outputs: ["filtered"] },
  { type: "rate_limiter",         label: "Rate Limiter",          description: "Cap invocations per second.",                   category: "LogicBranching", icon: Pause,             inputs: ["input"],      outputs: ["pass"] },
  { type: "delta_filter",         label: "Delta Filter",          description: "Pass through only when the value changes.",     category: "LogicBranching", icon: TrendingUp,        inputs: ["value"],      outputs: ["changed"] },
  { type: "detections_consensus", label: "Detections Consensus",  description: "Vote across multiple model outputs.",           category: "LogicBranching", icon: Combine,           inputs: ["detections"], outputs: ["detections"] },
  { type: "if_else",              label: "If / Else",             description: "Branch flow on a condition.",                   category: "LogicBranching", icon: GitBranch,         inputs: ["input"],      outputs: ["true", "false"] },
  { type: "switch_case",          label: "Switch / Case",         description: "Route to one of many paths.",                   category: "LogicBranching", icon: Split,             inputs: ["input"],      outputs: ["a", "b", "c", "default"] },
  { type: "time_window",          label: "Time Window",           description: "Active only during specified hours.",           category: "LogicBranching", icon: Clock,             inputs: ["input"],      outputs: ["pass"] },
];

/* ════════════════════════════════════════════════════════════════════
   DATA STORAGE (9)
   ════════════════════════════════════════════════════════════════════ */

const DATA_STORAGE: BlockDef[] = [
  { type: "platform_dataset_upload", label: "Platform Dataset Upload", description: "Upload annotated frames to your platform dataset.", category: "DataStorage", icon: Cloud,    inputs: ["image", "detections"], outputs: ["upload_id"], badges: ["popular"] },
  { type: "webhook_sink",     label: "Webhook Sink",            description: "POST data to a webhook URL.",               category: "DataStorage", icon: Webhook,      inputs: ["data"],                outputs: ["response"] },
  { type: "platform_events",  label: "Platform Vision Events",  description: "Emit structured workflow events to the platform.", category: "DataStorage", icon: Sparkles,     inputs: ["data"],                outputs: ["event_id"] },
  { type: "csv_formatter",    label: "CSV Formatter",           description: "Format structured data as CSV.",            category: "DataStorage", icon: FileOutput,   inputs: ["data"],                outputs: ["csv"] },
  { type: "local_file_sink",  label: "Local File Sink",         description: "Write data to the local filesystem.",       category: "DataStorage", icon: FileOutput,   inputs: ["data"],                outputs: [] },
  { type: "s3_sink",          label: "S3 Sink",                 description: "Upload data to AWS S3.",                    category: "DataStorage", icon: Cloud,        inputs: ["data"],                outputs: [] },
  { type: "database",         label: "Database",                description: "Insert results into a database.",           category: "DataStorage", icon: Database,     inputs: ["data"],                outputs: ["stored"] },
  { type: "data_aggregator",  label: "Data Aggregator",         description: "Aggregate data over a rolling window.",     category: "DataStorage", icon: DbIcon,       inputs: ["data"],                outputs: ["aggregated"] },
  { type: "snapshot",         label: "Snapshot",                description: "Save a frame as an image to disk.",         category: "DataStorage", icon: ImageDown,    inputs: ["image"],               outputs: ["path"] },
  { type: "record",           label: "Record Clip",             description: "Record a video clip.",                      category: "DataStorage", icon: Clapperboard, inputs: ["image"],               outputs: ["clip"] },
];

/* ════════════════════════════════════════════════════════════════════
   NOTIFICATION (8)
   ════════════════════════════════════════════════════════════════════ */

const NOTIFICATION: BlockDef[] = [
  { type: "email",          label: "Email Notification",    description: "Send an email.",                       category: "Notification", icon: Mail,           inputs: ["trigger"], outputs: ["sent"], badges: ["popular"] },
  { type: "twilio_sms",     label: "Twilio SMS",            description: "Send an SMS via Twilio.",              category: "Notification", icon: Smartphone,     inputs: ["trigger"], outputs: ["sent"] },
  { type: "whatsapp",       label: "WhatsApp",              description: "Send a WhatsApp message.",             category: "Notification", icon: MessageCircle,  inputs: ["trigger"], outputs: ["sent"] },
  { type: "phone_call",     label: "Phone Call",            description: "Make an automated voice call.",        category: "Notification", icon: PhoneCall,      inputs: ["trigger"], outputs: ["sent"] },
  { type: "telegram",       label: "Telegram",              description: "Send a Telegram message.",             category: "Notification", icon: Send,           inputs: ["trigger"], outputs: ["sent"] },
  { type: "slack",          label: "Slack Notification",    description: "Post to a Slack channel.",             category: "Notification", icon: Hash,           inputs: ["trigger"], outputs: ["sent"] },
  { type: "teams",          label: "Microsoft Teams",       description: "Post to a Teams channel.",             category: "Notification", icon: Users2,         inputs: ["trigger"], outputs: ["sent"] },
  { type: "google_chat",    label: "Google Chat",           description: "Post to a Google Chat space.",         category: "Notification", icon: MessagesSquare, inputs: ["trigger"], outputs: ["sent"] },
  { type: "push",           label: "Push Notification",     description: "Send a mobile push.",                  category: "Notification", icon: Bell,           inputs: ["trigger"], outputs: ["sent"] },
  { type: "in_app_alert",   label: "In-App Alert",          description: "Alert inside the platform.",           category: "Notification", icon: BellRing,       inputs: ["trigger"], outputs: ["sent"] },
  { type: "ticket",         label: "Ticket",                description: "Create a Jira/ServiceNow ticket.",     category: "Notification", icon: Ticket,         inputs: ["trigger"], outputs: ["ticket_id"] },
  { type: "custom_webhook", label: "Custom Webhook",        description: "POST JSON to a URL on trigger.",       category: "Notification", icon: Webhook,        inputs: ["trigger"], outputs: ["response"] },
];

/* ════════════════════════════════════════════════════════════════════
   TRANSFORMATION (11)
   ════════════════════════════════════════════════════════════════════ */

const TRANSFORMATION: BlockDef[] = [
  { type: "dynamic_crop",         label: "Dynamic Crop",               description: "Crop an image per detection.",              category: "Transformation", icon: Crop,      inputs: ["image", "detections"], outputs: ["crops"] },
  { type: "static_crop",          label: "Absolute Static Crop",       description: "Crop a fixed pixel region.",                category: "Transformation", icon: Crop,      inputs: ["image"], outputs: ["image"] },
  { type: "relative_crop",        label: "Relative Static Crop",       description: "Crop a fixed ratio region.",                category: "Transformation", icon: Crop,      inputs: ["image"], outputs: ["image"] },
  { type: "camera_calibration",   label: "Camera Calibration",         description: "Undistort using intrinsic parameters.",     category: "Transformation", icon: Maximize,  inputs: ["image"], outputs: ["image"] },
  { type: "qr_generate",          label: "QR Code Generator",          description: "Generate a QR code image from text.",       category: "Transformation", icon: QrCode,    inputs: ["text"],  outputs: ["image"] },
  { type: "detection_offset",     label: "Detection Offset",           description: "Shift or expand bounding boxes.",           category: "Transformation", icon: Move,      inputs: ["detections"], outputs: ["detections"] },
  { type: "detections_transform", label: "Detections Transformation",  description: "Map detection coordinates.",                category: "Transformation", icon: RefreshCw, inputs: ["detections"], outputs: ["detections"] },
  { type: "bounding_rect",        label: "Bounding Rectangle",         description: "Derive a box from a mask contour.",         category: "Transformation", icon: Square,    inputs: ["masks"],      outputs: ["detections"] },
  { type: "detections_merge",     label: "Detections Merge",           description: "Merge overlapping detections.",             category: "Transformation", icon: GitMerge,  inputs: ["detections"], outputs: ["detections"] },
  { type: "detections_combine",   label: "Detections Combine",         description: "Combine from multiple models.",             category: "Transformation", icon: Combine,   inputs: ["detections"], outputs: ["detections"] },
  { type: "stitch_images",        label: "Stitch Images",              description: "Panorama / grid stitching.",                category: "Transformation", icon: Grid3X3,   inputs: ["images"], outputs: ["image"] },
  { type: "resize",               label: "Resize",                     description: "Resize image to target dimensions.",        category: "Transformation", icon: Ruler,     inputs: ["image"], outputs: ["image"] },
];

/* ════════════════════════════════════════════════════════════════════
   CLASSICAL CV (14)
   ════════════════════════════════════════════════════════════════════ */

const CLASSICAL_CV: BlockDef[] = [
  { type: "image_preprocess",     label: "Image Preprocessing",    description: "Resize / normalize / pad.",            category: "ClassicalCV", icon: Ruler,       inputs: ["image"], outputs: ["image"] },
  { type: "image_threshold",      label: "Image Threshold",        description: "Binarize with a threshold.",           category: "ClassicalCV", icon: Blend,       inputs: ["image"], outputs: ["image"] },
  { type: "image_blur",           label: "Image Blur",             description: "Gaussian / median blur.",              category: "ClassicalCV", icon: Droplet,     inputs: ["image"], outputs: ["image"] },
  { type: "grayscale",            label: "Image Convert Grayscale",description: "Desaturate an image.",                 category: "ClassicalCV", icon: Contrast,    inputs: ["image"], outputs: ["image"] },
  { type: "contrast_eq",          label: "Contrast Equalization",  description: "Histogram equalization.",              category: "ClassicalCV", icon: Contrast,    inputs: ["image"], outputs: ["image"] },
  { type: "morphological",        label: "Morphological",          description: "Erode / dilate / open / close.",       category: "ClassicalCV", icon: Blend,       inputs: ["image"], outputs: ["image"] },
  { type: "image_contours",       label: "Image Contours",         description: "Find contours in an image.",           category: "ClassicalCV", icon: ScanSearch,  inputs: ["image"], outputs: ["contours"] },
  { type: "template_match",       label: "Template Matching",      description: "Find a template in an image.",         category: "ClassicalCV", icon: ScanSearch,  inputs: ["image", "template"], outputs: ["matches"] },
  { type: "dominant_color",       label: "Dominant Color",         description: "K-means dominant hues.",               category: "ClassicalCV", icon: Palette,     inputs: ["image"], outputs: ["colors"] },
  { type: "pixel_color_count",    label: "Pixel Color Count",      description: "Count pixels by color bucket.",        category: "ClassicalCV", icon: PaintBucket, inputs: ["image"], outputs: ["counts"] },
  { type: "sift_compare",         label: "SIFT Comparison",        description: "SIFT feature matching.",               category: "ClassicalCV", icon: CircleDot,   inputs: ["image", "image"], outputs: ["similarity"] },
  { type: "camera_focus",         label: "Camera Focus",           description: "Laplacian blur metric.",               category: "ClassicalCV", icon: Eye,         inputs: ["image"], outputs: ["focus_score"] },
  { type: "size_measurement",     label: "Size Measurement",       description: "Measure object size.",                 category: "ClassicalCV", icon: Ruler,       inputs: ["detections"], outputs: ["size"] },
  { type: "distance_measurement", label: "Distance Measurement",   description: "Measure distance between detections.", category: "ClassicalCV", icon: Ruler,       inputs: ["detections"], outputs: ["distance"] },
  { type: "mask_area_measurement",label: "Mask Area Measurement",  description: "Measure the area of detected masks and optionally convert to real-world units.", category: "ClassicalCV", icon: Ruler, inputs: ["masks"], outputs: ["area"] },
];

/* ════════════════════════════════════════════════════════════════════
   VIDEO (13)
   ════════════════════════════════════════════════════════════════════ */

const VIDEO: BlockDef[] = [
  { type: "bytetrack",             label: "ByteTrack Tracker",       description: "High-performance multi-object tracker.",       category: "Video", icon: Target,     inputs: ["detections"], outputs: ["tracks"], badges: ["popular"] },
  { type: "sort_tracker",          label: "SORT Tracker",            description: "Kalman-filter-based tracker.",                 category: "Video", icon: Target,     inputs: ["detections"], outputs: ["tracks"] },
  { type: "ocsort_tracker",        label: "OC-SORT Tracker",         description: "Occlusion-robust SORT variant.",               category: "Video", icon: Target,     inputs: ["detections"], outputs: ["tracks"] },
  { type: "time_in_zone",          label: "Time in Zone",            description: "Measure dwell time inside a polygon.",         category: "Video", icon: Timer,      inputs: ["tracks"],     outputs: ["dwell"] },
  { type: "line_counter",          label: "Line Counter",            description: "Count line crossings.",                        category: "Video", icon: GitBranch,  inputs: ["tracks"],     outputs: ["crossings"] },
  { type: "velocity",              label: "Velocity",                description: "Compute speed / direction of objects.",        category: "Video", icon: Gauge,      inputs: ["tracks"],     outputs: ["velocity"] },
  { type: "ptz_tracking_onvif",    label: "PTZ Tracking (ONVIF)",    description: "Control an ONVIF-compatible PTZ camera to follow a tracked object.", category: "Video", icon: Camera, inputs: ["tracks"], outputs: ["commands"] },
  { type: "path_deviation",        label: "Path Deviation",          description: "Detect route anomalies.",                      category: "Video", icon: Milestone,  inputs: ["tracks"],     outputs: ["deviation"] },
  { type: "detections_stabilizer", label: "Detections Stabilizer",   description: "Smooth jittery bounding boxes.",               category: "Video", icon: Activity,   inputs: ["detections"], outputs: ["detections"] },
  { type: "motion_detection",      label: "Motion Detection",        description: "Detect motion regions.",                       category: "Video", icon: Play,       inputs: ["image"],      outputs: ["motion"] },
  { type: "background_subtract",   label: "Background Subtraction",  description: "Foreground mask via background model.",        category: "Video", icon: LayersIcon, inputs: ["image"],      outputs: ["mask"] },
  { type: "buffer",                label: "Buffer",                  description: "Hold the N most recent frames.",               category: "Video", icon: PauseCircle, inputs: ["image"],     outputs: ["image"] },
  { type: "reid",                  label: "Re-ID",                   description: "Re-identify objects across cameras.",          category: "Video", icon: UserCheck,  inputs: ["tracks"],     outputs: ["identity"] },
  { type: "identify_outliers",     label: "Identify Outliers",       description: "Flag outlier detections.",                     category: "Video", icon: TrendingUp, inputs: ["detections"], outputs: ["outliers"] },
  { type: "identify_changes",      label: "Identify Changes",        description: "Identify changes compared to prior frames via embedding distance.", category: "Video", icon: GitCompare, inputs: ["embedding"], outputs: ["changes"] },
];

/* ════════════════════════════════════════════════════════════════════
   ADVANCED (14)
   ════════════════════════════════════════════════════════════════════ */

const ADVANCED: BlockDef[] = [
  { type: "property_def",         label: "Property Definition",     description: "Define a named property.",              category: "Advanced", icon: Variable,   inputs: ["input"], outputs: ["value"] },
  { type: "expression",           label: "Expression",              description: "Evaluate a formula on inputs.",         category: "Advanced", icon: Calculator, inputs: ["input"], outputs: ["value"] },
  { type: "perspective_correct",  label: "Perspective Correction",  description: "Warp using a homography.",              category: "Advanced", icon: Maximize,   inputs: ["image"], outputs: ["image"] },
  { type: "dynamic_zone",         label: "Dynamic Zone",            description: "Derive zones from polygon detections.", category: "Advanced", icon: Hexagon,    inputs: ["detections"], outputs: ["zones"] },
  { type: "cosine_similarity",    label: "Cosine Similarity",       description: "Similarity between two embeddings.",    category: "Advanced", icon: Compass,    inputs: ["embedding", "embedding"], outputs: ["similarity"] },
  { type: "json_parser",          label: "JSON Parser",             description: "Parse a JSON string.",                  category: "Advanced", icon: Code2,      inputs: ["text"], outputs: ["value"] },
  { type: "vlm_as_classifier",    label: "VLM as Classifier",       description: "Use VLM output as classification.",     category: "Advanced", icon: Brain,      inputs: ["response"], outputs: ["class"] },
  { type: "vlm_as_detector",      label: "VLM as Detector",         description: "Parse bounding boxes from VLM output.", category: "Advanced", icon: Brain,      inputs: ["response"], outputs: ["detections"] },
  { type: "dimension_collapse",   label: "Dimension Collapse",      description: "Collapse a tensor dim.",                category: "Advanced", icon: Layers,     inputs: ["tensor"], outputs: ["tensor"] },
  { type: "first_non_empty",      label: "First Non-Empty",         description: "Pick the first non-empty value.",       category: "Advanced", icon: Shuffle,    inputs: ["value", "value"], outputs: ["value"] },
  { type: "image_slicer",         label: "Image Slicer",            description: "Slice image into tiles for SAHI.",      category: "Advanced", icon: Boxes,      inputs: ["image"], outputs: ["tiles"] },
  { type: "cache_get",            label: "Cache Get",               description: "Read a value from cache.",              category: "Advanced", icon: DbIcon,     inputs: ["key"], outputs: ["value"] },
  { type: "cache_set",            label: "Cache Set",               description: "Write a value to cache.",               category: "Advanced", icon: DbIcon,     inputs: ["key", "value"], outputs: ["ok"] },
  { type: "custom_python",        label: "Custom Python",           description: "Run inline Python on inputs.",          category: "Advanced", icon: Code2,      inputs: ["input"], outputs: ["output"] },
  { type: "debug",                label: "Debug",                   description: "Inspect values at runtime.",            category: "Advanced", icon: Bug,        inputs: ["input"], outputs: [] },
  { type: "for_each",             label: "For Each",                description: "Iterate over a list.",                  category: "Advanced", icon: Repeat2,    inputs: ["list"],  outputs: ["item"] },
  { type: "parallel",             label: "Parallel",                description: "Run two branches at once.",             category: "Advanced", icon: Shuffle,    inputs: ["input"], outputs: ["a", "b"] },
  { type: "merge",                label: "Merge",                   description: "Combine two branches.",                 category: "Advanced", icon: GitMerge,   inputs: ["a", "b"], outputs: ["merged"] },
  { type: "retry",                label: "Retry",                   description: "Retry on failure.",                     category: "Advanced", icon: RefreshCw,  inputs: ["input"], outputs: ["output"] },
  { type: "batch_collect",        label: "Batch Collect",           description: "Wait for N results.",                   category: "Advanced", icon: Package,    inputs: ["input"], outputs: ["batch"] },
  { type: "delay",                label: "Delay",                   description: "Wait before continuing.",               category: "Advanced", icon: Pause,      inputs: ["input"], outputs: ["output"] },
  { type: "transform",            label: "Transform",               description: "Reshape data.",                         category: "Advanced", icon: Repeat,     inputs: ["input"], outputs: ["output"] },
];

/* ════════════════════════════════════════════════════════════════════
   INDUSTRIAL INTEGRATION (8) — PLCs, OT protocols, factory floor I/O
   ════════════════════════════════════════════════════════════════════ */

const INDUSTRIAL_INTEGRATION: BlockDef[] = [
  { type: "plc_read",        label: "PLC Read",          description: "Read tags from a Siemens/Rockwell/Beckhoff PLC.",        category: "IndustrialIntegration", icon: Factory,     inputs: [],          outputs: ["value"], badges: ["popular"] },
  { type: "plc_write",       label: "PLC Write",         description: "Write tag values to a PLC on trigger.",                  category: "IndustrialIntegration", icon: Factory,     inputs: ["trigger"], outputs: ["ok"],    badges: ["popular"] },
  { type: "opcua_read",      label: "OPC UA Read",       description: "Read a node from an OPC UA server.",                     category: "IndustrialIntegration", icon: Cable,       inputs: [],          outputs: ["value"] },
  { type: "opcua_write",     label: "OPC UA Write",      description: "Write to an OPC UA node.",                               category: "IndustrialIntegration", icon: Cable,       inputs: ["trigger"], outputs: ["ok"] },
  { type: "modbus_read",     label: "Modbus Read",       description: "Read Modbus RTU/TCP holding registers.",                 category: "IndustrialIntegration", icon: GaugeIcon,   inputs: [],          outputs: ["value"] },
  { type: "modbus_write",    label: "Modbus Write",      description: "Write to a Modbus register.",                            category: "IndustrialIntegration", icon: GaugeIcon,   inputs: ["trigger"], outputs: ["ok"] },
  { type: "mqtt_publish",    label: "MQTT Publish",      description: "Publish a message to an MQTT broker.",                   category: "IndustrialIntegration", icon: RadioIcon,   inputs: ["trigger"], outputs: ["sent"] },
  { type: "mqtt_subscribe",  label: "MQTT Subscribe",    description: "Receive messages from an MQTT topic.",                   category: "IndustrialIntegration", icon: Wifi,        inputs: [],          outputs: ["payload"] },
  { type: "gpio_trigger",    label: "GPIO Trigger",      description: "Toggle a GPIO pin on a gateway device.",                 category: "IndustrialIntegration", icon: CpuIcon,     inputs: ["trigger"], outputs: ["ok"] },
];

/* ════════════════════════════════════════════════════════════════════
   CUSTOM (9) — escape hatches for anything the built-in blocks don't cover
   ════════════════════════════════════════════════════════════════════ */

const CUSTOM: BlockDef[] = [
  // Code execution
  { type: "custom_python_block", label: "Custom Python Block", description: "Run inline Python to process any input.",                category: "Custom", icon: CodeXml,        inputs: ["input"], outputs: ["output"], badges: ["popular"] },
  { type: "custom_js_block",     label: "Custom JS Block",     description: "Run inline JavaScript on inputs.",                       category: "Custom", icon: PenTool,        inputs: ["input"], outputs: ["output"] },
  { type: "custom_shell",        label: "Shell Command",       description: "Run a shell command with input substitution.",           category: "Custom", icon: Terminal,       inputs: ["input"], outputs: ["stdout"] },

  // Data shaping
  { type: "json_transform",      label: "JSON Transform",      description: "Reshape data with a JSONata / JMESPath expression.",     category: "Custom", icon: FileJson,       inputs: ["input"], outputs: ["output"] },
  { type: "custom_expression",   label: "Custom Expression",   description: "Evaluate a math / logic formula on fields.",             category: "Custom", icon: FunctionSquare, inputs: ["input"], outputs: ["value"] },

  // External integrations
  { type: "custom_http",         label: "HTTP Request",        description: "Call any REST endpoint with custom headers/body.",       category: "Custom", icon: Globe2,         inputs: ["trigger"], outputs: ["response"], badges: ["popular"] },
  { type: "custom_sql",          label: "SQL Query",           description: "Run a parameterized query on a connected database.",     category: "Custom", icon: DatabaseIcon,   inputs: ["params"], outputs: ["rows"] },

  // Models & templates
  { type: "custom_model_loader", label: "Custom Model Loader", description: "Load your own ONNX / TensorRT / TorchScript model.",     category: "Custom", icon: UploadCloud,    inputs: ["image"], outputs: ["predictions"] },
  { type: "reusable_template",   label: "Reusable Template",   description: "Wrap a sub-graph as a single reusable block.",           category: "Custom", icon: Puzzle,         inputs: ["input"], outputs: ["output"] },
];

/* ════════════════════════════════════════════════════════════════════
   Catalog
   ════════════════════════════════════════════════════════════════════ */

export const BLOCK_CATALOG: Record<BlockCategory, (BlockDef | ArchBlockDef)[]> = {
  Model: MODEL,
  Visualization: VISUALIZATION,
  LogicBranching: LOGIC,
  DataStorage: DATA_STORAGE,
  Notification: NOTIFICATION,
  Transformation: TRANSFORMATION,
  ClassicalCV: CLASSICAL_CV,
  Video: VIDEO,
  Advanced: ADVANCED,
  IndustrialIntegration: INDUSTRIAL_INTEGRATION,
  Custom: CUSTOM,
};

export const ALL_PRIMITIVES: BlockDef[] = [
  ...MODEL, ...VISUALIZATION, ...LOGIC, ...DATA_STORAGE, ...NOTIFICATION,
  ...TRANSFORMATION, ...CLASSICAL_CV, ...VIDEO, ...ADVANCED,
  ...INDUSTRIAL_INTEGRATION, ...CUSTOM,
];

export function findBlockDef(type: string): BlockDef | undefined {
  return ALL_PRIMITIVES.find((b) => b.type === type);
}

export function isArchBlock(_def: BlockDef | ArchBlockDef): _def is ArchBlockDef {
  return false;
}
