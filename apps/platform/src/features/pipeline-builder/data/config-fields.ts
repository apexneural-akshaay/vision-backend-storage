import type { ConfigField } from "../types/block.types";

/* ════════════════════════════════════════════════════════════════════
   Production-grade config fields per block.

   Each block exposes:
   - Required fields (shown up front, with * marker)
   - Additional Properties (collapsed, advanced tuning)

   Kept consistent with Roboflow / Supervision conventions where applicable
   (NMS IoU = 0.45, confidence = 0.4 default, COCO class names, etc.).
   ════════════════════════════════════════════════════════════════════ */

// ─────────────────────────────────────────────────────────────────────
// Shared option sets (reused across many blocks)
// ─────────────────────────────────────────────────────────────────────
const COLOR_PALETTES = ["DEFAULT", "ROBOFLOW", "LEGACY", "MATPLOTLIB_VIRIDIS", "MATPLOTLIB_PLASMA", "MATPLOTLIB_INFERNO", "MATPLOTLIB_MAGMA", "MATPLOTLIB_HSV", "CUSTOM"];
const POSITIONS = ["TOP_LEFT", "TOP_CENTER", "TOP_RIGHT", "CENTER_LEFT", "CENTER", "CENTER_RIGHT", "BOTTOM_LEFT", "BOTTOM_CENTER", "BOTTOM_RIGHT"];
const TEXT_COLORS = ["AUTO", "WHITE", "BLACK", "RED", "GREEN", "BLUE", "YELLOW", "ORANGE", "PURPLE"];
const DEVICES = ["auto", "cpu", "cuda:0", "cuda:1", "mps"];
const IMAGE_SIZES = ["auto", "320", "416", "512", "640", "736", "960", "1024", "1280"];
const TIMEZONES = ["UTC", "America/New_York", "America/Los_Angeles", "Europe/London", "Europe/Berlin", "Asia/Kolkata", "Asia/Dubai", "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney"];

// ─────────────────────────────────────────────────────────────────────
// CONFIG FIELDS PER BLOCK TYPE
// ─────────────────────────────────────────────────────────────────────
export const CONFIG_FIELDS: Record<string, ConfigField[]> = {

  // ═══════════════════════════════════════════════════════════════════
  // SOURCES (Input / Trigger)
  // ═══════════════════════════════════════════════════════════════════
  // ═══════════════════════════════════════════════════════════════════
  // MODEL — Inference blocks
  // ═══════════════════════════════════════════════════════════════════
  object_detect: [
    { key: "model", label: "Model", description: "Platform model identifier.", type: "text", required: true },
    { key: "confidence", label: "Confidence threshold", description: "Drop predictions below this score.", placeholder: "0.4", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "classes", label: "Filter classes", description: "Comma-separated class names to keep (blank = all).", placeholder: "person,car,truck", type: "text" },
    { key: "iouThreshold", label: "NMS IoU", description: "IoU threshold for Non-Maximum Suppression.", placeholder: "0.45", type: "slider", min: 0, max: 1, step: 0.05, group: "Additional Properties" },
    { key: "maxDetections", label: "Max detections", description: "Maximum number of detections to return per image.", placeholder: "300", type: "number", min: 1, max: 1000, group: "Additional Properties" },
    { key: "maxCandidates", label: "Max candidates", description: "Maximum number of candidates considered by NMS.", placeholder: "3000", type: "number", min: 10, max: 10000, group: "Additional Properties" },
    { key: "classAgnosticNms", label: "Class-agnostic NMS", description: "Apply NMS across classes rather than per-class.", type: "toggle", group: "Additional Properties" },
    { key: "imageSize", label: "Inference size", description: "Resize input to this side length before inference.", type: "select", options: IMAGE_SIZES, group: "Additional Properties" },
    { key: "device", label: "Device", type: "select", options: DEVICES, group: "Additional Properties" },
    { key: "disableActiveLearning", label: "Disable active learning", description: "Skip project-level active learning sampling.", type: "toggle", group: "Additional Properties" },
    { key: "activeLearningDataset", label: "Active learning dataset", description: "Target dataset for active learning, if enabled.", placeholder: "ds-people-v5", type: "text", group: "Additional Properties" },
  ],

  instance_segment: [
    { key: "model", label: "Model", description: "Segmentation model identifier.", type: "text", required: true },
    { key: "confidence", label: "Confidence", placeholder: "0.4", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "classes", label: "Filter classes", placeholder: "person,car", type: "text" },
    { key: "iouThreshold", label: "NMS IoU", placeholder: "0.45", type: "slider", min: 0, max: 1, step: 0.05, group: "Additional Properties" },
    { key: "maskThreshold", label: "Mask threshold", description: "Cutoff applied to the mask probability map.", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05, group: "Additional Properties" },
    { key: "maxDetections", label: "Max detections", placeholder: "100", type: "number", min: 1, max: 1000, group: "Additional Properties" },
    { key: "maskStrategy", label: "Mask strategy", description: "How masks are decoded.", type: "select", options: ["FAST", "ACCURATE"], group: "Additional Properties" },
    { key: "device", label: "Device", type: "select", options: DEVICES, group: "Additional Properties" },
  ],

  classify: [
    { key: "model", label: "Model", type: "text", required: true },
    { key: "confidence", label: "Confidence", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "topK", label: "Top K", description: "Return the K highest-scoring labels.", placeholder: "1", type: "number", min: 1, max: 20, group: "Additional Properties" },
    { key: "device", label: "Device", type: "select", options: DEVICES, group: "Additional Properties" },
  ],

  multi_classify: [
    { key: "model", label: "Model", type: "text", required: true },
    { key: "threshold", label: "Label threshold", description: "Per-label confidence cutoff.", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "classes", label: "Return classes", description: "Only return these classes (blank = all).", placeholder: "helmet,vest,boots", type: "textarea", group: "Additional Properties" },
    { key: "device", label: "Device", type: "select", options: DEVICES, group: "Additional Properties" },
  ],

  semantic_segment: [
    { key: "model", label: "Model", type: "text", required: true },
    { key: "outputFormat", label: "Output format", type: "select", options: ["CLASS_MAP", "PROBABILITY_MAP", "BOTH"] },
    { key: "classes", label: "Filter classes", placeholder: "road,sky,car", type: "text" },
    { key: "device", label: "Device", type: "select", options: DEVICES, group: "Additional Properties" },
  ],

  keypoint_detect: [
    { key: "model", label: "Model", type: "text", required: true },
    { key: "confidence", label: "Confidence", placeholder: "0.4", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "minKeypointConfidence", label: "Min keypoint confidence", description: "Drop individual keypoints below this score.", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "skeleton", label: "Skeleton", type: "select", options: ["coco-17", "body-25", "halpe-26", "whole-body-133", "custom"], group: "Additional Properties" },
    { key: "device", label: "Device", type: "select", options: DEVICES, group: "Additional Properties" },
  ],

  face_detect: [
    { key: "model", label: "Model", type: "select", options: ["yunet", "retinaface", "scrfd", "yolov8-face", "mtcnn"], required: true },
    { key: "confidence", label: "Confidence", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "minFaceSize", label: "Min face size (px)", description: "Ignore faces smaller than this in pixels.", placeholder: "40", type: "number", min: 10, max: 1000, group: "Additional Properties" },
    { key: "maxFaces", label: "Max faces", placeholder: "100", type: "number", min: 1, max: 500, group: "Additional Properties" },
    { key: "returnLandmarks", label: "Return landmarks", description: "Include 5-point face landmarks.", type: "toggle", group: "Additional Properties" },
    { key: "returnEmbedding", label: "Return embedding", description: "Include face embedding for Re-ID.", type: "toggle", group: "Additional Properties" },
  ],

  plate_detect: [
    { key: "model", label: "Model", type: "select", options: ["plate-yolo", "wpod-net", "craft-plate"], required: true },
    { key: "confidence", label: "Confidence", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "region", label: "Region hint", description: "Geographic plate format.", type: "select", options: ["AUTO", "IN", "US", "EU", "UK", "CN", "KR", "JP", "AU", "BR"] },
  ],

  depth_estimate: [
    { key: "model", label: "Model", type: "select", options: ["midas-v3-small", "midas-v3-large", "dpt-large", "dpt-hybrid", "zoe-depth"], required: true },
    { key: "outputFormat", label: "Output format", type: "select", options: ["DEPTH_MAP", "NORMALIZED", "METRIC_METERS"] },
  ],

  gaze_detect: [
    { key: "model", label: "Model", type: "select", options: ["l2cs-net", "eth-xgaze", "gaze360"], required: true },
    { key: "confidence", label: "Confidence", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05 },
  ],

  // ── VLMs ────────────────────────────────────────────────────────────
  claude_vision: [
    { key: "apiKey", label: "API key", description: "Anthropic API key (sk-ant-...).", type: "password", required: true },
    { key: "model", label: "Model", type: "select", options: ["claude-opus-4-7", "claude-sonnet-4-6", "claude-haiku-4-5"], required: true },
    { key: "prompt", label: "Prompt", description: "Instructions applied to every input image.", placeholder: "Describe any safety hazards you see.", type: "textarea", required: true },
    { key: "maxTokens", label: "Max tokens", placeholder: "1024", type: "number", min: 1, max: 8192, group: "Additional Properties" },
    { key: "temperature", label: "Temperature", description: "0 = deterministic, 1 = creative.", placeholder: "0.2", type: "slider", min: 0, max: 1, step: 0.05, group: "Additional Properties" },
    { key: "systemPrompt", label: "System prompt", type: "textarea", group: "Additional Properties" },
  ],

  gemini_vision: [
    { key: "apiKey", label: "API key", type: "password", required: true },
    { key: "model", label: "Model", type: "select", options: ["gemini-2.5-pro", "gemini-2.5-flash", "gemini-1.5-pro", "gemini-1.5-flash"], required: true },
    { key: "prompt", label: "Prompt", type: "textarea", required: true },
    { key: "maxTokens", label: "Max tokens", placeholder: "1024", type: "number", group: "Additional Properties" },
    { key: "temperature", label: "Temperature", type: "slider", min: 0, max: 2, step: 0.1, group: "Additional Properties" },
  ],

  openai_vision: [
    { key: "apiKey", label: "API key", description: "OpenAI API key (sk-...).", type: "password", required: true },
    { key: "model", label: "Model", type: "select", options: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo"], required: true },
    { key: "prompt", label: "Prompt", type: "textarea", required: true },
    { key: "maxTokens", label: "Max tokens", placeholder: "1024", type: "number", group: "Additional Properties" },
    { key: "temperature", label: "Temperature", type: "slider", min: 0, max: 2, step: 0.1, group: "Additional Properties" },
    { key: "detail", label: "Image detail", description: "Token spend vs accuracy trade-off.", type: "select", options: ["auto", "low", "high"], group: "Additional Properties" },
  ],

  florence2: [
    { key: "task", label: "Task", description: "Florence-2 is multi-task; pick one.", type: "select", options: ["CAPTION", "DETAILED_CAPTION", "MORE_DETAILED_CAPTION", "OBJECT_DETECTION", "DENSE_REGION_CAPTION", "OCR", "OCR_WITH_REGION", "PHRASE_GROUNDING", "REFERRING_EXPRESSION_SEGMENTATION"], required: true },
    { key: "prompt", label: "Prompt", description: "Only used for PHRASE_GROUNDING / REFERRING_EXPRESSION.", type: "textarea" },
    { key: "device", label: "Device", type: "select", options: DEVICES, group: "Additional Properties" },
  ],

  qwen25_vl: [
    { key: "prompt", label: "Prompt", type: "textarea", required: true },
    { key: "maxTokens", label: "Max tokens", placeholder: "512", type: "number", group: "Additional Properties" },
    { key: "device", label: "Device", type: "select", options: DEVICES, group: "Additional Properties" },
  ],

  smolvlm2: [
    { key: "prompt", label: "Prompt", type: "textarea", required: true },
    { key: "maxTokens", label: "Max tokens", placeholder: "256", type: "number", group: "Additional Properties" },
    { key: "device", label: "Device", type: "select", options: DEVICES, group: "Additional Properties" },
  ],

  moondream2: [
    { key: "prompt", label: "Prompt", type: "textarea", required: true },
    { key: "device", label: "Device", type: "select", options: DEVICES, group: "Additional Properties" },
  ],

  qwen3_vl: [
    { key: "prompt", label: "Prompt", type: "textarea", required: true },
    { key: "maxTokens", label: "Max tokens", placeholder: "512", type: "number", group: "Additional Properties" },
    { key: "device", label: "Device", type: "select", options: DEVICES, group: "Additional Properties" },
  ],

  // ── Prompt-driven detection ─────────────────────────────────────────
  yolo_world: [
    { key: "classes", label: "Classes", description: "Open-vocabulary class prompts, one per line.", placeholder: "forklift\nsafety helmet\nspill", type: "textarea", required: true },
    { key: "confidence", label: "Confidence", placeholder: "0.25", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "iouThreshold", label: "NMS IoU", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05, group: "Additional Properties" },
    { key: "maxDetections", label: "Max detections", placeholder: "100", type: "number", group: "Additional Properties" },
  ],

  grounding_dino: [
    { key: "prompt", label: "Text prompt", description: "Natural language description. Separate entities with dots.", placeholder: "person . car . traffic light .", type: "textarea", required: true },
    { key: "boxThreshold", label: "Box threshold", placeholder: "0.35", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "textThreshold", label: "Text threshold", placeholder: "0.25", type: "slider", min: 0, max: 1, step: 0.05 },
  ],

  sam2: [
    { key: "promptType", label: "Prompt mode", type: "select", options: ["AUTOMATIC", "POINTS", "BOX", "MASK"], required: true },
    { key: "points", label: "Points", description: "JSON list: [[x,y,label],...] where label 1=foreground, 0=background.", placeholder: "[[300,200,1]]", type: "textarea" },
    { key: "box", label: "Box", description: "[x1,y1,x2,y2]", placeholder: "[100,100,400,400]", type: "text" },
    { key: "multimask", label: "Return multi-mask", description: "Return up to 3 mask hypotheses.", type: "toggle", group: "Additional Properties" },
  ],

  // ── Embeddings ──────────────────────────────────────────────────────
  clip_embedding: [
    { key: "model", label: "CLIP variant", type: "select", options: ["ViT-B/32", "ViT-B/16", "ViT-L/14", "ViT-L/14@336px", "RN50", "RN101"], required: true },
    { key: "normalize", label: "L2 normalize", description: "Unit-norm the output vector (recommended).", type: "toggle" },
  ],

  perception_encoder: [
    { key: "model", label: "Model variant", type: "select", options: ["PE-L14", "PE-G14"], required: true },
    { key: "normalize", label: "L2 normalize", type: "toggle" },
  ],

  clip_compare: [
    { key: "metric", label: "Similarity metric", type: "select", options: ["COSINE", "DOT_PRODUCT", "EUCLIDEAN"] },
    { key: "softmax", label: "Apply softmax", description: "Normalize similarities into probabilities.", type: "toggle" },
  ],

  // ── OCR ────────────────────────────────────────────────────────────
  ocr: [
    { key: "languages", label: "Languages", description: "Comma-separated ISO codes.", placeholder: "en,fr,de,hi", type: "text" },
    { key: "allowlist", label: "Character allowlist", description: "Only these chars will be recognized.", placeholder: "0-9A-Z", type: "text", group: "Additional Properties" },
    { key: "denylist", label: "Character denylist", placeholder: "", type: "text", group: "Additional Properties" },
    { key: "minConfidence", label: "Min confidence", placeholder: "0.3", type: "slider", min: 0, max: 1, step: 0.05, group: "Additional Properties" },
    { key: "paragraph", label: "Paragraph mode", description: "Group nearby text into paragraphs.", type: "toggle", group: "Additional Properties" },
  ],

  glm_ocr: [
    { key: "languages", label: "Languages", placeholder: "en,zh", type: "text" },
    { key: "minConfidence", label: "Min confidence", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05 },
  ],

  easyocr: [
    { key: "languages", label: "Languages", placeholder: "en,fr", type: "text", required: true },
    { key: "allowlist", label: "Character allowlist", type: "text", group: "Additional Properties" },
    { key: "minConfidence", label: "Min confidence", placeholder: "0.3", type: "slider", min: 0, max: 1, step: 0.05, group: "Additional Properties" },
  ],

  google_ocr: [
    { key: "apiKey", label: "API key", type: "password", required: true },
    { key: "featureType", label: "Feature type", type: "select", options: ["TEXT_DETECTION", "DOCUMENT_TEXT_DETECTION"] },
    { key: "languages", label: "Language hints", placeholder: "en,fr", type: "text" },
  ],

  barcode_qr: [
    { key: "formats", label: "Formats", description: "Comma-separated. Empty = all.", placeholder: "QR,EAN13,CODE128,DATAMATRIX", type: "text" },
    { key: "multi", label: "Multi-read", description: "Return multiple codes per frame.", type: "toggle" },
    { key: "charset", label: "Character set", type: "select", options: ["utf-8", "ascii", "iso-8859-1"], group: "Additional Properties" },
  ],

  qr_generate: [
    { key: "text", label: "Text", description: "String to encode in the QR code.", placeholder: "https://example.com", type: "textarea", required: true },
    { key: "errorCorrection", label: "Error correction", type: "select", options: ["L", "M", "Q", "H"] },
    { key: "size", label: "Size (px)", placeholder: "256", type: "number", min: 64, max: 2048 },
  ],

  anomaly_detect: [
    { key: "model", label: "Model", type: "select", options: ["padim", "patchcore", "fastflow", "draem"], required: true },
    { key: "sensitivity", label: "Sensitivity", description: "Higher = more sensitive to anomalies.", placeholder: "0.7", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "baselineGroup", label: "Baseline group", description: "Group of images that define 'normal'.", placeholder: "normal-ops", type: "text" },
    { key: "warmup", label: "Warm-up frames", description: "Collect this many frames before detecting.", placeholder: "100", type: "number", min: 10, max: 10000, group: "Additional Properties" },
  ],

  // ═══════════════════════════════════════════════════════════════════
  // VISUALIZATION — all blocks with granular Roboflow-style fields
  // ═══════════════════════════════════════════════════════════════════
  bounding_box_viz: [
    { key: "copyImage", label: "Copy image", description: "Create a copy of the image before drawing instead of mutating in place.", type: "toggle" },
    { key: "thickness", label: "Thickness", description: "Bounding box line thickness in pixels.", placeholder: "2", type: "slider", min: 1, max: 10, step: 1, group: "Additional Properties" },
    { key: "colorPalette", label: "Color palette", description: "Color set used to map class → color.", type: "select", options: COLOR_PALETTES, group: "Additional Properties" },
    { key: "paletteSize", label: "Palette size", description: "Number of colors in the palette.", placeholder: "12", type: "number", min: 1, max: 50, group: "Additional Properties" },
    { key: "customColors", label: "Custom colors", description: "Comma-separated hex codes when palette = CUSTOM.", placeholder: "#FF0000,#00FF00,#0000FF", type: "textarea", group: "Additional Properties" },
  ],

  polygon_viz: [
    { key: "copyImage", label: "Copy image", description: "Create a copy before drawing.", type: "toggle" },
    { key: "thickness", label: "Thickness", placeholder: "2", type: "slider", min: 1, max: 10, step: 1, group: "Additional Properties" },
    { key: "colorPalette", label: "Color palette", type: "select", options: COLOR_PALETTES, group: "Additional Properties" },
    { key: "paletteSize", label: "Palette size", placeholder: "12", type: "number", min: 1, max: 50, group: "Additional Properties" },
    { key: "customColors", label: "Custom colors", placeholder: "#FF0000,#00FF00", type: "textarea", group: "Additional Properties" },
  ],

  label_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "textScale", label: "Text scale", description: "Font size multiplier.", placeholder: "0.5", type: "slider", min: 0.1, max: 3, step: 0.1 },
    { key: "textThickness", label: "Text thickness", placeholder: "1", type: "number", min: 1, max: 5, group: "Additional Properties" },
    { key: "textPadding", label: "Text padding", description: "Padding inside the label box, in pixels.", placeholder: "10", type: "number", min: 0, max: 40, group: "Additional Properties" },
    { key: "textColor", label: "Text color", type: "select", options: TEXT_COLORS, group: "Additional Properties" },
    { key: "borderRadius", label: "Border radius", description: "Rounded label corners.", placeholder: "0", type: "number", min: 0, max: 30, group: "Additional Properties" },
    { key: "labelPosition", label: "Position", description: "Where the label sits relative to the detection.", type: "select", options: POSITIONS, group: "Additional Properties" },
    { key: "displayFormat", label: "Display format", description: "Template. Use {class}, {confidence}, {tracker_id}.", placeholder: "{class} {confidence}%", type: "text", group: "Additional Properties" },
    { key: "colorPalette", label: "Color palette", type: "select", options: COLOR_PALETTES, group: "Additional Properties" },
  ],

  classification_label_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "textScale", label: "Text scale", placeholder: "0.8", type: "slider", min: 0.1, max: 3, step: 0.1 },
    { key: "textThickness", label: "Text thickness", placeholder: "2", type: "number", min: 1, max: 5, group: "Additional Properties" },
    { key: "textColor", label: "Text color", type: "select", options: TEXT_COLORS, group: "Additional Properties" },
    { key: "backgroundColor", label: "Background color", type: "select", options: TEXT_COLORS, group: "Additional Properties" },
    { key: "position", label: "Position", type: "select", options: POSITIONS, group: "Additional Properties" },
    { key: "displayType", label: "Display type", description: "How multi-label results should be rendered.", type: "select", options: ["SINGLE", "MULTI_LABEL", "TOP_K"], group: "Additional Properties" },
    { key: "topK", label: "Top K", placeholder: "3", type: "number", min: 1, max: 10, group: "Additional Properties" },
  ],

  background_color_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "color", label: "Color", description: "Hex color applied to non-detection regions.", placeholder: "#000000", type: "text" },
    { key: "opacity", label: "Opacity", placeholder: "0.7", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "blurBackground", label: "Blur background", description: "Blur instead of a flat color.", type: "toggle", group: "Additional Properties" },
    { key: "blurKernelSize", label: "Blur kernel", placeholder: "15", type: "number", min: 3, max: 99, step: 2, group: "Additional Properties" },
  ],

  text_display: [
    { key: "text", label: "Text", description: "Static text or {{input.field}} template.", placeholder: "Hello world", type: "textarea", required: true },
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "position", label: "Position", type: "select", options: POSITIONS },
    { key: "textScale", label: "Text scale", placeholder: "1", type: "slider", min: 0.1, max: 5, step: 0.1, group: "Additional Properties" },
    { key: "textColor", label: "Text color", type: "select", options: TEXT_COLORS, group: "Additional Properties" },
    { key: "backgroundColor", label: "Background color", type: "select", options: ["NONE", ...TEXT_COLORS], group: "Additional Properties" },
    { key: "textThickness", label: "Text thickness", placeholder: "2", type: "number", min: 1, max: 5, group: "Additional Properties" },
  ],

  blur_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "kernelSize", label: "Kernel size", description: "Gaussian kernel size (odd integer).", placeholder: "25", type: "number", min: 3, max: 99, step: 2 },
    { key: "blurType", label: "Blur type", type: "select", options: ["GAUSSIAN", "MEDIAN", "PIXELATE"], group: "Additional Properties" },
    { key: "target", label: "Target", description: "What to blur.", type: "select", options: ["ALL_DETECTIONS", "FACES_ONLY", "SPECIFIC_CLASSES"], group: "Additional Properties" },
    { key: "classes", label: "Classes", description: "When target = SPECIFIC_CLASSES.", placeholder: "face,license_plate", type: "text", group: "Additional Properties" },
  ],

  pixelate_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "pixelSize", label: "Pixel size", description: "Larger = more pixelated.", placeholder: "10", type: "number", min: 2, max: 100 },
    { key: "target", label: "Target", type: "select", options: ["ALL_DETECTIONS", "FACES_ONLY", "SPECIFIC_CLASSES"], group: "Additional Properties" },
    { key: "classes", label: "Classes", placeholder: "face,license_plate", type: "text", group: "Additional Properties" },
  ],

  heatmap_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "opacity", label: "Opacity", placeholder: "0.6", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "radius", label: "Radius", description: "Gaussian radius around each tracked point.", placeholder: "20", type: "number", min: 5, max: 200, group: "Additional Properties" },
    { key: "decay", label: "Decay rate", description: "How quickly old frames fade.", placeholder: "0.95", type: "slider", min: 0.5, max: 1, step: 0.01, group: "Additional Properties" },
    { key: "colormap", label: "Colormap", type: "select", options: ["JET", "HOT", "VIRIDIS", "INFERNO", "PLASMA", "TURBO", "COOLWARM"], group: "Additional Properties" },
    { key: "resolution", label: "Grid resolution", type: "select", options: ["32x32", "64x64", "128x128", "256x256", "FULL"], group: "Additional Properties" },
  ],

  dot_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "radius", label: "Radius (px)", placeholder: "4", type: "number", min: 1, max: 50 },
    { key: "outlineThickness", label: "Outline thickness", placeholder: "0", type: "number", min: 0, max: 5, group: "Additional Properties" },
    { key: "position", label: "Anchor position", type: "select", options: ["CENTER", "TOP_CENTER", "BOTTOM_CENTER"], group: "Additional Properties" },
    { key: "colorPalette", label: "Color palette", type: "select", options: COLOR_PALETTES, group: "Additional Properties" },
  ],

  circle_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "thickness", label: "Thickness", placeholder: "2", type: "number", min: 1, max: 10 },
    { key: "colorPalette", label: "Color palette", type: "select", options: COLOR_PALETTES, group: "Additional Properties" },
  ],

  corner_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "cornerLength", label: "Corner length", description: "Length of each corner mark in pixels.", placeholder: "15", type: "number", min: 3, max: 100 },
    { key: "thickness", label: "Thickness", placeholder: "4", type: "number", min: 1, max: 20, group: "Additional Properties" },
    { key: "colorPalette", label: "Color palette", type: "select", options: COLOR_PALETTES, group: "Additional Properties" },
  ],

  ellipse_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "thickness", label: "Thickness", placeholder: "2", type: "number", min: 1, max: 10 },
    { key: "startAngle", label: "Start angle (deg)", placeholder: "-45", type: "number", min: -360, max: 360, group: "Additional Properties" },
    { key: "endAngle", label: "End angle (deg)", placeholder: "235", type: "number", min: -360, max: 360, group: "Additional Properties" },
    { key: "colorPalette", label: "Color palette", type: "select", options: COLOR_PALETTES, group: "Additional Properties" },
  ],

  triangle_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "base", label: "Base (px)", placeholder: "10", type: "number", min: 2, max: 100 },
    { key: "height", label: "Height (px)", placeholder: "10", type: "number", min: 2, max: 100 },
    { key: "position", label: "Position", type: "select", options: ["TOP_CENTER", "BOTTOM_CENTER", "CENTER"], group: "Additional Properties" },
    { key: "colorPalette", label: "Color palette", type: "select", options: COLOR_PALETTES, group: "Additional Properties" },
  ],

  halo_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "radius", label: "Radius", placeholder: "40", type: "number", min: 5, max: 500 },
    { key: "opacity", label: "Opacity", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "kernelSize", label: "Glow kernel", placeholder: "40", type: "number", min: 3, max: 99, step: 2, group: "Additional Properties" },
    { key: "colorPalette", label: "Color palette", type: "select", options: COLOR_PALETTES, group: "Additional Properties" },
  ],

  mask_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "opacity", label: "Opacity", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "colorPalette", label: "Color palette", type: "select", options: COLOR_PALETTES, group: "Additional Properties" },
    { key: "paletteSize", label: "Palette size", placeholder: "12", type: "number", min: 1, max: 50, group: "Additional Properties" },
    { key: "outlineThickness", label: "Outline thickness", placeholder: "2", type: "number", min: 0, max: 10, group: "Additional Properties" },
  ],

  trace_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "traceLength", label: "Trace length", description: "Number of past positions to draw.", placeholder: "30", type: "number", min: 2, max: 300 },
    { key: "thickness", label: "Thickness", placeholder: "2", type: "number", min: 1, max: 10, group: "Additional Properties" },
    { key: "position", label: "Anchor", description: "Point on the bbox to trace.", type: "select", options: ["CENTER", "BOTTOM_CENTER", "TOP_CENTER"], group: "Additional Properties" },
    { key: "colorPalette", label: "Color palette", type: "select", options: COLOR_PALETTES, group: "Additional Properties" },
  ],

  polygon_zone_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "zonePoints", label: "Zone points", description: "JSON array of [[x,y], ...] polygon vertices.", placeholder: "[[100,100],[400,100],[400,400],[100,400]]", type: "textarea", required: true },
    { key: "lineThickness", label: "Line thickness", placeholder: "2", type: "number", min: 1, max: 10 },
    { key: "opacity", label: "Fill opacity", placeholder: "0.2", type: "slider", min: 0, max: 1, step: 0.05, group: "Additional Properties" },
    { key: "fillColor", label: "Fill color", placeholder: "#00FF00", type: "text", group: "Additional Properties" },
    { key: "lineColor", label: "Line color", placeholder: "#00FF00", type: "text", group: "Additional Properties" },
    { key: "label", label: "Zone label", description: "Optional text drawn inside the zone.", type: "text", group: "Additional Properties" },
  ],

  reference_path_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "pathPoints", label: "Path points", description: "JSON array of [[x,y], ...] along the reference path.", placeholder: "[[100,300],[500,300],[900,300]]", type: "textarea", required: true },
    { key: "thickness", label: "Thickness", placeholder: "2", type: "number", min: 1, max: 10 },
    { key: "color", label: "Color", placeholder: "#FFFF00", type: "text", group: "Additional Properties" },
    { key: "lineStyle", label: "Line style", type: "select", options: ["SOLID", "DASHED", "DOTTED"], group: "Additional Properties" },
  ],

  line_counter_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "lineStart", label: "Line start (x,y)", placeholder: "100,300", type: "text", required: true },
    { key: "lineEnd", label: "Line end (x,y)", placeholder: "500,300", type: "text", required: true },
    { key: "thickness", label: "Thickness", placeholder: "2", type: "number", min: 1, max: 10, group: "Additional Properties" },
    { key: "color", label: "Color", placeholder: "#FFFFFF", type: "text", group: "Additional Properties" },
    { key: "displayInCount", label: "Display IN count", type: "toggle", group: "Additional Properties" },
    { key: "displayOutCount", label: "Display OUT count", type: "toggle", group: "Additional Properties" },
    { key: "textScale", label: "Text scale", placeholder: "1", type: "slider", min: 0.3, max: 3, step: 0.1, group: "Additional Properties" },
  ],

  keypoint_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "radius", label: "Radius (px)", placeholder: "5", type: "number", min: 1, max: 20 },
    { key: "thickness", label: "Thickness", placeholder: "2", type: "number", min: 1, max: 10 },
    { key: "showEdges", label: "Show skeleton edges", type: "toggle", group: "Additional Properties" },
    { key: "showLabels", label: "Show keypoint labels", type: "toggle", group: "Additional Properties" },
    { key: "colorPalette", label: "Color palette", type: "select", options: COLOR_PALETTES, group: "Additional Properties" },
  ],

  grid_viz: [
    { key: "copyImage", label: "Copy image", type: "toggle" },
    { key: "rows", label: "Rows", placeholder: "4", type: "number", min: 1, max: 64 },
    { key: "cols", label: "Columns", placeholder: "4", type: "number", min: 1, max: 64 },
    { key: "thickness", label: "Thickness", placeholder: "1", type: "number", min: 1, max: 5, group: "Additional Properties" },
    { key: "color", label: "Color", placeholder: "#FFFFFF", type: "text", group: "Additional Properties" },
    { key: "opacity", label: "Opacity", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05, group: "Additional Properties" },
  ],

  // ═══════════════════════════════════════════════════════════════════
  // LOGIC AND BRANCHING
  // ═══════════════════════════════════════════════════════════════════
  continue_if: [
    { key: "condition", label: "Condition", description: "Expression that must evaluate truthy to continue. Use {{ input.field }}.", placeholder: "{{ input.count > 0 }}", type: "textarea", required: true },
    { key: "evaluateMode", label: "Evaluation mode", description: "How multi-value inputs are checked.", type: "select", options: ["ANY", "ALL"], group: "Additional Properties" },
  ],

  detections_filter: [
    { key: "includeClasses", label: "Include classes", description: "Keep only these class names (blank = all).", placeholder: "person,car", type: "text" },
    { key: "excludeClasses", label: "Exclude classes", placeholder: "bicycle,dog", type: "text" },
    { key: "minConfidence", label: "Min confidence", placeholder: "0.4", type: "slider", min: 0, max: 1, step: 0.05, group: "Additional Properties" },
    { key: "maxConfidence", label: "Max confidence", placeholder: "1", type: "slider", min: 0, max: 1, step: 0.05, group: "Additional Properties" },
    { key: "minArea", label: "Min bbox area (px²)", placeholder: "100", type: "number", min: 0, group: "Additional Properties" },
    { key: "maxArea", label: "Max bbox area (px²)", type: "number", group: "Additional Properties" },
  ],

  overlap_filter: [
    { key: "iouThreshold", label: "IoU threshold", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05, required: true },
    { key: "strategy", label: "Strategy", type: "select", options: ["KEEP_HIGHER_CONFIDENCE", "KEEP_LARGER", "KEEP_FIRST", "MERGE_UNION"] },
    { key: "acrossClasses", label: "Across classes", description: "Apply NMS across different classes (class-agnostic).", type: "toggle", group: "Additional Properties" },
  ],

  confidence_filter: [
    { key: "threshold", label: "Threshold", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05, required: true },
    { key: "operator", label: "Operator", type: "select", options: [">=", ">", "<=", "<", "=="] },
  ],

  if_else: [
    { key: "condition", label: "Condition", description: "Jinja-style expression.", placeholder: "{{ input.class == 'person' }}", type: "textarea", required: true },
    { key: "trueLabel", label: "True label", placeholder: "Match", type: "text", group: "Additional Properties" },
    { key: "falseLabel", label: "False label", placeholder: "No match", type: "text", group: "Additional Properties" },
  ],

  time_window: [
    { key: "start", label: "Start time", description: "24h format.", placeholder: "08:00", type: "text", required: true },
    { key: "end", label: "End time", placeholder: "18:00", type: "text", required: true },
    { key: "timezone", label: "Timezone", type: "select", options: TIMEZONES, required: true },
    { key: "daysOfWeek", label: "Days of week", description: "Comma-separated 0-6 (Sun-Sat).", placeholder: "1,2,3,4,5", type: "text", group: "Additional Properties" },
  ],

  switch_case: [
    { key: "expression", label: "Expression", placeholder: "{{ input.class }}", type: "text", required: true },
    { key: "branches", label: "Branches", description: "Comma-separated branch names (A,B,C,default).", placeholder: "A,B,C", type: "text", required: true },
  ],

  delta_filter: [
    { key: "field", label: "Field to compare", placeholder: "count", type: "text", required: true },
    { key: "minDelta", label: "Min delta", description: "Minimum change to pass through.", placeholder: "1", type: "number", group: "Additional Properties" },
    { key: "mode", label: "Mode", type: "select", options: ["ABSOLUTE", "RELATIVE", "PERCENTAGE"], group: "Additional Properties" },
  ],

  detections_consensus: [
    { key: "agreementThreshold", label: "Agreement threshold", description: "Number of detectors that must agree.", placeholder: "2", type: "number", min: 2, required: true },
    { key: "iouThreshold", label: "IoU threshold", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05 },
  ],

  rate_limiter: [
    { key: "maxPerSecond", label: "Max per second", placeholder: "2", type: "number", min: 0.1, step: 0.1, group: "Additional Properties" },
    { key: "maxPerMinute", label: "Max per minute", placeholder: "60", type: "number", min: 1, group: "Additional Properties" },
    { key: "strategy", label: "Strategy", type: "select", options: ["DROP", "QUEUE", "REJECT"] },
  ],

  // ═══════════════════════════════════════════════════════════════════
  // DATA STORAGE
  // ═══════════════════════════════════════════════════════════════════
  platform_dataset_upload: [
    { key: "datasetId", label: "Dataset", description: "Platform dataset identifier.", placeholder: "ds-ppe-v5", type: "text", required: true },
    { key: "annotationsFormat", label: "Annotations format", type: "select", options: ["YOLO", "COCO", "PASCAL_VOC"] },
    { key: "splitRatio", label: "Split ratio", description: "train / val / test.", placeholder: "80/15/5", type: "text", group: "Additional Properties" },
    { key: "onlyIfDetected", label: "Only upload if detections present", type: "toggle", group: "Additional Properties" },
    { key: "maxFps", label: "Max upload FPS", placeholder: "1", type: "number", min: 0.1, max: 30, step: 0.1, group: "Additional Properties" },
  ],

  webhook_sink: [
    { key: "url", label: "URL", placeholder: "https://hooks.example.com/vision", type: "text", required: true },
    { key: "method", label: "Method", type: "select", options: ["POST", "PUT", "PATCH"], required: true },
    { key: "authType", label: "Auth type", type: "select", options: ["NONE", "BEARER", "BASIC", "API_KEY"], group: "Additional Properties" },
    { key: "authValue", label: "Auth value", description: "Bearer token, password, or API key.", type: "password", group: "Additional Properties" },
    { key: "headers", label: "Extra headers (JSON)", placeholder: "{\"X-Source\":\"vision\"}", type: "textarea", group: "Additional Properties" },
    { key: "bodyTemplate", label: "Body template", description: "JSON template using {{ input.* }}.", type: "textarea", group: "Additional Properties" },
    { key: "timeout", label: "Timeout (ms)", placeholder: "5000", type: "number", min: 500, max: 60000, group: "Additional Properties" },
    { key: "retryCount", label: "Retries", placeholder: "3", type: "number", min: 0, max: 10, group: "Additional Properties" },
  ],

  platform_events: [
    { key: "eventType", label: "Event type", placeholder: "detection.alert", type: "text", required: true },
    { key: "payload", label: "Payload template", description: "JSON template.", placeholder: "{\"class\":\"{{ input.class }}\",\"conf\":{{ input.confidence }}}", type: "textarea" },
    { key: "priority", label: "Priority", type: "select", options: ["low", "medium", "high", "critical"], group: "Additional Properties" },
  ],

  csv_formatter: [
    { key: "columns", label: "Columns", description: "One column name per line. Values are pulled from payload fields.", placeholder: "timestamp\nclass\nconfidence\nx1\ny1\nx2\ny2", type: "textarea", required: true },
    { key: "delimiter", label: "Delimiter", type: "select", options: ["COMMA", "TAB", "SEMICOLON", "PIPE"] },
    { key: "includeHeader", label: "Include header row", type: "toggle", group: "Additional Properties" },
    { key: "nullValue", label: "Null representation", placeholder: "", type: "text", group: "Additional Properties" },
  ],

  local_file_sink: [
    { key: "path", label: "File path", placeholder: "/var/log/vision/events.jsonl", type: "text", required: true },
    { key: "format", label: "Format", type: "select", options: ["JSON", "JSONL", "CSV", "TXT"] },
    { key: "appendMode", label: "Append mode", description: "Append vs overwrite.", type: "toggle", group: "Additional Properties" },
    { key: "rotateSize", label: "Rotate at size (MB)", placeholder: "100", type: "number", min: 1, group: "Additional Properties" },
  ],

  s3_sink: [
    { key: "bucket", label: "Bucket", placeholder: "my-vision-bucket", type: "text", required: true },
    { key: "path", label: "Object prefix", description: "e.g. detections/{{ input.cameraId }}/{{ timestamp }}.json", placeholder: "detections/{{ input.cameraId }}/{{ timestamp }}.json", type: "text", required: true },
    { key: "region", label: "Region", placeholder: "us-east-1", type: "text", required: true },
    { key: "accessKey", label: "Access key", type: "password", group: "Credentials" },
    { key: "secretKey", label: "Secret key", type: "password", group: "Credentials" },
    { key: "contentType", label: "Content-Type", placeholder: "application/json", type: "text", group: "Additional Properties" },
    { key: "storageClass", label: "Storage class", type: "select", options: ["STANDARD", "INTELLIGENT_TIERING", "STANDARD_IA", "GLACIER"], group: "Additional Properties" },
  ],

  database: [
    { key: "type", label: "Database", type: "select", options: ["postgres", "mysql", "mongodb", "sqlite", "clickhouse", "elasticsearch"], required: true },
    { key: "connectionString", label: "Connection string", placeholder: "postgres://user:pass@host:5432/db", type: "password", required: true },
    { key: "table", label: "Table / collection", placeholder: "detections", type: "text", required: true },
    { key: "operation", label: "Operation", type: "select", options: ["INSERT", "UPSERT", "UPDATE"], group: "Additional Properties" },
    { key: "fields", label: "Fields (csv)", placeholder: "timestamp,cameraId,class,confidence", type: "text", group: "Additional Properties" },
    { key: "ttl", label: "TTL (days)", placeholder: "90", type: "number", min: 1, max: 3650, group: "Additional Properties" },
  ],

  data_aggregator: [
    { key: "windowSize", label: "Window (s)", description: "Rolling aggregation window.", placeholder: "60", type: "number", min: 1, required: true },
    { key: "aggregation", label: "Aggregation", type: "select", options: ["COUNT", "SUM", "AVG", "MIN", "MAX", "STDDEV", "UNIQUE_COUNT"], required: true },
    { key: "groupBy", label: "Group by", description: "Field to partition by (optional).", placeholder: "class", type: "text", group: "Additional Properties" },
    { key: "field", label: "Aggregate field", description: "Numeric field to aggregate (not needed for COUNT).", placeholder: "confidence", type: "text", group: "Additional Properties" },
  ],

  snapshot: [
    { key: "format", label: "Format", type: "select", options: ["jpg", "png", "webp", "bmp"] },
    { key: "quality", label: "Quality", placeholder: "90", type: "slider", min: 1, max: 100, step: 1 },
    { key: "storagePath", label: "Storage path", placeholder: "/snapshots/{{ input.cameraId }}/{{ timestamp }}.jpg", type: "text", required: true },
    { key: "resolution", label: "Resolution", type: "select", options: ["original", "3840x2160", "1920x1080", "1280x720"], group: "Additional Properties" },
    { key: "overlay", label: "Burn overlays", description: "Include annotations in the saved image.", type: "toggle", group: "Additional Properties" },
  ],

  record: [
    { key: "duration", label: "Duration (s)", placeholder: "30", type: "number", min: 1, max: 3600, required: true },
    { key: "format", label: "Format", type: "select", options: ["mp4", "avi", "mkv", "webm"] },
    { key: "codec", label: "Codec", type: "select", options: ["H.264", "H.265", "VP9", "AV1"] },
    { key: "preTrigger", label: "Pre-trigger (s)", description: "Seconds of buffered footage to include before the trigger.", placeholder: "5", type: "number", min: 0, max: 300, group: "Additional Properties" },
    { key: "postTrigger", label: "Post-trigger (s)", placeholder: "10", type: "number", min: 0, max: 300, group: "Additional Properties" },
    { key: "storagePath", label: "Storage path", placeholder: "/recordings/{{ timestamp }}.mp4", type: "text", group: "Additional Properties" },
  ],

  // ═══════════════════════════════════════════════════════════════════
  // NOTIFICATION
  // ═══════════════════════════════════════════════════════════════════
  email: [
    { key: "to", label: "To", description: "Comma-separated recipient emails.", placeholder: "ops@company.com", type: "text", required: true },
    { key: "subject", label: "Subject", placeholder: "Alert: {{ input.event }}", type: "text", required: true },
    { key: "body", label: "Body", description: "Plain text or HTML.", placeholder: "Detected {{ input.count }} at {{ timestamp }}", type: "textarea", required: true },
    { key: "cc", label: "CC", type: "text", group: "Additional Properties" },
    { key: "bcc", label: "BCC", type: "text", group: "Additional Properties" },
    { key: "fromEmail", label: "From", placeholder: "noreply@company.com", type: "text", group: "Additional Properties" },
    { key: "smtpServer", label: "SMTP server", placeholder: "smtp.gmail.com", type: "text", group: "SMTP" },
    { key: "smtpPort", label: "SMTP port", placeholder: "587", type: "number", group: "SMTP" },
    { key: "smtpUser", label: "SMTP user", type: "text", group: "SMTP" },
    { key: "smtpPassword", label: "SMTP password", type: "password", group: "SMTP" },
    { key: "useTls", label: "Use TLS/STARTTLS", type: "toggle", group: "SMTP" },
    { key: "attachSnapshot", label: "Attach snapshot", type: "toggle", group: "Additional Properties" },
  ],

  twilio_sms: [
    { key: "accountSid", label: "Account SID", type: "password", required: true },
    { key: "authToken", label: "Auth token", type: "password", required: true },
    { key: "from", label: "From number", description: "Twilio-verified number in E.164.", placeholder: "+14155551234", type: "text", required: true },
    { key: "to", label: "To number", placeholder: "+919876543210", type: "text", required: true },
    { key: "body", label: "Message", description: "Max 1600 chars; split across segments.", placeholder: "Alert: {{ input.summary }}", type: "textarea", required: true },
    { key: "mediaUrls", label: "MMS media URLs", description: "Comma-separated image/video URLs.", type: "textarea", group: "Additional Properties" },
  ],

  whatsapp: [
    { key: "provider", label: "Provider", type: "select", options: ["TWILIO", "META", "360DIALOG"], required: true },
    { key: "apiKey", label: "API key / token", type: "password", required: true },
    { key: "from", label: "From number", placeholder: "+14155551234", type: "text", required: true },
    { key: "to", label: "To number", placeholder: "+919876543210", type: "text", required: true },
    { key: "templateId", label: "Template ID", description: "Approved WhatsApp template.", type: "text", group: "Additional Properties" },
    { key: "variables", label: "Template variables (JSON)", placeholder: "[\"{{ input.name }}\",\"{{ input.time }}\"]", type: "textarea", group: "Additional Properties" },
    { key: "body", label: "Body (if no template)", type: "textarea", group: "Additional Properties" },
    { key: "attachSnapshot", label: "Attach snapshot", type: "toggle", group: "Additional Properties" },
  ],

  phone_call: [
    { key: "accountSid", label: "Account SID", type: "password", required: true },
    { key: "authToken", label: "Auth token", type: "password", required: true },
    { key: "from", label: "From number (E.164)", placeholder: "+14155551234", type: "text", required: true },
    { key: "to", label: "To number (E.164)", placeholder: "+919876543210", type: "text", required: true },
    { key: "script", label: "TTS script", placeholder: "Alert at gate 1. Please check immediately.", type: "textarea", required: true },
    { key: "language", label: "TTS language", type: "select", options: ["en-US", "en-GB", "en-IN", "hi-IN", "ta-IN", "te-IN", "es-ES", "fr-FR", "de-DE", "ja-JP", "zh-CN"], group: "Additional Properties" },
    { key: "voice", label: "Voice", type: "select", options: ["alice", "man", "woman", "polly-joanna", "polly-matthew"], group: "Additional Properties" },
  ],

  telegram: [
    { key: "botToken", label: "Bot token", description: "BotFather token.", placeholder: "123456:ABCdef-...", type: "password", required: true },
    { key: "chatId", label: "Chat ID", placeholder: "-100123456", type: "text", required: true },
    { key: "message", label: "Message", placeholder: "Alert: {{ input.summary }}", type: "textarea", required: true },
    { key: "parseMode", label: "Parse mode", type: "select", options: ["MARKDOWN", "MARKDOWN_V2", "HTML", "NONE"], group: "Additional Properties" },
    { key: "attachSnapshot", label: "Attach snapshot", type: "toggle", group: "Additional Properties" },
    { key: "disableNotification", label: "Silent", type: "toggle", group: "Additional Properties" },
  ],

  slack: [
    { key: "webhookUrl", label: "Webhook URL", placeholder: "https://hooks.slack.com/services/...", type: "password", required: true },
    { key: "channel", label: "Channel", description: "Override default channel (e.g. #alerts).", placeholder: "#ops-alerts", type: "text" },
    { key: "username", label: "Bot username", placeholder: "Vision Bot", type: "text", group: "Additional Properties" },
    { key: "iconEmoji", label: "Icon emoji", placeholder: ":robot_face:", type: "text", group: "Additional Properties" },
    { key: "message", label: "Message", placeholder: "Alert: {{ input.summary }}", type: "textarea", required: true },
    { key: "blocks", label: "Blocks (JSON)", description: "Optional Slack Block Kit payload.", type: "textarea", group: "Additional Properties" },
  ],

  teams: [
    { key: "webhookUrl", label: "Webhook URL", type: "password", required: true },
    { key: "title", label: "Title", placeholder: "Vision Alert", type: "text" },
    { key: "message", label: "Message", placeholder: "Alert: {{ input.summary }}", type: "textarea", required: true },
    { key: "color", label: "Theme color", description: "Hex color for the card.", placeholder: "#FF0000", type: "text", group: "Additional Properties" },
  ],

  google_chat: [
    { key: "webhookUrl", label: "Webhook URL", type: "password", required: true },
    { key: "message", label: "Message", placeholder: "Alert: {{ input.summary }}", type: "textarea", required: true },
    { key: "threadKey", label: "Thread key", description: "Group messages into a thread.", type: "text", group: "Additional Properties" },
  ],

  in_app_alert: [
    { key: "priority", label: "Priority", type: "select", options: ["low", "medium", "high", "critical"], required: true },
    { key: "message", label: "Message", placeholder: "{{ input.summary }}", type: "textarea", required: true },
    { key: "sound", label: "Sound", type: "select", options: ["none", "chime", "alarm", "siren"], group: "Additional Properties" },
  ],

  push: [
    { key: "provider", label: "Provider", type: "select", options: ["FCM", "APNS", "OneSignal", "Expo"], required: true },
    { key: "deviceToken", label: "Device token / topic", type: "text", required: true },
    { key: "title", label: "Title", placeholder: "Vision Alert", type: "text", required: true },
    { key: "body", label: "Body", placeholder: "{{ input.summary }}", type: "textarea", required: true },
    { key: "apiKey", label: "Provider API key", type: "password", required: true, group: "Credentials" },
    { key: "sound", label: "Sound", type: "select", options: ["default", "none", "custom"], group: "Additional Properties" },
    { key: "badge", label: "Badge count", type: "number", group: "Additional Properties" },
  ],

  custom_webhook: [
    { key: "url", label: "URL", type: "text", required: true },
    { key: "method", label: "Method", type: "select", options: ["POST", "GET", "PUT", "PATCH", "DELETE"], required: true },
    { key: "headers", label: "Headers (JSON)", type: "textarea", group: "Additional Properties" },
    { key: "body", label: "Body template", type: "textarea", group: "Additional Properties" },
    { key: "retryOnFailure", label: "Retry on failure", type: "toggle", group: "Additional Properties" },
  ],

  ticket: [
    { key: "system", label: "System", type: "select", options: ["Jira", "ServiceNow", "Freshdesk", "Zendesk", "Linear", "GitHub Issues"], required: true },
    { key: "project", label: "Project / queue", placeholder: "OPS", type: "text", required: true },
    { key: "apiUrl", label: "Instance URL", placeholder: "https://company.atlassian.net", type: "text", required: true },
    { key: "apiToken", label: "API token", type: "password", required: true },
    { key: "title", label: "Title template", placeholder: "[Vision] {{ input.summary }}", type: "text", required: true },
    { key: "description", label: "Description", type: "textarea", required: true },
    { key: "priority", label: "Priority", type: "select", options: ["P1 - Critical", "P2 - High", "P3 - Medium", "P4 - Low"], group: "Additional Properties" },
    { key: "assignee", label: "Assignee", type: "text", group: "Additional Properties" },
    { key: "labels", label: "Labels (csv)", type: "text", group: "Additional Properties" },
  ],

  // ═══════════════════════════════════════════════════════════════════
  // TRANSFORMATION
  // ═══════════════════════════════════════════════════════════════════
  dynamic_crop: [
    { key: "padding", label: "Padding (px)", description: "Extra pixels around each detection's bbox.", placeholder: "10", type: "number", min: 0, max: 500 },
    { key: "minCropSize", label: "Min crop size (px)", description: "Minimum allowed crop dimension; smaller crops are expanded.", placeholder: "64", type: "number", min: 8, max: 2048, group: "Additional Properties" },
    { key: "squareCrop", label: "Square crop", description: "Enforce a square aspect ratio.", type: "toggle", group: "Additional Properties" },
  ],

  static_crop: [
    { key: "x", label: "X (px)", placeholder: "0", type: "number", min: 0, required: true },
    { key: "y", label: "Y (px)", placeholder: "0", type: "number", min: 0, required: true },
    { key: "width", label: "Width (px)", placeholder: "640", type: "number", min: 1, required: true },
    { key: "height", label: "Height (px)", placeholder: "640", type: "number", min: 1, required: true },
  ],

  relative_crop: [
    { key: "x", label: "X (ratio)", placeholder: "0.25", type: "slider", min: 0, max: 1, step: 0.01, required: true },
    { key: "y", label: "Y (ratio)", placeholder: "0.25", type: "slider", min: 0, max: 1, step: 0.01, required: true },
    { key: "width", label: "Width (ratio)", placeholder: "0.5", type: "slider", min: 0.01, max: 1, step: 0.01, required: true },
    { key: "height", label: "Height (ratio)", placeholder: "0.5", type: "slider", min: 0.01, max: 1, step: 0.01, required: true },
  ],

  camera_calibration: [
    { key: "intrinsics", label: "Intrinsic matrix (JSON)", description: "3×3 camera intrinsic matrix.", placeholder: "[[fx,0,cx],[0,fy,cy],[0,0,1]]", type: "textarea", required: true },
    { key: "distortion", label: "Distortion coefficients", description: "[k1,k2,p1,p2,k3]", placeholder: "[0.1,-0.2,0,0,0]", type: "text", required: true },
    { key: "newSize", label: "Output size", placeholder: "1920x1080", type: "text", group: "Additional Properties" },
  ],

  detection_offset: [
    { key: "dx", label: "Offset X (px)", placeholder: "0", type: "number" },
    { key: "dy", label: "Offset Y (px)", placeholder: "0", type: "number" },
    { key: "scale", label: "Scale", description: "Scale each box around its center.", placeholder: "1", type: "slider", min: 0.1, max: 5, step: 0.1, group: "Additional Properties" },
    { key: "expandW", label: "Expand W (px)", placeholder: "0", type: "number", group: "Additional Properties" },
    { key: "expandH", label: "Expand H (px)", placeholder: "0", type: "number", group: "Additional Properties" },
  ],

  detections_transform: [
    { key: "transformMatrix", label: "Transform matrix (JSON)", description: "3×3 homography from source → target plane.", type: "textarea", required: true },
  ],

  bounding_rect: [
    { key: "method", label: "Method", type: "select", options: ["AXIS_ALIGNED", "MIN_AREA"], required: true },
    { key: "minContourArea", label: "Min contour area (px²)", placeholder: "50", type: "number", min: 0, group: "Additional Properties" },
  ],

  detections_merge: [
    { key: "iouThreshold", label: "IoU threshold", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05, required: true },
    { key: "strategy", label: "Merge strategy", type: "select", options: ["UNION", "INTERSECTION", "WEIGHTED_AVERAGE"] },
    { key: "conflictResolution", label: "Class conflict", description: "When merged boxes have different classes.", type: "select", options: ["HIGHER_CONFIDENCE", "KEEP_ALL", "MOST_COMMON"], group: "Additional Properties" },
  ],

  detections_combine: [
    { key: "mode", label: "Mode", type: "select", options: ["APPEND", "UNIQUE_BY_CLASS", "NMS"], required: true },
    { key: "iouThreshold", label: "NMS IoU", description: "Only used in NMS mode.", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05, group: "Additional Properties" },
  ],

  stitch_images: [
    { key: "direction", label: "Direction", type: "select", options: ["HORIZONTAL", "VERTICAL", "GRID"], required: true },
    { key: "cols", label: "Grid columns", description: "Only used when direction = GRID.", placeholder: "2", type: "number", min: 1, group: "Additional Properties" },
    { key: "padding", label: "Padding (px)", placeholder: "0", type: "number", min: 0, group: "Additional Properties" },
    { key: "background", label: "Background color", placeholder: "#000000", type: "text", group: "Additional Properties" },
  ],

  resize: [
    { key: "width", label: "Width (px)", placeholder: "640", type: "number", min: 1, required: true },
    { key: "height", label: "Height (px)", placeholder: "640", type: "number", min: 1, required: true },
    { key: "keepAspectRatio", label: "Keep aspect ratio", description: "Letterbox instead of stretching.", type: "toggle" },
    { key: "interpolation", label: "Interpolation", type: "select", options: ["BILINEAR", "BICUBIC", "NEAREST", "LANCZOS", "AREA"], group: "Additional Properties" },
  ],

  // ═══════════════════════════════════════════════════════════════════
  // CLASSICAL CV
  // ═══════════════════════════════════════════════════════════════════
  image_preprocess: [
    { key: "operations", label: "Operations", description: "Ordered list of ops to apply.", placeholder: "RESIZE,NORMALIZE,DENOISE", type: "textarea", required: true },
    { key: "resizeWidth", label: "Resize width", type: "number", group: "RESIZE" },
    { key: "resizeHeight", label: "Resize height", type: "number", group: "RESIZE" },
    { key: "normalizeMean", label: "Normalize mean", placeholder: "0.485,0.456,0.406", type: "text", group: "NORMALIZE" },
    { key: "normalizeStd", label: "Normalize std", placeholder: "0.229,0.224,0.225", type: "text", group: "NORMALIZE" },
  ],

  image_threshold: [
    { key: "threshold", label: "Threshold", placeholder: "127", type: "slider", min: 0, max: 255, step: 1, required: true },
    { key: "maxValue", label: "Max value", placeholder: "255", type: "slider", min: 0, max: 255, step: 1 },
    { key: "type", label: "Type", type: "select", options: ["BINARY", "BINARY_INV", "TRUNC", "TOZERO", "TOZERO_INV", "OTSU", "ADAPTIVE_MEAN", "ADAPTIVE_GAUSSIAN"] },
    { key: "blockSize", label: "Block size", description: "Adaptive only — odd integer.", placeholder: "11", type: "number", min: 3, step: 2, group: "Additional Properties" },
    { key: "C", label: "C (adaptive offset)", placeholder: "2", type: "number", group: "Additional Properties" },
  ],

  image_blur: [
    { key: "type", label: "Blur type", type: "select", options: ["GAUSSIAN", "MEDIAN", "BILATERAL", "BOX"], required: true },
    { key: "kernelSize", label: "Kernel size", description: "Odd integer.", placeholder: "5", type: "number", min: 1, step: 2 },
    { key: "sigmaX", label: "Sigma X", description: "Gaussian only.", placeholder: "1", type: "number", group: "Additional Properties" },
    { key: "sigmaColor", label: "Sigma color", description: "Bilateral only.", placeholder: "75", type: "number", group: "Additional Properties" },
    { key: "sigmaSpace", label: "Sigma space", description: "Bilateral only.", placeholder: "75", type: "number", group: "Additional Properties" },
  ],

  grayscale: [
    { key: "method", label: "Method", type: "select", options: ["LUMINOSITY", "AVERAGE", "LIGHTNESS"] },
  ],

  contrast_eq: [
    { key: "algorithm", label: "Algorithm", type: "select", options: ["HISTOGRAM_EQUALIZATION", "CLAHE"], required: true },
    { key: "clipLimit", label: "Clip limit", description: "CLAHE only.", placeholder: "2", type: "number", min: 0.1, group: "Additional Properties" },
    { key: "tileGridSize", label: "Tile grid size", description: "CLAHE only.", placeholder: "8", type: "number", min: 1, group: "Additional Properties" },
  ],

  morphological: [
    { key: "operation", label: "Operation", type: "select", options: ["ERODE", "DILATE", "OPEN", "CLOSE", "GRADIENT", "TOPHAT", "BLACKHAT"], required: true },
    { key: "kernelShape", label: "Kernel shape", type: "select", options: ["RECT", "ELLIPSE", "CROSS"] },
    { key: "kernelSize", label: "Kernel size", placeholder: "3", type: "number", min: 1, step: 2, required: true },
    { key: "iterations", label: "Iterations", placeholder: "1", type: "number", min: 1, max: 20, group: "Additional Properties" },
  ],

  image_contours: [
    { key: "mode", label: "Retrieval mode", type: "select", options: ["EXTERNAL", "LIST", "CCOMP", "TREE"] },
    { key: "method", label: "Approximation method", type: "select", options: ["NONE", "SIMPLE", "TC89_L1", "TC89_KCOS"] },
    { key: "minArea", label: "Min contour area (px²)", placeholder: "50", type: "number", min: 0, group: "Additional Properties" },
    { key: "maxArea", label: "Max contour area (px²)", type: "number", group: "Additional Properties" },
  ],

  template_match: [
    { key: "templateUrl", label: "Template URL / path", type: "text", required: true },
    { key: "method", label: "Method", type: "select", options: ["TM_CCOEFF_NORMED", "TM_CCORR_NORMED", "TM_SQDIFF_NORMED"] },
    { key: "threshold", label: "Match threshold", placeholder: "0.8", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "multiScale", label: "Multi-scale", type: "toggle", group: "Additional Properties" },
  ],

  dominant_color: [
    { key: "k", label: "Number of colors", description: "K for k-means.", placeholder: "5", type: "number", min: 1, max: 20, required: true },
    { key: "algorithm", label: "Algorithm", type: "select", options: ["KMEANS", "QUANTIZATION"] },
  ],

  pixel_color_count: [
    { key: "targetColor", label: "Target color (hex)", placeholder: "#FF0000", type: "text", required: true },
    { key: "tolerance", label: "Tolerance", description: "RGB distance threshold.", placeholder: "30", type: "number", min: 0, max: 255 },
    { key: "colorSpace", label: "Color space", type: "select", options: ["RGB", "HSV", "LAB"], group: "Additional Properties" },
  ],

  sift_compare: [
    { key: "matcher", label: "Matcher", type: "select", options: ["BF", "FLANN"] },
    { key: "maxMatches", label: "Max matches", placeholder: "100", type: "number", min: 1 },
    { key: "ratioTest", label: "Lowe's ratio", placeholder: "0.75", type: "slider", min: 0.3, max: 1, step: 0.05, group: "Additional Properties" },
  ],

  camera_focus: [
    { key: "windowSize", label: "Laplacian window", placeholder: "3", type: "number", min: 1, step: 2 },
    { key: "threshold", label: "Blur threshold", description: "Variance below = blurry.", placeholder: "100", type: "number", min: 1, group: "Additional Properties" },
  ],

  size_measurement: [
    { key: "referenceObject", label: "Reference object class", description: "Class whose real-world size is known.", placeholder: "aruco_marker", type: "text", required: true },
    { key: "referenceSize", label: "Reference size (mm)", placeholder: "50", type: "number", required: true },
    { key: "unit", label: "Output unit", type: "select", options: ["mm", "cm", "inch", "m"] },
  ],

  distance_measurement: [
    { key: "pixelsPerMeter", label: "Pixels per meter", description: "Calibration factor.", placeholder: "100", type: "number", required: true },
    { key: "unit", label: "Output unit", type: "select", options: ["m", "cm", "ft", "inch"] },
  ],

  // ═══════════════════════════════════════════════════════════════════
  // VIDEO
  // ═══════════════════════════════════════════════════════════════════
  bytetrack: [
    { key: "trackThreshold", label: "Track threshold", description: "Min detection confidence to start a track.", placeholder: "0.25", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "matchThreshold", label: "Match threshold", description: "IoU to associate detection → existing track.", placeholder: "0.8", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "trackBuffer", label: "Track buffer (frames)", description: "Frames to keep a lost track alive.", placeholder: "30", type: "number", min: 1, max: 300, group: "Additional Properties" },
    { key: "minBoxArea", label: "Min box area (px²)", placeholder: "0", type: "number", min: 0, group: "Additional Properties" },
    { key: "frameRate", label: "Frame rate", placeholder: "30", type: "number", min: 1, max: 240, group: "Additional Properties" },
  ],

  sort_tracker: [
    { key: "maxAge", label: "Max age (frames)", description: "Frames to keep a lost track alive.", placeholder: "30", type: "number", min: 1 },
    { key: "minHits", label: "Min hits", description: "Frames before a track is confirmed.", placeholder: "3", type: "number", min: 1 },
    { key: "iouThreshold", label: "IoU threshold", placeholder: "0.3", type: "slider", min: 0, max: 1, step: 0.05 },
  ],

  ocsort_tracker: [
    { key: "detThresh", label: "Detection threshold", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "iouThreshold", label: "IoU threshold", placeholder: "0.3", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "maxAge", label: "Max age", placeholder: "30", type: "number", min: 1, group: "Additional Properties" },
    { key: "minHits", label: "Min hits", placeholder: "3", type: "number", min: 1, group: "Additional Properties" },
    { key: "useByte", label: "Byte association", description: "Use ByteTrack-style low-conf association.", type: "toggle", group: "Additional Properties" },
  ],

  time_in_zone: [
    { key: "zonePolygon", label: "Zone polygon", description: "JSON list of [[x,y], ...] vertices.", placeholder: "[[100,100],[400,100],[400,400],[100,400]]", type: "textarea", required: true },
    { key: "minTime", label: "Min time (s)", description: "Only report when dwell ≥ this.", placeholder: "3", type: "number", min: 0 },
    { key: "triggerPosition", label: "Anchor", description: "Point on the bbox checked against the zone.", type: "select", options: ["CENTER", "BOTTOM_CENTER", "TOP_CENTER"], group: "Additional Properties" },
  ],

  line_counter: [
    { key: "lineStart", label: "Line start (x,y)", placeholder: "100,300", type: "text", required: true },
    { key: "lineEnd", label: "Line end (x,y)", placeholder: "500,300", type: "text", required: true },
    { key: "direction", label: "Direction", type: "select", options: ["BOTH", "IN", "OUT"] },
    { key: "triggerPosition", label: "Anchor", type: "select", options: ["CENTER", "BOTTOM_CENTER", "TOP_CENTER"], group: "Additional Properties" },
  ],

  velocity: [
    { key: "pixelsPerMeter", label: "Pixels per meter", description: "Calibration factor from camera setup.", placeholder: "100", type: "number", required: true },
    { key: "unit", label: "Output unit", type: "select", options: ["m/s", "km/h", "mph"] },
    { key: "smoothingWindow", label: "Smoothing window", description: "Average over N frames.", placeholder: "5", type: "number", min: 1, max: 100, group: "Additional Properties" },
  ],

  path_deviation: [
    { key: "referencePath", label: "Reference path", placeholder: "main-aisle", type: "text", required: true },
    { key: "maxDeviation", label: "Max deviation (px)", placeholder: "50", type: "number", min: 1 },
    { key: "alertOnExit", label: "Alert on exit", type: "toggle" },
  ],

  detections_stabilizer: [
    { key: "smoothingFactor", label: "Smoothing factor", description: "0 = no smoothing, 1 = frozen.", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "trackIdField", label: "Track ID field", placeholder: "tracker_id", type: "text", group: "Additional Properties" },
  ],

  motion_detection: [
    { key: "threshold", label: "Threshold", placeholder: "25", type: "slider", min: 0, max: 255, step: 1 },
    { key: "minArea", label: "Min area (px²)", placeholder: "500", type: "number", min: 0 },
    { key: "learningRate", label: "Learning rate", placeholder: "0.01", type: "slider", min: 0, max: 1, step: 0.01, group: "Additional Properties" },
  ],

  background_subtract: [
    { key: "algorithm", label: "Algorithm", type: "select", options: ["MOG2", "KNN", "GMG"], required: true },
    { key: "history", label: "History frames", placeholder: "500", type: "number", min: 1 },
    { key: "varThreshold", label: "Variance threshold", placeholder: "16", type: "number", group: "Additional Properties" },
    { key: "detectShadows", label: "Detect shadows", type: "toggle", group: "Additional Properties" },
  ],

  buffer: [
    { key: "length", label: "Buffer length", description: "Number of recent frames kept in memory.", placeholder: "30", type: "number", min: 1, max: 1000, required: true },
  ],

  reid: [
    { key: "gallery", label: "Gallery", placeholder: "known-persons", type: "text", required: true },
    { key: "model", label: "Model", type: "select", options: ["osnet", "sbs-r50", "mgn", "lup-r50"] },
    { key: "threshold", label: "Match threshold", placeholder: "0.6", type: "slider", min: 0, max: 1, step: 0.05 },
    { key: "maxGallery", label: "Gallery limit", placeholder: "1000", type: "number", min: 10, max: 100000, group: "Additional Properties" },
  ],

  identify_outliers: [
    { key: "metric", label: "Metric", type: "select", options: ["ZSCORE", "IQR", "ISOLATION_FOREST"] },
    { key: "threshold", label: "Threshold", placeholder: "3", type: "number", min: 1 },
  ],

  identify_changes: [
    { key: "embeddingModel", label: "Embedding model", description: "Model used to embed each frame for change comparison.", type: "select", options: ["CLIP-ViT-B/32", "CLIP-ViT-L/14", "DINOv2-base", "DINOv2-large", "PerceptionEncoder"], required: true },
    { key: "distanceMetric", label: "Distance metric", type: "select", options: ["COSINE", "EUCLIDEAN", "L1"], required: true },
    { key: "threshold", label: "Change threshold", description: "Distance above which a frame is flagged as changed.", placeholder: "0.15", type: "slider", min: 0, max: 1, step: 0.01, required: true },
    { key: "windowSize", label: "Reference window", description: "Number of prior frames to keep as the comparison baseline.", placeholder: "30", type: "number", min: 1, max: 1000, group: "Additional Properties" },
    { key: "referenceMode", label: "Reference mode", description: "How the baseline embedding is computed.", type: "select", options: ["ROLLING_MEAN", "FIRST_FRAME", "PREVIOUS_FRAME", "STATIC_REFERENCE"], group: "Additional Properties" },
    { key: "referenceImage", label: "Static reference image URL", placeholder: "https://...", type: "text", group: "Additional Properties" },
    { key: "cooldown", label: "Cooldown (s)", description: "Minimum seconds between successive change events.", placeholder: "5", type: "number", min: 0, max: 3600, group: "Additional Properties" },
  ],

  ptz_tracking_onvif: [
    { key: "onvifUrl", label: "ONVIF device URL", description: "Camera ONVIF service endpoint.", placeholder: "http://192.168.1.64/onvif/device_service", type: "text", required: true },
    { key: "username", label: "Username", type: "text", required: true, group: "Credentials" },
    { key: "password", label: "Password", type: "password", required: true, group: "Credentials" },
    { key: "trackTarget", label: "Track target", description: "Which track to follow when multiple are present.", type: "select", options: ["LARGEST", "HIGHEST_CONFIDENCE", "CLOSEST_TO_CENTER", "FIRST_TRACK", "STICKY_TRACK_ID"], required: true },
    { key: "deadZone", label: "Dead zone (%)", description: "Ignore deviations smaller than this fraction of the frame.", placeholder: "10", type: "slider", min: 0, max: 50, step: 1 },
    { key: "panKp", label: "Pan Kp", placeholder: "0.5", type: "number", min: 0, max: 5, step: 0.05, group: "PID Tuning" },
    { key: "panKi", label: "Pan Ki", placeholder: "0.05", type: "number", min: 0, max: 2, step: 0.01, group: "PID Tuning" },
    { key: "panKd", label: "Pan Kd", placeholder: "0.1", type: "number", min: 0, max: 2, step: 0.01, group: "PID Tuning" },
    { key: "tiltKp", label: "Tilt Kp", placeholder: "0.5", type: "number", min: 0, max: 5, step: 0.05, group: "PID Tuning" },
    { key: "tiltKi", label: "Tilt Ki", placeholder: "0.05", type: "number", min: 0, max: 2, step: 0.01, group: "PID Tuning" },
    { key: "tiltKd", label: "Tilt Kd", placeholder: "0.1", type: "number", min: 0, max: 2, step: 0.01, group: "PID Tuning" },
    { key: "zoomEnabled", label: "Auto zoom", description: "Adjust zoom to keep the target at a target bounding-box size.", type: "toggle", group: "Additional Properties" },
    { key: "zoomTargetSize", label: "Target box size (%)", description: "Desired bounding-box height relative to frame height.", placeholder: "30", type: "slider", min: 5, max: 90, step: 1, group: "Additional Properties" },
    { key: "maxCommandRate", label: "Max command rate (Hz)", description: "Throttle ONVIF PTZ commands.", placeholder: "10", type: "number", min: 1, max: 60, group: "Additional Properties" },
    { key: "returnToHome", label: "Return to home on loss (s)", description: "Go back to home preset after target is lost for N seconds.", placeholder: "15", type: "number", min: 0, max: 600, group: "Additional Properties" },
    { key: "profileToken", label: "Media profile token", placeholder: "Profile_1", type: "text", group: "Additional Properties" },
  ],

  mask_area_measurement: [
    { key: "outputUnit", label: "Output unit", description: "Measurement unit for the reported area.", type: "select", options: ["PIXELS_SQ", "MM_SQ", "CM_SQ", "M_SQ", "INCH_SQ"], required: true },
    { key: "calibrationMode", label: "Calibration mode", description: "How pixels map to real-world distance.", type: "select", options: ["PIXELS_ONLY", "REFERENCE_OBJECT", "CAMERA_INTRINSICS", "PIXELS_PER_UNIT"] },
    { key: "referenceObjectClass", label: "Reference object class", description: "Known-size class used for scale calibration.", placeholder: "coin, ruler, a4_paper", type: "text", group: "Reference Object" },
    { key: "referenceSize", label: "Reference size", description: "Real-world length of the reference object's longer edge.", placeholder: "21.0", type: "number", min: 0.001, group: "Reference Object" },
    { key: "referenceSizeUnit", label: "Reference size unit", type: "select", options: ["MM", "CM", "M", "INCH"], group: "Reference Object" },
    { key: "pixelsPerUnit", label: "Pixels per unit", description: "Direct scale factor (when calibration mode is PIXELS_PER_UNIT).", placeholder: "15.0", type: "number", min: 0.001, group: "Additional Properties" },
    { key: "minArea", label: "Minimum area", description: "Drop masks smaller than this value (in the chosen output unit).", placeholder: "0", type: "number", min: 0, group: "Additional Properties" },
    { key: "roundTo", label: "Round to decimals", placeholder: "2", type: "number", min: 0, max: 8, group: "Additional Properties" },
    { key: "perClass", label: "Per-class breakdown", description: "Emit a separate area value for each detected class.", type: "toggle", group: "Additional Properties" },
  ],

  // ═══════════════════════════════════════════════════════════════════
  // FILTERS (legacy pipeline blocks — kept for back-compat)
  // ═══════════════════════════════════════════════════════════════════
  // ═══════════════════════════════════════════════════════════════════
  // ADVANCED
  // ═══════════════════════════════════════════════════════════════════
  property_def: [
    { key: "name", label: "Property name", placeholder: "my_prop", type: "text", required: true },
    { key: "defaultValue", label: "Default value", type: "text" },
    { key: "type", label: "Type", type: "select", options: ["STRING", "NUMBER", "BOOLEAN", "LIST", "OBJECT"] },
  ],

  expression: [
    { key: "expression", label: "Expression", description: "Evaluated with inputs as locals.", placeholder: "a + b * 2", type: "textarea", required: true },
    { key: "inputBindings", label: "Input bindings (JSON)", description: "Map expression names → input fields.", placeholder: "{\"a\":\"input.count\",\"b\":\"input.confidence\"}", type: "textarea", group: "Additional Properties" },
  ],

  perspective_correct: [
    { key: "srcPoints", label: "Source points", description: "4 points in the source image.", placeholder: "[[0,0],[100,0],[100,100],[0,100]]", type: "textarea", required: true },
    { key: "dstPoints", label: "Destination points", placeholder: "[[0,0],[W,0],[W,H],[0,H]]", type: "textarea", required: true },
    { key: "outputSize", label: "Output size", placeholder: "800x600", type: "text" },
  ],

  dynamic_zone: [
    { key: "bufferPx", label: "Buffer (px)", description: "Expand the detection polygon by this many pixels.", placeholder: "10", type: "number", min: 0 },
    { key: "smoothingFactor", label: "Smoothing factor", placeholder: "0.5", type: "slider", min: 0, max: 1, step: 0.05, group: "Additional Properties" },
  ],

  cosine_similarity: [
    { key: "threshold", label: "Similarity threshold", description: "Report match if cosine ≥ this.", placeholder: "0.8", type: "slider", min: 0, max: 1, step: 0.05 },
  ],

  json_parser: [
    { key: "path", label: "JSONPath", description: "Subpath into the JSON to extract.", placeholder: "$.predictions[0].class", type: "text" },
    { key: "defaultValue", label: "Default on missing", type: "text", group: "Additional Properties" },
  ],

  vlm_as_classifier: [
    { key: "classes", label: "Classes", description: "Expected class names, one per line.", placeholder: "safe\nunsafe\nuncertain", type: "textarea", required: true },
    { key: "parseStrategy", label: "Parse strategy", type: "select", options: ["EXACT_MATCH", "CONTAINS", "FIRST_MATCH", "JSON_PARSE"] },
  ],

  vlm_as_detector: [
    { key: "classes", label: "Classes", type: "textarea", required: true },
    { key: "format", label: "Expected output format", type: "select", options: ["JSON_BBOX", "XYXY_STRING", "XYWH_STRING"] },
  ],

  dimension_collapse: [
    { key: "axis", label: "Axis", placeholder: "0", type: "number" },
    { key: "aggregation", label: "Aggregation", type: "select", options: ["MEAN", "SUM", "MAX", "MIN"] },
  ],

  first_non_empty: [
    { key: "defaultValue", label: "Fallback value", description: "Used when all inputs are empty.", type: "text" },
  ],

  image_slicer: [
    { key: "rows", label: "Rows", placeholder: "2", type: "number", min: 1, max: 10, required: true },
    { key: "cols", label: "Columns", placeholder: "2", type: "number", min: 1, max: 10, required: true },
    { key: "overlap", label: "Overlap (ratio)", description: "Fraction of tile-size overlap between adjacent tiles.", placeholder: "0.1", type: "slider", min: 0, max: 0.5, step: 0.05, group: "Additional Properties" },
    { key: "minObjectArea", label: "Min object area", placeholder: "0", type: "number", min: 0, group: "Additional Properties" },
  ],

  cache_get: [
    { key: "key", label: "Cache key", placeholder: "frame:{{ input.cameraId }}:latest", type: "text", required: true },
    { key: "defaultValue", label: "Default on miss", type: "text", group: "Additional Properties" },
  ],

  cache_set: [
    { key: "key", label: "Cache key", type: "text", required: true },
    { key: "ttl", label: "TTL (s)", placeholder: "300", type: "number", min: 1 },
  ],

  custom_python: [
    { key: "code", label: "Python code", description: "Define a `run(inputs: dict) -> dict` function.", placeholder: "def run(inputs):\n    return { 'result': inputs['x'] * 2 }", type: "textarea", required: true },
    { key: "requirements", label: "Requirements", description: "pip packages, one per line.", placeholder: "numpy==1.26.0\nopencv-python", type: "textarea", group: "Additional Properties" },
    { key: "timeout", label: "Timeout (s)", placeholder: "30", type: "number", min: 1, max: 600, group: "Additional Properties" },
  ],

  debug: [
    { key: "label", label: "Debug label", placeholder: "checkpoint-A", type: "text" },
    { key: "logLevel", label: "Log level", type: "select", options: ["verbose", "debug", "info", "warn"] },
    { key: "breakpoint", label: "Pause on hit", type: "toggle" },
  ],

  for_each: [
    { key: "items", label: "Items path", placeholder: "input.detections", type: "text", required: true },
    { key: "variable", label: "Item variable", placeholder: "det", type: "text" },
  ],

  parallel: [
    { key: "branches", label: "Branch count", placeholder: "2", type: "number", min: 2, max: 10, required: true },
    { key: "strategy", label: "Strategy", type: "select", options: ["all", "race", "any"] },
  ],

  merge: [
    { key: "mode", label: "Merge mode", type: "select", options: ["combine", "concat", "zip", "latest"], required: true },
    { key: "waitFor", label: "Wait for", type: "select", options: ["all", "any", "first"] },
  ],

  retry: [
    { key: "maxAttempts", label: "Max attempts", placeholder: "3", type: "number", min: 1, max: 20, required: true },
    { key: "backoff", label: "Backoff (ms)", placeholder: "500", type: "number", min: 100, max: 60000 },
    { key: "retryOn", label: "Retry on", type: "select", options: ["error", "timeout", "both"] },
  ],

  batch_collect: [
    { key: "size", label: "Batch size", placeholder: "10", type: "number", min: 1, max: 10000, required: true },
    { key: "timeoutMs", label: "Timeout (ms)", placeholder: "2000", type: "number", min: 100, max: 300000 },
  ],

  delay: [
    { key: "ms", label: "Delay (ms)", placeholder: "500", type: "number", min: 1, max: 300000, required: true },
  ],

  transform: [
    { key: "expression", label: "Expression", placeholder: "{ count: input.length }", type: "textarea", required: true },
    { key: "inputPath", label: "Input path", placeholder: "input.detections", type: "text" },
    { key: "outputKey", label: "Output key", placeholder: "result", type: "text" },
  ],

  // ═══════════════════════════════════════════════════════════════════
  // INDUSTRIAL INTEGRATION
  // ═══════════════════════════════════════════════════════════════════
  plc_read: [
    { key: "protocol", label: "Protocol", type: "select", options: ["SIEMENS_S7", "ROCKWELL_ETHERNET_IP", "BECKHOFF_ADS", "MITSUBISHI_MC"], required: true },
    { key: "host", label: "Host", placeholder: "192.168.1.50", type: "text", required: true },
    { key: "port", label: "Port", placeholder: "102", type: "number", min: 1, max: 65535 },
    { key: "rack", label: "Rack", placeholder: "0", type: "number", group: "S7" },
    { key: "slot", label: "Slot", placeholder: "1", type: "number", group: "S7" },
    { key: "tag", label: "Tag / DB address", placeholder: "DB1.DBX0.0 or MyTag", type: "text", required: true },
    { key: "dataType", label: "Data type", type: "select", options: ["BOOL", "BYTE", "WORD", "DWORD", "INT", "DINT", "REAL", "STRING"], required: true },
    { key: "pollInterval", label: "Poll interval (ms)", placeholder: "500", type: "number", min: 50, group: "Additional Properties" },
  ],

  plc_write: [
    { key: "protocol", label: "Protocol", type: "select", options: ["SIEMENS_S7", "ROCKWELL_ETHERNET_IP", "BECKHOFF_ADS", "MITSUBISHI_MC"], required: true },
    { key: "host", label: "Host", type: "text", required: true },
    { key: "port", label: "Port", placeholder: "102", type: "number" },
    { key: "tag", label: "Tag / DB address", type: "text", required: true },
    { key: "dataType", label: "Data type", type: "select", options: ["BOOL", "BYTE", "WORD", "DWORD", "INT", "DINT", "REAL", "STRING"], required: true },
    { key: "value", label: "Value", description: "Literal or template {{ input.field }}.", type: "text", required: true },
  ],

  opcua_read: [
    { key: "endpoint", label: "Endpoint", placeholder: "opc.tcp://plc.local:4840", type: "text", required: true },
    { key: "nodeId", label: "Node ID", placeholder: "ns=2;s=Channel1.Device1.Tag1", type: "text", required: true },
    { key: "securityMode", label: "Security mode", type: "select", options: ["NONE", "SIGN", "SIGN_AND_ENCRYPT"], group: "Security" },
    { key: "username", label: "Username", type: "text", group: "Security" },
    { key: "password", label: "Password", type: "password", group: "Security" },
    { key: "certificate", label: "Client certificate (PEM)", type: "textarea", group: "Security" },
  ],

  opcua_write: [
    { key: "endpoint", label: "Endpoint", type: "text", required: true },
    { key: "nodeId", label: "Node ID", type: "text", required: true },
    { key: "value", label: "Value", type: "text", required: true },
    { key: "dataType", label: "Data type", type: "select", options: ["Boolean", "Int16", "Int32", "Float", "Double", "String"] },
  ],

  modbus_read: [
    { key: "host", label: "Host", placeholder: "192.168.1.100", type: "text", required: true },
    { key: "port", label: "Port", placeholder: "502", type: "number" },
    { key: "slaveId", label: "Slave ID", placeholder: "1", type: "number", min: 0, max: 247 },
    { key: "functionCode", label: "Function code", type: "select", options: ["READ_HOLDING_REGISTERS", "READ_INPUT_REGISTERS", "READ_COILS", "READ_DISCRETE_INPUTS"], required: true },
    { key: "address", label: "Register address", placeholder: "40001", type: "number", required: true },
    { key: "count", label: "Count", placeholder: "1", type: "number", min: 1 },
    { key: "dataType", label: "Data type", type: "select", options: ["UINT16", "INT16", "UINT32", "INT32", "FLOAT32"], group: "Additional Properties" },
    { key: "byteOrder", label: "Byte order", type: "select", options: ["BIG_ENDIAN", "LITTLE_ENDIAN", "BIG_ENDIAN_SWAP", "LITTLE_ENDIAN_SWAP"], group: "Additional Properties" },
  ],

  modbus_write: [
    { key: "host", label: "Host", type: "text", required: true },
    { key: "port", label: "Port", placeholder: "502", type: "number" },
    { key: "slaveId", label: "Slave ID", placeholder: "1", type: "number" },
    { key: "functionCode", label: "Function code", type: "select", options: ["WRITE_SINGLE_COIL", "WRITE_SINGLE_REGISTER", "WRITE_MULTIPLE_COILS", "WRITE_MULTIPLE_REGISTERS"], required: true },
    { key: "address", label: "Register address", type: "number", required: true },
    { key: "value", label: "Value", type: "text", required: true },
  ],

  mqtt_publish: [
    { key: "brokerUrl", label: "Broker URL", placeholder: "mqtt://broker:1883", type: "text", required: true },
    { key: "topic", label: "Topic", placeholder: "vision/events/{{ input.cameraId }}", type: "text", required: true },
    { key: "payload", label: "Payload", description: "JSON, literal string, or {{ template }}.", type: "textarea", required: true },
    { key: "qos", label: "QoS", type: "select", options: ["0", "1", "2"] },
    { key: "retain", label: "Retain", type: "toggle", group: "Additional Properties" },
    { key: "username", label: "Username", type: "text", group: "Credentials" },
    { key: "password", label: "Password", type: "password", group: "Credentials" },
  ],

  mqtt_subscribe: [
    { key: "brokerUrl", label: "Broker URL", type: "text", required: true },
    { key: "topic", label: "Topic pattern", description: "Supports + and # wildcards.", placeholder: "sensors/+/temperature", type: "text", required: true },
    { key: "qos", label: "QoS", type: "select", options: ["0", "1", "2"] },
    { key: "username", label: "Username", type: "text", group: "Credentials" },
    { key: "password", label: "Password", type: "password", group: "Credentials" },
  ],

  gpio_trigger: [
    { key: "gateway", label: "Gateway ID", description: "Identifier of the edge device exposing the GPIO.", placeholder: "gateway-01", type: "text", required: true },
    { key: "pin", label: "Pin", placeholder: "17", type: "number", min: 0, max: 64, required: true },
    { key: "state", label: "State", type: "select", options: ["HIGH", "LOW", "TOGGLE", "PULSE"], required: true },
    { key: "pulseDuration", label: "Pulse duration (ms)", placeholder: "500", type: "number", min: 1, max: 60000, group: "Additional Properties" },
  ],

  // ═══════════════════════════════════════════════════════════════════
  // CUSTOM
  // ═══════════════════════════════════════════════════════════════════
  custom_python_block: [
    { key: "code", label: "Python code", description: "Must define `run(inputs: dict) -> dict`.", placeholder: "def run(inputs):\n    return { 'out': inputs['x'] }", type: "textarea", required: true },
    { key: "requirements", label: "Requirements", placeholder: "numpy\nopencv-python", type: "textarea", group: "Additional Properties" },
    { key: "timeout", label: "Timeout (s)", placeholder: "30", type: "number", min: 1, max: 600, group: "Additional Properties" },
    { key: "device", label: "Device", type: "select", options: DEVICES, group: "Additional Properties" },
  ],

  custom_js_block: [
    { key: "code", label: "JavaScript code", description: "Must export a `run(inputs)` function.", placeholder: "export function run(inputs) { return { out: inputs.x }; }", type: "textarea", required: true },
    { key: "timeout", label: "Timeout (s)", placeholder: "10", type: "number", min: 1, max: 120, group: "Additional Properties" },
  ],

  custom_shell: [
    { key: "command", label: "Command", description: "Shell command with {{ input.field }} substitution.", placeholder: "curl -X POST https://example.com --data '{{ input.json }}'", type: "textarea", required: true },
    { key: "workingDir", label: "Working directory", type: "text", group: "Additional Properties" },
    { key: "timeout", label: "Timeout (s)", placeholder: "30", type: "number", min: 1, max: 600, group: "Additional Properties" },
    { key: "captureStderr", label: "Capture stderr", type: "toggle", group: "Additional Properties" },
  ],

  json_transform: [
    { key: "template", label: "Template", description: "JSONata / JMESPath expression.", placeholder: "{ count: length(detections), classes: detections[].class }", type: "textarea", required: true },
    { key: "engine", label: "Engine", type: "select", options: ["JSONATA", "JMESPATH", "JQ"], group: "Additional Properties" },
  ],

  custom_expression: [
    { key: "expression", label: "Expression", description: "Arithmetic / logical formula on input fields.", placeholder: "(input.count > 5) && (input.confidence > 0.8)", type: "textarea", required: true },
  ],

  custom_http: [
    { key: "url", label: "URL", placeholder: "https://api.example.com/v1/data", type: "text", required: true },
    { key: "method", label: "Method", type: "select", options: ["GET", "POST", "PUT", "PATCH", "DELETE"], required: true },
    { key: "headers", label: "Headers (JSON)", placeholder: "{\"Content-Type\":\"application/json\"}", type: "textarea", group: "Additional Properties" },
    { key: "body", label: "Body", description: "String or {{ input.* }} template.", type: "textarea", group: "Additional Properties" },
    { key: "authType", label: "Auth type", type: "select", options: ["NONE", "BEARER", "BASIC", "API_KEY"], group: "Credentials" },
    { key: "authValue", label: "Auth value", type: "password", group: "Credentials" },
    { key: "timeout", label: "Timeout (ms)", placeholder: "10000", type: "number", min: 500, max: 300000, group: "Additional Properties" },
    { key: "retryCount", label: "Retries", placeholder: "2", type: "number", min: 0, max: 10, group: "Additional Properties" },
  ],

  custom_sql: [
    { key: "connectionString", label: "Connection string", placeholder: "postgres://user:pass@host:5432/db", type: "password", required: true },
    { key: "query", label: "Query", description: "Use :param bindings for safe substitution.", placeholder: "SELECT count(*) FROM events WHERE camera_id = :cam", type: "textarea", required: true },
    { key: "params", label: "Params (JSON)", placeholder: "{\"cam\":\"{{ input.cameraId }}\"}", type: "textarea", group: "Additional Properties" },
    { key: "operation", label: "Operation", type: "select", options: ["SELECT", "INSERT", "UPDATE", "DELETE"], group: "Additional Properties" },
  ],

  custom_model_loader: [
    { key: "modelPath", label: "Model file path / URL", placeholder: "/models/my_model.onnx", type: "text", required: true },
    { key: "runtime", label: "Runtime", type: "select", options: ["ONNX", "TensorRT", "TorchScript", "OpenVINO", "CoreML"], required: true },
    { key: "inputSize", label: "Input size", type: "select", options: IMAGE_SIZES, group: "Additional Properties" },
    { key: "labels", label: "Labels (one per line)", type: "textarea", group: "Additional Properties" },
    { key: "preprocess", label: "Preprocessing", type: "select", options: ["NONE", "IMAGENET", "YOLO_LETTERBOX", "CUSTOM"], group: "Additional Properties" },
    { key: "device", label: "Device", type: "select", options: DEVICES, group: "Additional Properties" },
  ],

  reusable_template: [
    { key: "templateId", label: "Template ID", description: "Select a saved composite block template.", placeholder: "tpl_abc123", type: "text", required: true },
    { key: "version", label: "Version", placeholder: "latest", type: "text", group: "Additional Properties" },
  ],

};

export function getConfigFields(type: string): ConfigField[] {
  return CONFIG_FIELDS[type] ?? [];
}
