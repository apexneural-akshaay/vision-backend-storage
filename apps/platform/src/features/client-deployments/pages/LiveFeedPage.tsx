import { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  X,
  Camera,
  CheckCircle2,
  Flag,
  Tag,
  Trash2,
  AlertTriangle,
  AlertOctagon,
  Info,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { mockBranches } from "@/data/mock/branches.mock";
import { mockClients } from "@/data/mock/clients.mock";
import { generateMacMinis } from "@/data/mock/mac-minis.mock";
import { generateCameras, type Camera as CameraType } from "@/data/mock/cameras.mock";
import {
  generateFeedEvents,
  createRandomEvent,
  type FeedEvent,
  type BoundingBox,
} from "@/data/mock/feed-events.mock";
import { relativeTime } from "@/utils/formatters";

/* ── Detection box colors ── */
const typeColors: Record<string, string> = {
  person: "#22c55e",
  vehicle: "#f59e0b",
  missing_bag: "#06b6d4",
  intrusion: "#ef4444",
  ppe_violation: "#06b6d4",
  missing_helmet: "#06b6d4",
  loitering: "#f59e0b",
  fire: "#ef4444",
  smoke: "#ef4444",
  wrong_way: "#f59e0b",
  crowd_count: "#8b5cf6",
  unauthorized_access: "#ef4444",
};

/* ── Pipeline name mapping ── */
const pipelineNameMap: Record<string, { label: string; color: string }> = {
  person: { label: "Crowd Count", color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
  vehicle: { label: "Vehicle Analytics", color: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
  intrusion: { label: "Perimeter Alert", color: "bg-red-500/20 text-red-400 border-red-500/30" },
  ppe_violation: { label: "PPE Compliance", color: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30" },
  missing_bag: { label: "Bag Detection", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  fire: { label: "Fire Detection", color: "bg-red-500/20 text-red-400 border-red-500/30" },
  smoke: { label: "Smoke Detection", color: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
  loitering: { label: "Loitering Detection", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
  missing_helmet: { label: "Safety Monitor", color: "bg-teal-500/20 text-teal-400 border-teal-500/30" },
  wrong_way: { label: "Traffic Monitor", color: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
  crowd_count: { label: "Crowd Count", color: "bg-violet-500/20 text-violet-400 border-violet-500/30" },
  unauthorized_access: { label: "Access Control", color: "bg-red-500/20 text-red-400 border-red-500/30" },
};

const severityDot: Record<string, string> = { info: "bg-blue-400", warning: "bg-amber-400", critical: "bg-red-400" };

/* ══════════════════════════════════════════════
   Mock Scene Objects — visual elements rendered
   inside the feed to simulate a real camera view
   ══════════════════════════════════════════════ */

interface SceneObject {
  type: "person" | "vehicle" | "bag" | "forklift" | "barrier";
  x: number; // % left
  y: number; // % top
  scale: number;
}

/* Predefined scene layouts per zone type */
const sceneLayouts: Record<string, SceneObject[]> = {
  Entrance: [
    { type: "person", x: 12, y: 25, scale: 1.1 },
    { type: "person", x: 35, y: 40, scale: 0.85 },
    { type: "person", x: 58, y: 30, scale: 1 },
    { type: "bag", x: 38, y: 62, scale: 0.7 },
    { type: "barrier", x: 75, y: 55, scale: 0.9 },
  ],
  Exit: [
    { type: "person", x: 20, y: 35, scale: 0.95 },
    { type: "person", x: 50, y: 28, scale: 1.05 },
    { type: "vehicle", x: 68, y: 48, scale: 0.8 },
    { type: "barrier", x: 8, y: 60, scale: 0.85 },
  ],
  "Loading Dock": [
    { type: "forklift", x: 15, y: 38, scale: 1 },
    { type: "vehicle", x: 55, y: 45, scale: 1.1 },
    { type: "person", x: 38, y: 28, scale: 0.9 },
    { type: "person", x: 72, y: 32, scale: 0.85 },
    { type: "bag", x: 25, y: 60, scale: 0.7 },
  ],
  Warehouse: [
    { type: "forklift", x: 10, y: 40, scale: 1.1 },
    { type: "person", x: 35, y: 30, scale: 1 },
    { type: "person", x: 60, y: 45, scale: 0.9 },
    { type: "person", x: 78, y: 28, scale: 0.8 },
    { type: "bag", x: 50, y: 65, scale: 0.65 },
  ],
  Parking: [
    { type: "vehicle", x: 8, y: 35, scale: 1 },
    { type: "vehicle", x: 35, y: 42, scale: 0.9 },
    { type: "vehicle", x: 62, y: 38, scale: 1.05 },
    { type: "person", x: 48, y: 25, scale: 0.8 },
  ],
  Lobby: [
    { type: "person", x: 15, y: 30, scale: 1 },
    { type: "person", x: 40, y: 38, scale: 0.9 },
    { type: "person", x: 62, y: 25, scale: 1.1 },
    { type: "bag", x: 28, y: 58, scale: 0.7 },
  ],
  Corridor: [
    { type: "person", x: 20, y: 28, scale: 1.15 },
    { type: "person", x: 50, y: 35, scale: 0.85 },
    { type: "person", x: 72, y: 42, scale: 0.75 },
  ],
  "Production Floor": [
    { type: "person", x: 12, y: 30, scale: 1 },
    { type: "person", x: 35, y: 38, scale: 0.9 },
    { type: "forklift", x: 58, y: 42, scale: 1 },
    { type: "person", x: 78, y: 28, scale: 0.85 },
    { type: "bag", x: 45, y: 62, scale: 0.65 },
  ],
  "Assembly Line": [
    { type: "person", x: 10, y: 32, scale: 0.95 },
    { type: "person", x: 30, y: 35, scale: 1 },
    { type: "person", x: 50, y: 30, scale: 0.9 },
    { type: "person", x: 70, y: 38, scale: 1.05 },
  ],
  Rooftop: [
    { type: "person", x: 25, y: 40, scale: 0.8 },
    { type: "barrier", x: 55, y: 50, scale: 1 },
    { type: "person", x: 70, y: 35, scale: 0.75 },
  ],
  Perimeter: [
    { type: "person", x: 18, y: 38, scale: 0.9 },
    { type: "barrier", x: 40, y: 55, scale: 1 },
    { type: "vehicle", x: 65, y: 42, scale: 0.85 },
  ],
  default: [
    { type: "person", x: 15, y: 30, scale: 1 },
    { type: "person", x: 45, y: 38, scale: 0.9 },
    { type: "vehicle", x: 70, y: 45, scale: 0.85 },
    { type: "bag", x: 30, y: 60, scale: 0.7 },
  ],
};

/* SVG scene object renderers */
function PersonSilhouette({ x, y, scale, color }: { x: number; y: number; scale: number; color: string }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity="0.6">
      {/* Head */}
      <circle cx="12" cy="6" r="6" fill={color} />
      {/* Body */}
      <rect x="5" y="14" width="14" height="22" rx="3" fill={color} />
      {/* Left leg */}
      <rect x="5" y="38" width="5" height="18" rx="2" fill={color} />
      {/* Right leg */}
      <rect x="14" y="38" width="5" height="18" rx="2" fill={color} />
      {/* Left arm */}
      <rect x="-2" y="16" width="5" height="16" rx="2" fill={color} transform="rotate(-8, 0, 16)" />
      {/* Right arm */}
      <rect x="21" y="16" width="5" height="16" rx="2" fill={color} transform="rotate(8, 24, 16)" />
    </g>
  );
}

function VehicleSilhouette({ x, y, scale, color }: { x: number; y: number; scale: number; color: string }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity="0.55">
      {/* Body */}
      <rect x="0" y="12" width="80" height="28" rx="4" fill={color} />
      {/* Cabin */}
      <rect x="15" y="0" width="40" height="16" rx="4" fill={color} opacity="0.8" />
      {/* Windshield */}
      <rect x="18" y="2" width="16" height="11" rx="2" fill="#1a2332" opacity="0.7" />
      {/* Rear window */}
      <rect x="38" y="2" width="14" height="11" rx="2" fill="#1a2332" opacity="0.7" />
      {/* Wheels */}
      <circle cx="18" cy="42" r="7" fill="#0f1520" />
      <circle cx="62" cy="42" r="7" fill="#0f1520" />
      <circle cx="18" cy="42" r="3" fill={color} opacity="0.4" />
      <circle cx="62" cy="42" r="3" fill={color} opacity="0.4" />
      {/* Headlights */}
      <rect x="0" y="18" width="3" height="6" rx="1" fill="#fbbf24" opacity="0.7" />
      <rect x="77" y="18" width="3" height="6" rx="1" fill="#ef4444" opacity="0.5" />
    </g>
  );
}

function BagSilhouette({ x, y, scale, color }: { x: number; y: number; scale: number; color: string }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity="0.5">
      {/* Bag body */}
      <rect x="0" y="6" width="22" height="18" rx="3" fill={color} />
      {/* Handle */}
      <path d="M6 6 Q6 0 11 0 Q16 0 16 6" fill="none" stroke={color} strokeWidth="2" />
      {/* Zipper line */}
      <line x1="2" y1="12" x2="20" y2="12" stroke="#0f1520" strokeWidth="1" opacity="0.4" />
    </g>
  );
}

function ForkliftSilhouette({ x, y, scale, color }: { x: number; y: number; scale: number; color: string }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity="0.55">
      {/* Mast */}
      <rect x="0" y="0" width="6" height="40" rx="1" fill={color} opacity="0.7" />
      {/* Forks */}
      <rect x="-4" y="35" width="14" height="3" rx="1" fill={color} />
      <rect x="-4" y="42" width="14" height="3" rx="1" fill={color} />
      {/* Body */}
      <rect x="8" y="12" width="35" height="24" rx="4" fill={color} />
      {/* Cabin */}
      <rect x="12" y="4" width="20" height="14" rx="3" fill={color} opacity="0.8" />
      {/* Cabin window */}
      <rect x="14" y="6" width="10" height="8" rx="2" fill="#1a2332" opacity="0.6" />
      {/* Wheels */}
      <circle cx="16" cy="40" r="6" fill="#0f1520" />
      <circle cx="36" cy="40" r="6" fill="#0f1520" />
      <circle cx="16" cy="40" r="2.5" fill={color} opacity="0.4" />
      <circle cx="36" cy="40" r="2.5" fill={color} opacity="0.4" />
      {/* Counterweight */}
      <rect x="36" y="16" width="10" height="16" rx="2" fill={color} opacity="0.6" />
    </g>
  );
}

function BarrierSilhouette({ x, y, scale, color }: { x: number; y: number; scale: number; color: string }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity="0.4">
      {/* Posts */}
      <rect x="0" y="0" width="4" height="30" rx="1" fill={color} />
      <rect x="36" y="0" width="4" height="30" rx="1" fill={color} />
      {/* Horizontal bars */}
      <rect x="0" y="6" width="40" height="3" rx="1" fill={color} />
      <rect x="0" y="18" width="40" height="3" rx="1" fill={color} />
      {/* Warning stripes */}
      <rect x="4" y="6" width="6" height="3" fill="#fbbf24" opacity="0.6" />
      <rect x="16" y="6" width="6" height="3" fill="#fbbf24" opacity="0.6" />
      <rect x="28" y="6" width="6" height="3" fill="#fbbf24" opacity="0.6" />
    </g>
  );
}

/* Render a single scene object */
function renderSceneObject(obj: SceneObject, idx: number) {
  const colors: Record<string, string> = {
    person: "#3b5a80",
    vehicle: "#4a5568",
    bag: "#4a6670",
    forklift: "#5a6272",
    barrier: "#5a5a6a",
  };
  const c = colors[obj.type] ?? "#4a5568";
  const px = (obj.x / 100) * 900;
  const py = (obj.y / 100) * 500;

  switch (obj.type) {
    case "person":
      return <PersonSilhouette key={idx} x={px} y={py} scale={obj.scale} color={c} />;
    case "vehicle":
      return <VehicleSilhouette key={idx} x={px} y={py} scale={obj.scale} color={c} />;
    case "bag":
      return <BagSilhouette key={idx} x={px} y={py} scale={obj.scale} color={c} />;
    case "forklift":
      return <ForkliftSilhouette key={idx} x={px} y={py} scale={obj.scale} color={c} />;
    case "barrier":
      return <BarrierSilhouette key={idx} x={px} y={py} scale={obj.scale} color={c} />;
    default:
      return null;
  }
}

/* Full mock scene SVG */
function MockSceneSVG({ zone }: { zone: string }) {
  const objects = sceneLayouts[zone] ?? sceneLayouts.default;

  return (
    <svg
      viewBox="0 0 900 500"
      className="absolute inset-0 w-full h-full"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Ground plane / perspective grid */}
      <defs>
        <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f1520" stopOpacity="0" />
          <stop offset="100%" stopColor="#1a2332" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0d1117" />
          <stop offset="100%" stopColor="#131a28" />
        </linearGradient>
      </defs>

      {/* Sky/ceiling area */}
      <rect x="0" y="0" width="900" height="200" fill="url(#skyGrad)" />

      {/* Floor area */}
      <rect x="0" y="200" width="900" height="300" fill="url(#floorGrad)" />

      {/* Perspective grid lines */}
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={`hline-${i}`}
          x1="0"
          y1={240 + i * 60}
          x2="900"
          y2={240 + i * 60}
          stroke="#1e293b"
          strokeWidth="0.5"
          opacity="0.3"
        />
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <line
          key={`vline-${i}`}
          x1={450}
          y1={200}
          x2={i * 112.5}
          y2={500}
          stroke="#1e293b"
          strokeWidth="0.5"
          opacity="0.2"
        />
      ))}

      {/* Zone boundary line */}
      <line x1="50" y1="180" x2="850" y2="180" stroke="#334155" strokeWidth="1" strokeDasharray="8 4" opacity="0.4" />
      <text x="60" y="175" fill="#475569" fontSize="9" fontFamily="monospace" opacity="0.5">ZONE BOUNDARY</text>

      {/* Scene objects */}
      {objects.map((obj, i) => renderSceneObject(obj, i))}

      {/* Ambient details */}
      {/* Ceiling lights */}
      <circle cx="225" cy="30" r="15" fill="#1e293b" opacity="0.3" />
      <circle cx="225" cy="30" r="4" fill="#334155" opacity="0.5" />
      <circle cx="450" cy="25" r="15" fill="#1e293b" opacity="0.3" />
      <circle cx="450" cy="25" r="4" fill="#334155" opacity="0.5" />
      <circle cx="675" cy="30" r="15" fill="#1e293b" opacity="0.3" />
      <circle cx="675" cy="30" r="4" fill="#334155" opacity="0.5" />

      {/* Shadow pools under objects */}
      {objects.map((obj, i) => (
        <ellipse
          key={`shadow-${i}`}
          cx={(obj.x / 100) * 900 + (obj.type === "vehicle" ? 40 : obj.type === "forklift" ? 20 : 12)}
          cy={(obj.y / 100) * 500 + (obj.type === "person" ? 58 : obj.type === "vehicle" ? 50 : 28) * obj.scale}
          rx={obj.type === "vehicle" ? 35 : obj.type === "forklift" ? 22 : 12}
          ry={4}
          fill="#000"
          opacity="0.15"
        />
      ))}

      {/* Corner vignette */}
      <rect x="0" y="0" width="900" height="500" fill="url(#floorGrad)" opacity="0.1" />
    </svg>
  );
}

/* ══════════════════════════════════════
   Resolve camera → mac → branch → client
   ══════════════════════════════════════ */

function resolveCamera(cameraId: string) {
  for (const branch of mockBranches) {
    const macs = generateMacMinis(branch.id, branch.clientId);
    for (const mac of macs) {
      const cams = generateCameras(mac.id);
      const cam = cams.find((c) => c.id === cameraId);
      if (cam) {
        const client = mockClients.find((cl) => cl.id === branch.clientId);
        return { camera: cam, macMini: mac, branch, client: client ?? mockClients[0] };
      }
    }
  }
  const fb = mockBranches[0];
  const fmacs = generateMacMinis(fb.id, fb.clientId);
  const fcams = generateCameras(fmacs[0].id);
  return { camera: fcams[0], macMini: fmacs[0], branch: fb, client: mockClients[0] };
}

/* ══════════════
   Bounding Box
   ══════════════ */

function BoundingBoxOverlay({
  event,
  selected,
  onClick,
}: {
  event: FeedEvent;
  selected: boolean;
  onClick: () => void;
}) {
  const { x, y, w, h } = event.boundingBox;
  const color = typeColors[event.type] ?? "#22c55e";

  return (
    <div
      className="absolute cursor-pointer transition-opacity"
      style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
    >
      <div className="absolute inset-0 rounded-sm" style={{ border: `2px solid ${color}`, opacity: selected ? 1 : 0.8 }} />
      {/* Corner brackets */}
      <div className="absolute -left-px -top-px w-2.5 h-2.5 border-l-2 border-t-2 rounded-tl-sm" style={{ borderColor: color }} />
      <div className="absolute -right-px -top-px w-2.5 h-2.5 border-r-2 border-t-2 rounded-tr-sm" style={{ borderColor: color }} />
      <div className="absolute -left-px -bottom-px w-2.5 h-2.5 border-l-2 border-b-2 rounded-bl-sm" style={{ borderColor: color }} />
      <div className="absolute -right-px -bottom-px w-2.5 h-2.5 border-r-2 border-b-2 rounded-br-sm" style={{ borderColor: color }} />
      {/* Label pill */}
      <div
        className="absolute -top-5 left-0 flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold text-white whitespace-nowrap"
        style={{ backgroundColor: color }}
      >
        {event.label} {event.confidence}%
      </div>
      {/* Selection popover */}
      {selected && (
        <div
          className="absolute -bottom-9 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-md bg-surface-1 border border-border px-1.5 py-1 shadow-dropdown z-20"
          onClick={(e) => e.stopPropagation()}
        >
          <button className="flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] text-success hover:bg-success-muted transition-colors">
            <CheckCircle2 size={11} /> Confirm
          </button>
          <button className="flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] text-accent hover:bg-accent-muted transition-colors">
            <Tag size={11} /> Re-label
          </button>
          <button className="flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] text-warning hover:bg-warning-muted transition-colors">
            <Flag size={11} /> Flag
          </button>
          <button className="flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] text-error hover:bg-error-muted transition-colors">
            <Trash2 size={11} />
          </button>
        </div>
      )}
    </div>
  );
}

/* ══════════
   Info Row
   ══════════ */

function InfoRow({ label, value, valueClass }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-xs text-slate-400">{label}</span>
      <span className={cn("text-xs font-medium text-slate-200", valueClass)}>{value}</span>
    </div>
  );
}

/* ══════════════
   Tracking Lines
   ══════════════ */

function TrackingLines({ events }: { events: FeedEvent[] }) {
  if (events.length < 2) return null;
  // Draw dashed lines connecting first 3 detections of same type
  const personEvents = events.filter((e) => (e.type as string) === "person").slice(0, 3);
  if (personEvents.length < 2) return null;

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
      {personEvents.slice(0, -1).map((ev, i) => {
        const next = personEvents[i + 1];
        const x1 = ev.boundingBox.x + ev.boundingBox.w / 2;
        const y1 = ev.boundingBox.y + ev.boundingBox.h / 2;
        const x2 = next.boundingBox.x + next.boundingBox.w / 2;
        const y2 = next.boundingBox.y + next.boundingBox.h / 2;
        return (
          <line
            key={`track-${i}`}
            x1={`${x1}%`} y1={`${y1}%`}
            x2={`${x2}%`} y2={`${y2}%`}
            stroke="#6366f1"
            strokeWidth="1.5"
            strokeDasharray="6 4"
            opacity="0.5"
          />
        );
      })}
    </svg>
  );
}

/* ═══════════════
   Main Live Feed
   ═══════════════ */

export default function LiveFeedPage() {
  const { cameraId } = useParams<{ cameraId: string }>();
  const navigate = useNavigate();

  const resolved = useMemo(() => resolveCamera(cameraId ?? ""), [cameraId]);
  const { camera, macMini, branch, client } = resolved;

  const [events, setEvents] = useState<FeedEvent[]>(() => generateFeedEvents(camera.id));
  const [selectedBox, setSelectedBox] = useState<string | null>(null);
  const [clock, setClock] = useState(new Date());
  const eventPanelRef = useRef<HTMLDivElement>(null);
  const liveCounterRef = useRef(0);

  // Simulated real-time events
  useEffect(() => {
    const interval = setInterval(() => {
      liveCounterRef.current += 1;
      const newEvent = createRandomEvent(camera.id, liveCounterRef.current);
      setEvents((prev) => [newEvent, ...prev].slice(0, 50));
    }, 5000 + Math.random() * 3000);
    return () => clearInterval(interval);
  }, [camera.id]);

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Auto-scroll event panel
  useEffect(() => {
    if (eventPanelRef.current) eventPanelRef.current.scrollTop = 0;
  }, [events.length]);

  const activeDetections = events.slice(0, 5);
  const todayDetections = events.length;
  const todayAlerts = events.filter((e) => e.severity === "critical").length;
  const lastEvent = events[0];

  const timestamp = `${String(clock.getHours()).padStart(2, "0")}:${String(clock.getMinutes()).padStart(2, "0")}:${String(clock.getSeconds()).padStart(2, "0")}  ·  ${clock.getFullYear()}-${String(clock.getMonth() + 1).padStart(2, "0")}-${String(clock.getDate()).padStart(2, "0")}`;

  const pipelines = useMemo(() => {
    const seen = new Set<string>();
    return camera.detectionTypes
      .map((dt) => pipelineNameMap[dt])
      .filter((p): p is NonNullable<typeof p> => {
        if (!p || seen.has(p.label)) return false;
        seen.add(p.label);
        return true;
      });
  }, [camera.detectionTypes]);

  return (
    <div className="fixed inset-0 z-50 flex bg-[#0a0e1a]">
      {/* ── Left: Live Feed ── */}
      <div
        className="relative flex-1 flex items-center justify-center bg-[#0d1117]"
        onClick={() => setSelectedBox(null)}
      >
        <div className="absolute inset-6 rounded-lg bg-[#0f1520] overflow-hidden">
          {/* Mock scene SVG */}
          <MockSceneSVG zone={camera.zone} />

          {/* Scan line effect */}
          <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.03)_50%)] bg-[length:100%_4px] pointer-events-none z-[2]" />

          {/* Noise grain overlay */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-[2]"
            style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }}
          />

          {/* Tracking lines between detections */}
          <TrackingLines events={activeDetections} />

          {/* Bounding boxes */}
          {activeDetections.map((event) => (
            <BoundingBoxOverlay
              key={event.id}
              event={event}
              selected={selectedBox === event.id}
              onClick={() => setSelectedBox(selectedBox === event.id ? null : event.id)}
            />
          ))}

          {/* LIVE badge */}
          <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-1 z-10">
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            <span className="text-[11px] font-bold text-white tracking-wide">LIVE</span>
          </div>

          {/* Recording indicator */}
          <div className="absolute left-20 top-[18px] flex items-center gap-1.5 z-10">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[9px] font-medium text-slate-500">REC</span>
          </div>

          {/* FPS / Bitrate overlay */}
          <div className="absolute right-4 top-4 flex items-center gap-3 z-10">
            <span className="font-mono text-[10px] text-slate-600">{camera.fps} FPS</span>
            <span className="font-mono text-[10px] text-slate-600">{camera.resolution}</span>
            <span className="font-mono text-[10px] text-slate-600">{camera.codec}</span>
          </div>

          {/* Bottom bar */}
          <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-4 py-2.5 bg-gradient-to-t from-black/40 to-transparent z-10">
            <span className="font-mono text-[11px] text-emerald-500/80">{timestamp}</span>
            <div className="flex items-center gap-3">
              <span className="text-[9px] text-slate-500">{camera.zone.toUpperCase()}</span>
              <span className="font-mono text-[11px] text-sky-500/70">{camera.id}</span>
            </div>
          </div>
        </div>

        {/* Close button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800/80 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors z-30"
        >
          <X size={18} />
        </button>
      </div>

      {/* ── Right: Info Sidebar ── */}
      <div className="w-[360px] flex flex-col border-l border-slate-800 bg-[#0d1117] overflow-y-auto">
        <div className="p-5 space-y-5">
          {/* Zone & location */}
          <div>
            <h2 className="text-lg font-bold text-sky-400">{camera.zone}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{branch.name} &middot; {macMini.serial}</p>
          </div>

          {/* CAMERA section */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">Camera</p>
            <div className="divide-y divide-slate-800">
              <InfoRow label="ID" value={camera.id} />
              <InfoRow label="Status" value={camera.status === "live" ? "Online" : "Offline"} valueClass={camera.status === "live" ? "text-emerald-400" : "text-red-400"} />
              <InfoRow label="Resolution" value={camera.resolution} />
              <InfoRow label="FPS" value={`${camera.fps} fps`} />
              <InfoRow label="Codec" value={camera.codec} />
            </div>
          </div>

          {/* EDGE DEVICE section */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">Edge Device</p>
            <div className="divide-y divide-slate-800">
              <InfoRow label="MAC" value={macMini.serial} />
              <InfoRow label="Model" value={macMini.gpuModel.split(" GPU")[0]} />
              <InfoRow
                label="CPU"
                value={`${macMini.cpu}%`}
                valueClass={macMini.cpu < 50 ? "text-emerald-400" : macMini.cpu < 80 ? "text-amber-400" : "text-red-400"}
              />
              <InfoRow
                label="GPU"
                value={`${macMini.gpu}%`}
                valueClass={macMini.gpu < 50 ? "text-emerald-400" : macMini.gpu < 80 ? "text-amber-400" : "text-red-400"}
              />
            </div>
          </div>

          {/* PIPELINES section */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">Pipelines</p>
            <div className="flex flex-wrap gap-1.5">
              {pipelines.map((p) => (
                <span key={p.label} className={cn("rounded-full border px-2.5 py-1 text-[11px] font-medium", p.color)}>
                  {p.label}
                </span>
              ))}
            </div>
          </div>

          {/* TODAY section */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">Today</p>
            <div className="divide-y divide-slate-800">
              <InfoRow label="Detections" value={String(todayDetections)} />
              <InfoRow label="Alerts" value={String(todayAlerts)} valueClass={todayAlerts > 0 ? "text-red-400" : "text-emerald-400"} />
              <InfoRow label="Last event" value={lastEvent ? relativeTime(lastEvent.timestamp) : "—"} />
            </div>
          </div>
        </div>

        {/* Event feed */}
        <div className="flex-1 border-t border-slate-800">
          <div className="flex items-center justify-between px-5 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Event Feed</p>
            <span className="text-[10px] text-slate-500">{events.length} total</span>
          </div>
          <div ref={eventPanelRef} className="space-y-1 px-3 pb-4 max-h-[300px] overflow-y-auto">
            {events.slice(0, 25).map((event) => (
              <div
                key={event.id}
                className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 hover:bg-slate-800/50 transition-colors"
              >
                <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", severityDot[event.severity])} />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium text-slate-300 truncate">{event.label}</p>
                </div>
                <span className="text-[10px] text-slate-500">{event.confidence}%</span>
                <span className="text-[10px] text-slate-600 whitespace-nowrap">{relativeTime(event.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
