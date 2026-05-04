import { useState, useMemo, useRef, useEffect } from "react";
import {
  Play,
  FlaskConical,
  Scan,
  ScanFace,
  CarFront,
  PersonStanding,
  Flame,
  Eye,
  Upload,
  Image,
  Video,
  Camera,
  SlidersHorizontal,
  BarChart3,
  Clock,
  Cpu,
  Zap,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RotateCcw,
  Download,
  ChevronDown,
} from "lucide-react";
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  Badge,
  Button,
  Tabs,
  Progress,
  type TabItem,
} from "@vision/ui";
import { cn } from "@/lib/cn";
import { SimpleBarChart } from "@vision/ui";

/* ═══════════════════════════════════
   Mock Models for playground
   ═══════════════════════════════════ */

interface PlaygroundModel {
  id: string;
  name: string;
  category: string;
  icon: typeof Scan;
  accuracy: number;
  latency: number;
  size: number;
  classes: string[];
  description: string;
}

const PLAYGROUND_MODELS: PlaygroundModel[] = [
  { id: "yolov8n", name: "YOLOv8n", category: "Detection", icon: Scan, accuracy: 94.5, latency: 8, size: 32, classes: ["person", "car", "truck", "bus", "motorcycle", "bicycle", "dog", "cat"], description: "Lightweight object detection — fast inference" },
  { id: "yolov8m", name: "YOLOv8m", category: "Detection", icon: Scan, accuracy: 96.2, latency: 18, size: 65, classes: ["person", "car", "truck", "bus", "motorcycle", "bicycle", "dog", "cat", "chair", "table"], description: "Balanced accuracy and speed" },
  { id: "yolov8x", name: "YOLOv8x", category: "Detection", icon: Scan, accuracy: 97.8, latency: 35, size: 130, classes: ["person", "car", "truck", "bus", "motorcycle", "bicycle", "dog", "cat", "chair", "table", "bottle", "cup"], description: "Maximum accuracy — slower inference" },
  { id: "retinaface", name: "RetinaFace", category: "Face Detection", icon: ScanFace, accuracy: 98.1, latency: 12, size: 28, classes: ["face"], description: "Multi-face detection with landmarks" },
  { id: "plate-yolo", name: "Plate-YOLO", category: "License Plate", icon: CarFront, accuracy: 97.3, latency: 22, size: 78, classes: ["license_plate"], description: "End-to-end plate detection and OCR" },
  { id: "pose-v3", name: "PoseEstimation-v3", category: "Pose", icon: PersonStanding, accuracy: 93.4, latency: 25, size: 95, classes: ["person_pose"], description: "17-keypoint human pose estimation" },
  { id: "fire-smoke", name: "FireSmoke-v2", category: "Safety", icon: Flame, accuracy: 91.2, latency: 11, size: 35, classes: ["fire", "smoke"], description: "Early fire and smoke detection" },
  { id: "ppe-v2", name: "PPE-Compliance-v2", category: "Safety", icon: Eye, accuracy: 93.7, latency: 14, size: 48, classes: ["hard_hat", "vest", "goggles", "gloves", "no_hard_hat"], description: "PPE compliance detection" },
];

/* ═══════════════════════════════════
   Mock detection results
   ═══════════════════════════════════ */

interface Detection {
  id: number;
  label: string;
  confidence: number;
  bbox: { x: number; y: number; w: number; h: number }; // percentages
  color: string;
}

const DETECTION_COLORS: Record<string, string> = {
  person: "#22c55e", car: "#f59e0b", truck: "#3b82f6", bus: "#8b5cf6",
  motorcycle: "#ec4899", bicycle: "#06b6d4", dog: "#f97316", cat: "#a855f7",
  face: "#22c55e", license_plate: "#f59e0b", person_pose: "#06b6d4",
  fire: "#ef4444", smoke: "#6b7280", hard_hat: "#22c55e", vest: "#f59e0b",
  goggles: "#3b82f6", gloves: "#8b5cf6", no_hard_hat: "#ef4444",
  chair: "#14b8a6", table: "#64748b", bottle: "#a855f7", cup: "#ec4899",
};

function generateDetections(model: PlaygroundModel, confidence: number): Detection[] {
  const count = 3 + Math.floor(Math.random() * 6);
  return Array.from({ length: count }, (_, i) => {
    const cls = model.classes[Math.floor(Math.random() * model.classes.length)];
    const conf = confidence + Math.random() * (1 - confidence);
    return {
      id: i,
      label: cls,
      confidence: parseFloat((conf * 100).toFixed(1)),
      bbox: {
        x: 5 + Math.random() * 55,
        y: 5 + Math.random() * 40,
        w: 10 + Math.random() * 25,
        h: 15 + Math.random() * 35,
      },
      color: DETECTION_COLORS[cls] ?? "#6366f1",
    };
  }).filter((d) => d.confidence >= confidence * 100);
}

/* ═══════════════════════════════════
   Mock scene SVG (reuse concept)
   ═══════════════════════════════════ */

function MockScene() {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800">
      <svg viewBox="0 0 640 400" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pg-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e293b" stopOpacity="0" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.5" />
          </linearGradient>
        </defs>
        <rect x="0" y="180" width="640" height="220" fill="url(#pg-floor)" />
        {/* Grid lines */}
        {[0, 1, 2, 3].map((i) => <line key={`h${i}`} x1="0" y1={200 + i * 50} x2="640" y2={200 + i * 50} stroke="#1e293b" strokeWidth="0.5" opacity="0.4" />)}
        {/* Person silhouettes */}
        <g opacity="0.5">
          <circle cx="120" cy="155" r="8" fill="#475569" />
          <rect x="112" y="166" width="16" height="28" rx="4" fill="#475569" />
          <rect x="112" y="196" width="6" height="22" rx="2" fill="#475569" />
          <rect x="122" y="196" width="6" height="22" rx="2" fill="#475569" />
        </g>
        <g opacity="0.45">
          <circle cx="320" cy="170" r="7" fill="#475569" />
          <rect x="313" y="180" width="14" height="24" rx="3" fill="#475569" />
          <rect x="313" y="206" width="5" height="18" rx="2" fill="#475569" />
          <rect x="322" y="206" width="5" height="18" rx="2" fill="#475569" />
        </g>
        <g opacity="0.4">
          <circle cx="480" cy="165" r="6" fill="#475569" />
          <rect x="474" y="174" width="12" height="20" rx="3" fill="#475569" />
          <rect x="474" y="196" width="5" height="16" rx="2" fill="#475569" />
          <rect x="481" y="196" width="5" height="16" rx="2" fill="#475569" />
        </g>
        {/* Vehicle */}
        <g opacity="0.4">
          <rect x="380" y="250" width="80" height="30" rx="5" fill="#475569" />
          <rect x="395" y="238" width="40" height="16" rx="4" fill="#475569" />
          <circle cx="395" cy="282" r="6" fill="#334155" />
          <circle cx="445" cy="282" r="6" fill="#334155" />
        </g>
        {/* Ceiling lights */}
        <circle cx="160" cy="30" r="12" fill="#1e293b" opacity="0.4" />
        <circle cx="320" cy="25" r="12" fill="#1e293b" opacity="0.4" />
        <circle cx="480" cy="30" r="12" fill="#1e293b" opacity="0.4" />
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════
   Main Playground Page
   ═══════════════════════════════════ */

export function PlaygroundPage() {
  const [selectedModelId, setSelectedModelId] = useState("yolov8m");
  const [confidence, setConfidence] = useState(0.45);
  const [nmsIou, setNmsIou] = useState(0.5);
  const [maxDetections, setMaxDetections] = useState(100);
  const [imageSize, setImageSize] = useState(640);
  const [isRunning, setIsRunning] = useState(false);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [inferenceTime, setInferenceTime] = useState<number | null>(null);
  const [runHistory, setRunHistory] = useState<{ model: string; time: number; dets: number; conf: number }[]>([]);

  const selectedModel = PLAYGROUND_MODELS.find((m) => m.id === selectedModelId)!;

  const runInference = () => {
    setIsRunning(true);
    setDetections([]);
    setInferenceTime(null);

    setTimeout(() => {
      const dets = generateDetections(selectedModel, confidence);
      const time = selectedModel.latency + (Math.random() - 0.5) * selectedModel.latency * 0.4;
      setDetections(dets);
      setInferenceTime(parseFloat(time.toFixed(1)));
      setIsRunning(false);
      setRunHistory((prev) => [...prev, { model: selectedModel.name, time: parseFloat(time.toFixed(1)), dets: dets.length, conf: confidence }].slice(-10));
    }, 800 + Math.random() * 1200);
  };

  const classCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const d of detections) {
      counts[d.label] = (counts[d.label] ?? 0) + 1;
    }
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [detections]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Model Playground"
        description="Test models interactively — adjust parameters and see results in real-time"
        icon={
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-muted">
            <FlaskConical size={20} className="text-accent" />
          </div>
        }
      />

      <div className="flex gap-6">
        {/* ── Left: Model Selection + Parameters ── */}
        <div className="w-[320px] shrink-0 space-y-4">
          {/* Model selector */}
          <Card variant="elevated">
            <CardHeader><CardTitle className="text-sm">Select Model</CardTitle></CardHeader>
            <CardBody className="p-3 space-y-2 max-h-[280px] overflow-y-auto">
              {PLAYGROUND_MODELS.map((m) => {
                const Icon = m.icon;
                const isSelected = m.id === selectedModelId;
                return (
                  <button key={m.id} onClick={() => setSelectedModelId(m.id)} className={cn(
                    "flex w-full items-center gap-3 rounded-card border p-3 text-left transition-all",
                    isSelected ? "border-accent bg-accent/5" : "border-border bg-surface-0 hover:border-accent/30",
                  )}>
                    <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", isSelected ? "bg-accent" : "bg-surface-3")}>
                      <Icon size={14} className={isSelected ? "text-white" : "text-text-muted"} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-text-primary">{m.name}</p>
                      <p className="text-2xs text-text-muted truncate">{m.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xs text-text-muted tabular-nums">{m.latency}ms</p>
                      <p className="text-2xs text-text-muted tabular-nums">{m.size}MB</p>
                    </div>
                  </button>
                );
              })}
            </CardBody>
          </Card>

          {/* Parameters */}
          <Card variant="elevated">
            <CardHeader><CardTitle className="text-sm flex items-center gap-2"><SlidersHorizontal size={14} /> Parameters</CardTitle></CardHeader>
            <CardBody className="p-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-text-secondary">Confidence Threshold</label>
                  <span className="text-xs font-mono text-accent tabular-nums">{confidence.toFixed(2)}</span>
                </div>
                <input type="range" min="10" max="95" value={confidence * 100} onChange={(e) => setConfidence(parseInt(e.target.value) / 100)} className="w-full accent-accent" />
                <div className="flex justify-between text-2xs text-text-muted"><span>0.10</span><span>0.95</span></div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-text-secondary">NMS IoU Threshold</label>
                  <span className="text-xs font-mono text-accent tabular-nums">{nmsIou.toFixed(2)}</span>
                </div>
                <input type="range" min="10" max="90" value={nmsIou * 100} onChange={(e) => setNmsIou(parseInt(e.target.value) / 100)} className="w-full accent-accent" />
                <div className="flex justify-between text-2xs text-text-muted"><span>0.10</span><span>0.90</span></div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-text-secondary">Max Detections</label>
                  <span className="text-xs font-mono text-accent tabular-nums">{maxDetections}</span>
                </div>
                <input type="range" min="10" max="300" step="10" value={maxDetections} onChange={(e) => setMaxDetections(parseInt(e.target.value))} className="w-full accent-accent" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-text-secondary">Input Size</label>
                  <span className="text-xs font-mono text-accent tabular-nums">{imageSize}px</span>
                </div>
                <div className="flex gap-1.5">
                  {[320, 480, 640, 960, 1280].map((s) => (
                    <button key={s} onClick={() => setImageSize(s)} className={cn("rounded-button px-2.5 py-1 text-2xs font-medium transition-colors", imageSize === s ? "bg-accent text-white" : "bg-surface-3 text-text-muted hover:bg-surface-4")}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <Button className="w-full" leftIcon={isRunning ? <RotateCcw size={14} className="animate-spin" /> : <Play size={14} />} onClick={runInference} disabled={isRunning}>
                {isRunning ? "Running..." : "Run Inference"}
              </Button>
            </CardBody>
          </Card>

          {/* Model info */}
          <Card variant="elevated">
            <CardBody className="p-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-lg font-bold text-text-primary tabular-nums">{selectedModel.accuracy}%</p>
                  <p className="text-2xs text-text-muted">Accuracy</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-text-primary tabular-nums">{selectedModel.latency}ms</p>
                  <p className="text-2xs text-text-muted">Latency</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-text-primary tabular-nums">{selectedModel.size}MB</p>
                  <p className="text-2xs text-text-muted">Size</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1">
                {selectedModel.classes.map((c) => (
                  <span key={c} className="rounded-badge px-1.5 py-0.5 text-2xs" style={{ backgroundColor: `${DETECTION_COLORS[c] ?? "#6366f1"}20`, color: DETECTION_COLORS[c] ?? "#6366f1" }}>{c}</span>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* ── Right: Visual Output + Results ── */}
        <div className="flex-1 space-y-4">
          {/* Visual output area */}
          <Card variant="elevated">
            <CardHeader>
              <CardTitle className="text-sm">Inference Output</CardTitle>
              {inferenceTime !== null && (
                <div className="flex items-center gap-3">
                  <Badge color="success">{detections.length} detections</Badge>
                  <Badge>{inferenceTime}ms</Badge>
                </div>
              )}
            </CardHeader>
            <CardBody className="p-0">
              <div className="relative aspect-video bg-slate-900 rounded-b-card overflow-hidden">
                {/* Mock scene */}
                <MockScene />

                {/* Bounding boxes */}
                {detections.map((det) => (
                  <div key={det.id} className="absolute" style={{ left: `${det.bbox.x}%`, top: `${det.bbox.y}%`, width: `${det.bbox.w}%`, height: `${det.bbox.h}%` }}>
                    <div className="absolute inset-0 rounded-sm" style={{ border: `2px solid ${det.color}` }} />
                    {/* Corner brackets */}
                    <div className="absolute -left-px -top-px w-2 h-2 border-l-2 border-t-2 rounded-tl-sm" style={{ borderColor: det.color }} />
                    <div className="absolute -right-px -top-px w-2 h-2 border-r-2 border-t-2 rounded-tr-sm" style={{ borderColor: det.color }} />
                    <div className="absolute -left-px -bottom-px w-2 h-2 border-l-2 border-b-2 rounded-bl-sm" style={{ borderColor: det.color }} />
                    <div className="absolute -right-px -bottom-px w-2 h-2 border-r-2 border-b-2 rounded-br-sm" style={{ borderColor: det.color }} />
                    {/* Label */}
                    <div className="absolute -top-5 left-0 rounded px-1.5 py-0.5 text-[10px] font-bold text-white whitespace-nowrap" style={{ backgroundColor: det.color }}>
                      {det.label} {det.confidence}%
                    </div>
                  </div>
                ))}

                {/* Running overlay */}
                {isRunning && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <div className="flex items-center gap-3 rounded-xl bg-surface-1/90 px-6 py-3">
                      <RotateCcw size={18} className="text-accent animate-spin" />
                      <span className="text-sm font-medium text-text-primary">Running {selectedModel.name}...</span>
                    </div>
                  </div>
                )}

                {/* Empty state */}
                {!isRunning && detections.length === 0 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Camera size={32} className="text-white/10 mb-2" />
                    <p className="text-xs text-white/30">Click "Run Inference" to test the model</p>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Results tabs */}
          <Tabs items={[
            {
              label: "Detection Results",
              icon: <Scan size={13} />,
              content: (
                <div className="space-y-3">
                  {detections.length === 0 ? (
                    <p className="text-xs text-text-muted text-center py-8">No detections yet</p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2">
                      {detections.map((det) => (
                        <div key={det.id} className="flex items-center gap-3 rounded-card border border-border bg-surface-1 px-4 py-2.5">
                          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: det.color }} />
                          <span className="text-xs font-semibold text-text-primary w-28">{det.label}</span>
                          <div className="flex-1">
                            <div className="h-1.5 rounded-full bg-surface-3 overflow-hidden">
                              <div className="h-full rounded-full transition-all" style={{ width: `${det.confidence}%`, backgroundColor: det.color }} />
                            </div>
                          </div>
                          <span className="text-xs font-mono text-text-secondary tabular-nums w-14 text-right">{det.confidence}%</span>
                          <span className="text-2xs text-text-muted font-mono">
                            [{Math.round(det.bbox.x)}, {Math.round(det.bbox.y)}, {Math.round(det.bbox.w)}, {Math.round(det.bbox.h)}]
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ),
            },
            {
              label: "Class Distribution",
              icon: <BarChart3 size={13} />,
              content: (
                <div>
                  {classCounts.length > 0 ? (
                    <SimpleBarChart data={classCounts} xKey="name" bars={[{ key: "count", label: "Count" }]} height={250} />
                  ) : (
                    <p className="text-xs text-text-muted text-center py-8">Run inference to see distribution</p>
                  )}
                </div>
              ),
            },
            {
              label: "Run History",
              icon: <Clock size={13} />,
              content: (
                <div className="space-y-2">
                  {runHistory.length === 0 ? (
                    <p className="text-xs text-text-muted text-center py-8">No runs yet</p>
                  ) : (
                    runHistory.slice().reverse().map((run, i) => (
                      <div key={i} className="flex items-center gap-4 rounded-card border border-border bg-surface-1 px-4 py-2.5">
                        <Badge variant="accent" size="sm">{run.model}</Badge>
                        <span className="text-xs text-text-secondary">{run.dets} detections</span>
                        <span className="text-xs text-text-muted">conf {run.conf.toFixed(2)}</span>
                        <div className="flex-1" />
                        <span className={cn("text-xs font-mono tabular-nums", run.time < 15 ? "text-success" : run.time < 30 ? "text-warning" : "text-error")}>{run.time}ms</span>
                      </div>
                    ))
                  )}
                </div>
              ),
            },
            {
              label: "Performance",
              icon: <Cpu size={13} />,
              content: (
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardBody className="p-4 space-y-3">
                      <p className="text-xs font-semibold text-text-secondary">Inference Speed</p>
                      <div className="space-y-2">
                        {PLAYGROUND_MODELS.slice(0, 5).map((m) => (
                          <div key={m.id} className="flex items-center gap-2">
                            <span className="text-2xs text-text-muted w-20 truncate">{m.name}</span>
                            <div className="flex-1 h-2 rounded-full bg-surface-3 overflow-hidden">
                              <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (1 / m.latency) * 800)}%` }} />
                            </div>
                            <span className="text-2xs text-text-muted tabular-nums w-10 text-right">{m.latency}ms</span>
                          </div>
                        ))}
                      </div>
                    </CardBody>
                  </Card>
                  <Card>
                    <CardBody className="p-4 space-y-3">
                      <p className="text-xs font-semibold text-text-secondary">Model Accuracy</p>
                      <div className="space-y-2">
                        {PLAYGROUND_MODELS.slice(0, 5).map((m) => (
                          <div key={m.id} className="flex items-center gap-2">
                            <span className="text-2xs text-text-muted w-20 truncate">{m.name}</span>
                            <div className="flex-1 h-2 rounded-full bg-surface-3 overflow-hidden">
                              <div className="h-full rounded-full bg-success" style={{ width: `${m.accuracy}%` }} />
                            </div>
                            <span className="text-2xs text-text-muted tabular-nums w-12 text-right">{m.accuracy}%</span>
                          </div>
                        ))}
                      </div>
                    </CardBody>
                  </Card>
                </div>
              ),
            },
          ]} />
        </div>
      </div>
    </div>
  );
}
