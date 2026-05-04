import { useMemo, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, Monitor, Cpu, HardDrive, MemoryStick, Wifi, Clock, MapPin, Server,
  Activity, Radio, Camera, CameraOff, Box, CirclePlay, CirclePause, Thermometer,
  Network, Play, Pause, Eye, Copy, AlertTriangle,
} from "lucide-react";
import {
  PageHeader, Card, CardHeader, CardTitle, CardBody, Tabs, Table, TableHead,
  TableTh, TableBody, TableRow, TableCell, Badge, Button, type TabItem,
} from "@vision/ui";
import { cn } from "@/lib/cn";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { HealthRing } from "@/components/shared/HealthRing";
import { LiveBadge } from "@/components/shared/LiveBadge";
import { Sparkline } from "@/components/shared/Sparkline";
import { StorageBar } from "@/components/shared/StorageBar";
import { generateMacMinis } from "@/data/mock/mac-minis.mock";
import { generateDVRs, type DVR } from "@/data/mock/dvrs.mock";
import { generateNVRs } from "@/data/mock/nvrs.mock";
import { mockBranches } from "@/data/mock/branches.mock";
import { mockClients } from "@/data/mock/clients.mock";
import { useMonitoringStore } from "@/stores/monitoring.store";
import { useMonitoringSimulation } from "@/hooks/useMonitoringSimulation";
import { relativeTime } from "@/utils/formatters";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

/* ═══════════════════════════════════
   Mock processes & pipelines
   ═══════════════════════════════════ */

const mockProcesses = [
  { name: "vision-ai-core", pid: 1201, cpu: 34.2, ram: 1240, status: "running" },
  { name: "stream-manager", pid: 1205, cpu: 12.8, ram: 860, status: "running" },
  { name: "inference-engine", pid: 1210, cpu: 48.6, ram: 2100, status: "running" },
  { name: "mqtt-agent", pid: 1215, cpu: 2.1, ram: 120, status: "running" },
  { name: "log-collector", pid: 1220, cpu: 1.4, ram: 85, status: "running" },
];

const mockModels = [
  { name: "YOLOv8m-PPE", version: "v2.4", size: "65 MB", status: "Active", inferences: 14520 },
  { name: "RetinaFace-HD", version: "v1.8", size: "28 MB", status: "Active", inferences: 8910 },
  { name: "FireSmoke-v2", version: "v2.0", size: "35 MB", status: "Standby", inferences: 87 },
];

const mockPipelines = [
  { id: "p1", name: "PPE Compliance", status: "running", input: "DVR Ch-01", models: "YOLOv8m-PPE", started: "2h ago", cpu: 22, gpu: 34 },
  { id: "p2", name: "Face Access Control", status: "running", input: "DVR Ch-03", models: "RetinaFace-HD", started: "2h ago", cpu: 12, gpu: 18 },
  { id: "p3", name: "Fire Detection", status: "paused", input: "DVR Ch-07", models: "FireSmoke-v2", started: "—", cpu: 0, gpu: 0 },
  { id: "p4", name: "Vehicle Counter", status: "running", input: "DVR Ch-12", models: "YOLOv8m-PPE", started: "1h ago", cpu: 8, gpu: 15 },
];

/* ═══════════════════════════════════
   Edge Device Tab (with live gauges)
   ═══════════════════════════════════ */

function EdgeDeviceTab({ macMini, liveMetrics }: { macMini: ReturnType<typeof generateMacMinis>[0]; liveMetrics: ReturnType<typeof useMonitoringStore.getState>["deviceHealth"][string] | undefined }) {
  const cpu = liveMetrics?.cpu ?? macMini.cpu;
  const ram = liveMetrics?.ram ?? macMini.ram;
  const gpu = liveMetrics?.gpu ?? macMini.gpu;
  const temp = liveMetrics?.temp ?? 54;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end"><LiveBadge /></div>

      {/* Specs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "CPU", value: macMini.cpuModel, icon: Cpu },
          { label: "RAM", value: macMini.ramTotal, icon: MemoryStick },
          { label: "Storage", value: macMini.diskTotal, icon: HardDrive },
          { label: "GPU", value: macMini.gpuModel, icon: Monitor },
        ].map((s) => (
          <Card key={s.label}><CardBody className="flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-2"><s.icon size={16} className="text-text-muted" /></div><div><p className="text-2xs text-text-muted">{s.label}</p><p className="text-xs font-semibold text-text-primary">{s.value}</p></div></CardBody></Card>
        ))}
      </div>

      {/* Live gauges + sparklines */}
      <Card variant="elevated">
        <CardHeader><CardTitle>Resource Utilization</CardTitle><span className="text-2xs text-text-muted">Updates every 2s</span></CardHeader>
        <CardBody>
          <div className="flex items-center justify-center gap-8 mb-6">
            <HealthRing value={cpu} label="CPU" size={80} />
            <HealthRing value={ram} label="RAM" size={80} />
            <HealthRing value={gpu} label="GPU" size={80} />
            <div className="text-center">
              <p className={cn("text-2xl font-bold tabular-nums", temp < 70 ? "text-success" : temp < 85 ? "text-warning" : "text-error")}>{temp}°C</p>
              <p className="text-2xs text-text-muted mt-1">Temp</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-2xs text-text-muted mb-1">CPU History (60s)</p>
              <Sparkline data={liveMetrics?.cpuHistory ?? []} width={300} height={40} color="var(--color-accent)" />
            </div>
            <div>
              <p className="text-2xs text-text-muted mb-1">GPU History (60s)</p>
              <Sparkline data={liveMetrics?.gpuHistory ?? []} width={300} height={40} color="#06b6d4" />
            </div>
          </div>
          {liveMetrics && (
            <div className="mt-4 flex items-center gap-6 text-xs text-text-muted">
              <span className="flex items-center gap-1"><Network size={12} /> In: {liveMetrics.networkIn.toFixed(1)} Mbps</span>
              <span className="flex items-center gap-1"><Network size={12} /> Out: {liveMetrics.networkOut.toFixed(1)} Mbps</span>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Processes */}
      <Card variant="elevated">
        <CardHeader><CardTitle>Running Processes</CardTitle><Badge>{mockProcesses.length}</Badge></CardHeader>
        <Table>
          <TableHead><tr><TableTh>Process</TableTh><TableTh>PID</TableTh><TableTh>CPU %</TableTh><TableTh>Memory</TableTh><TableTh>Status</TableTh></tr></TableHead>
          <TableBody>
            {mockProcesses.map((p) => (
              <TableRow key={p.pid}>
                <TableCell><span className="font-mono text-xs font-medium text-accent">{p.name}</span></TableCell>
                <TableCell><span className="font-mono text-xs text-text-muted">{p.pid}</span></TableCell>
                <TableCell><span className={cn("text-xs font-semibold", p.cpu < 30 ? "text-success" : p.cpu < 60 ? "text-warning" : "text-error")}>{p.cpu}%</span></TableCell>
                <TableCell><span className="text-xs">{p.ram} MB</span></TableCell>
                <TableCell><StatusBadge status={p.status} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Deployed models */}
      <Card variant="elevated">
        <CardHeader><CardTitle>Deployed Models</CardTitle><Badge>{mockModels.length}</Badge></CardHeader>
        <CardBody className="space-y-2">
          {mockModels.map((m) => (
            <div key={m.name} className="flex items-center justify-between rounded-lg border border-border bg-surface-0 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", m.status === "Active" ? "bg-success-muted" : "bg-surface-3")}>
                  {m.status === "Active" ? <CirclePlay size={14} className="text-success" /> : <CirclePause size={14} className="text-text-muted" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-text-primary">{m.name} <span className="text-text-muted">{m.version}</span></p>
                  <p className="text-2xs text-text-muted">{m.size} &middot; {m.inferences.toLocaleString()} inferences</p>
                </div>
              </div>
              <StatusBadge status={m.status === "Active" ? "active" : "paused"} />
            </div>
          ))}
        </CardBody>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════
   Scene descriptions for DVR channels
   ═══════════════════════════════════ */

const dvrChannelDescriptions: Record<string, string> = {
  "Main Entrance": "Monitors primary entry point — tracks foot traffic, tailgating, and access control events.",
  "Rear Exit": "Covers secondary exit — emergency egress monitoring and unauthorized after-hours access.",
  "Parking Lot A": "Wide-angle view of visitor parking — vehicle counting, license plate capture, and loitering.",
  "Parking Lot B": "Employee parking zone — vehicle tracking, perimeter breach, and time-based access.",
  "Loading Dock": "Active loading/unloading area — forklift safety, PPE compliance, and inventory monitoring.",
  "Lobby": "Front reception area — visitor counting, dwell time analysis, and VIP recognition.",
  "Corridor 1F": "Ground floor corridor — movement tracking, crowd density, and abandoned object detection.",
  "Corridor 2F": "Second floor corridor — foot traffic flow analysis and restricted zone monitoring.",
  "Stairwell A": "Primary staircase — fall detection, crowd flow, and emergency evacuation monitoring.",
  "Stairwell B": "Secondary staircase — backup emergency route monitoring and access logging.",
  "Server Room": "Critical infrastructure area — unauthorized access detection and thermal monitoring.",
  "Warehouse": "Storage and logistics area — forklift tracking, PPE compliance, and inventory movement.",
  "Gate A": "Primary vehicle gate — LPR, barrier control integration, and vehicle classification.",
  "Gate B": "Secondary vehicle gate — delivery truck tracking and scheduled access validation.",
  "Rooftop": "Perimeter surveillance — intrusion detection, drone monitoring, and weather observation.",
  "Cafeteria": "Dining area — crowd density monitoring, occupancy counting, and hygiene compliance.",
  "Reception": "Front desk area — visitor check-in monitoring and queue length estimation.",
  "Office Floor": "Open workspace — occupancy analytics, space utilization, and environmental monitoring.",
  "Assembly Area": "Muster point — headcount during drills, crowd formation, and safety compliance.",
  "Storage Room": "Restricted storage — access logging, inventory shrinkage detection, and door monitoring.",
  "Emergency Exit 1": "Fire exit monitoring — door propped open alerts and evacuation flow tracking.",
  "Emergency Exit 2": "Secondary fire exit — obstruction detection and compliance monitoring.",
  "Elevator Hall": "Elevator lobby — wait time analytics, crowd density, and access control.",
  "Break Room": "Staff rest area — occupancy tracking and facility usage analytics.",
  "Perimeter North": "Northern boundary — intrusion detection with virtual tripwire and zone alerts.",
  "Perimeter South": "Southern boundary — perimeter breach monitoring and wildlife filtering.",
  "Perimeter East": "Eastern boundary — fence line monitoring and shadow/lighting adaptation.",
  "Perimeter West": "Western boundary — long-range thermal detection and movement tracking.",
  "Conference Room": "Meeting space — room occupancy, booking validation, and no-show detection.",
  "IT Room": "IT infrastructure — access control, thermal monitoring, and equipment tamper alerts.",
  "Generator Room": "Power systems area — restricted access and equipment status monitoring.",
  "Utility Area": "Mechanical/utility space — leak detection, access logging, and safety compliance.",
};

/* Scene gradient colors per zone type for simulated feed */
const sceneGradients: Record<string, string> = {
  "Main Entrance": "from-slate-800 via-slate-700 to-slate-900",
  "Parking Lot A": "from-zinc-800 via-neutral-700 to-zinc-900",
  "Parking Lot B": "from-zinc-800 via-neutral-700 to-zinc-900",
  "Loading Dock": "from-amber-950 via-stone-800 to-amber-950",
  "Warehouse": "from-stone-800 via-neutral-700 to-stone-900",
  "Rooftop": "from-sky-950 via-slate-800 to-sky-950",
  "Server Room": "from-blue-950 via-slate-800 to-blue-950",
  "Gate A": "from-emerald-950 via-slate-800 to-emerald-950",
  "Gate B": "from-emerald-950 via-slate-800 to-emerald-950",
};

const defaultGradient = "from-gray-800 via-gray-700 to-gray-900";

/* ═══════════════════════════════════
   DVR Tab — with Camera Feed Grid
   ═══════════════════════════════════ */

function DVRTab({ macMiniId }: { macMiniId: string }) {
  const dvrs = useMemo(() => generateDVRs(macMiniId), [macMiniId]);
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {dvrs.length === 0 ? (
        <div className="py-12 text-center text-xs text-text-muted">No DVRs connected to this Mac Mini</div>
      ) : dvrs.map((dvr) => (
        <Card key={dvr.id} variant="elevated">
          {/* DVR header */}
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/15"><Server size={16} className="text-blue-400" /></div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-text-primary">{dvr.brand} {dvr.model}</p>
                  <Badge size="sm">{dvr.connectionType}</Badge>
                  <StatusBadge status={dvr.connectionStatus === "connected" ? "online" : dvr.connectionStatus === "degraded" ? "degraded" : "offline"} />
                </div>
                <p className="text-2xs text-text-muted">{dvr.ip}:{dvr.port} &middot; FW {dvr.firmware} &middot; {dvr.channelCount} channels</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge size="sm" color={dvr.recordingStatus === "recording" ? "success" : dvr.recordingStatus === "stopped" ? "warning" : "error"}>
                {dvr.recordingStatus}
              </Badge>
              <span className="text-2xs text-text-muted">{dvr.retentionDays}d retention</span>
            </div>
          </CardHeader>

          {/* Storage bar */}
          <div className="px-5 py-3 border-b border-border">
            <StorageBar used={dvr.hddUsed} total={dvr.hddTotal} health={dvr.hddHealth} label="HDD Storage" />
          </div>

          {/* Camera Feed Grid */}
          <CardBody>
            <p className="mb-3 text-xs font-semibold text-text-primary flex items-center gap-2"><Camera size={14} className="text-accent" /> Camera Feeds</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {dvr.channels.map((ch) => {
                const gradient = sceneGradients[ch.label] ?? defaultGradient;
                const description = dvrChannelDescriptions[ch.label] ?? "Camera feed monitoring this area for security and safety events.";
                const isLive = ch.status === "live";

                return (
                  <div
                    key={ch.channelNumber}
                    className="group cursor-pointer overflow-hidden rounded-xl border border-border bg-surface-1 transition-all hover:border-accent/40 hover:shadow-lg"
                    onClick={() => {
                      const camId = `cam-${macMiniId}-${ch.channelNumber}`;
                      navigate(`/client-deployments/live-feed/${camId}`);
                    }}
                  >
                    {/* Simulated stream view */}
                    <div className={cn("relative aspect-video overflow-hidden bg-gradient-to-br", gradient)}>
                      {/* Scanline effect */}
                      <div className="pointer-events-none absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)" }} />

                      {/* Center camera icon */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        {isLive ? (
                          <Camera size={32} className="text-white/10" />
                        ) : (
                          <CameraOff size={32} className="text-white/15" />
                        )}
                      </div>

                      {/* LIVE badge */}
                      {isLive && (
                        <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-error/90 px-1.5 py-0.5 shadow-sm">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                          <span className="text-[9px] font-bold text-white tracking-wide">LIVE</span>
                        </div>
                      )}

                      {/* Offline overlay */}
                      {!isLive && (
                        <div className="absolute left-2 top-2 rounded-full bg-black/60 px-1.5 py-0.5">
                          <span className="text-[9px] font-semibold text-red-400 uppercase">{ch.status === "no-signal" ? "No Signal" : "Offline"}</span>
                        </div>
                      )}

                      {/* Recording indicator */}
                      {ch.recordingEnabled && isLive && (
                        <div className="absolute right-2 top-2 flex items-center gap-1">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-error shadow-[0_0_6px_rgba(239,68,68,0.6)]" />
                          <span className="text-[8px] font-bold text-red-300">REC</span>
                        </div>
                      )}

                      {/* Channel number overlay */}
                      <div className="absolute bottom-2 left-2 rounded bg-black/60 px-1.5 py-0.5">
                        <span className="font-mono text-[10px] font-bold text-white/90">CH {String(ch.channelNumber).padStart(2, "0")}</span>
                      </div>

                      {/* Resolution + FPS overlay */}
                      {isLive && (
                        <div className="absolute bottom-2 right-2 rounded bg-black/60 px-1.5 py-0.5">
                          <span className="font-mono text-[9px] text-white/70">{ch.resolution} &middot; {ch.fps}fps</span>
                        </div>
                      )}

                      {/* Timestamp overlay */}
                      {isLive && (
                        <div className="absolute left-2 bottom-7 rounded bg-black/40 px-1 py-0.5">
                          <span className="font-mono text-[8px] text-white/50">{new Date().toLocaleTimeString()} &middot; {new Date().toLocaleDateString()}</span>
                        </div>
                      )}

                      {/* Hover overlay */}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/30">
                        <span className="text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">View Stream &rarr;</span>
                      </div>
                    </div>

                    {/* Camera info */}
                    <div className="space-y-2 p-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-semibold text-text-primary">{ch.label}</h4>
                        <StatusBadge status={ch.status} />
                      </div>

                      {/* Description */}
                      <p className="text-2xs leading-relaxed text-text-muted line-clamp-2">{description}</p>

                      {/* Meta row */}
                      <div className="flex items-center justify-between border-t border-border pt-2">
                        <div className="flex items-center gap-3 text-2xs text-text-muted">
                          <span>{ch.bitrate}</span>
                          <span className="font-mono">{ch.resolution}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            className="rounded p-1 text-text-muted hover:bg-surface-2 hover:text-accent"
                            title="Copy RTSP URL"
                            onClick={(e) => { e.stopPropagation(); navigator.clipboard?.writeText(ch.rtspUrl); }}
                          >
                            <Copy size={11} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardBody>

          {/* Channel detail table */}
          <div className="border-t border-border">
            <div className="px-5 py-3">
              <p className="text-xs font-semibold text-text-primary flex items-center gap-2"><Server size={14} className="text-text-muted" /> Channel Details</p>
            </div>
            <Table>
              <TableHead>
                <tr><TableTh>Ch</TableTh><TableTh>Label</TableTh><TableTh>Status</TableTh><TableTh>Resolution</TableTh><TableTh>FPS</TableTh><TableTh>Bitrate</TableTh><TableTh>Last Frame</TableTh><TableTh>Rec</TableTh><TableTh>Actions</TableTh></tr>
              </TableHead>
              <TableBody>
                {dvr.channels.map((ch) => (
                  <TableRow key={ch.channelNumber}>
                    <TableCell><span className="font-mono text-xs font-bold">{String(ch.channelNumber).padStart(2, "0")}</span></TableCell>
                    <TableCell><span className="text-xs font-medium text-text-primary">{ch.label}</span></TableCell>
                    <TableCell><StatusBadge status={ch.status} /></TableCell>
                    <TableCell><span className="text-2xs text-text-muted">{ch.resolution}</span></TableCell>
                    <TableCell><span className={cn("text-xs font-semibold tabular-nums", ch.fps >= 20 ? "text-success" : ch.fps >= 10 ? "text-warning" : "text-error")}>{ch.fps}</span></TableCell>
                    <TableCell><span className="text-2xs text-text-muted">{ch.bitrate}</span></TableCell>
                    <TableCell><span className="text-2xs text-text-muted">{relativeTime(ch.lastFrame)}</span></TableCell>
                    <TableCell>{ch.recordingEnabled ? <span className="h-2 w-2 rounded-full bg-error inline-block" title="Recording" /> : <span className="text-2xs text-text-muted">Off</span>}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <button className="rounded p-1 text-text-muted hover:bg-surface-2 hover:text-accent" title="Test Stream"><Eye size={11} /></button>
                        <button className="rounded p-1 text-text-muted hover:bg-surface-2 hover:text-accent" title="Copy RTSP URL" onClick={() => navigator.clipboard?.writeText(ch.rtspUrl)}><Copy size={11} /></button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════
   NVR Tab
   ═══════════════════════════════════ */

function NVRTab({ macMiniId, branchCoords, branchName }: { macMiniId: string; branchCoords?: { lat: number; lng: number }; branchName?: string }) {
  const nvrs = useMemo(() => generateNVRs(macMiniId), [macMiniId]);
  const navigate = useNavigate();
  const facilityIcon = useMemo(() => L.divIcon({
    className: "",
    html: `<div style="width:14px;height:14px;border-radius:50%;background:#6366f1;border:2px solid white;box-shadow:0 0 0 4px rgba(99,102,241,0.25)"></div>`,
    iconSize: [14, 14] as [number, number],
    iconAnchor: [7, 7] as [number, number],
  }), []);

  if (nvrs.length === 0 && !branchCoords) {
    return <div className="py-12 text-center text-xs text-text-muted">No NVRs connected to this Mac Mini</div>;
  }

  return (
    <div className="space-y-6">
      {branchCoords && (
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15"><MapPin size={14} className="text-emerald-400" /></div>
              <div>
                <CardTitle>Installation Location</CardTitle>
                {branchName && <p className="text-2xs text-text-muted">{branchName}</p>}
              </div>
            </div>
            <Badge size="sm">Facility Site</Badge>
          </CardHeader>
          <div className="h-64 w-full overflow-hidden rounded-b-card">
            <MapContainer center={[branchCoords.lat, branchCoords.lng]} zoom={14} className="h-full w-full" scrollWheelZoom={false}>
              <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[branchCoords.lat, branchCoords.lng]} icon={facilityIcon}>
                <Popup>
                  <div style={{ fontSize: "12px", lineHeight: "1.5" }}>
                    <strong>{branchName ?? "Facility"}</strong><br />
                    <span style={{ color: "#888" }}>NVR Installation Site</span><br />
                    <span style={{ fontFamily: "monospace", fontSize: "11px" }}>{branchCoords.lat.toFixed(4)}, {branchCoords.lng.toFixed(4)}</span>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        </Card>
      )}

      {nvrs.length === 0 && (
        <div className="py-12 text-center text-xs text-text-muted">No NVRs connected to this Mac Mini</div>
      )}
      {nvrs.map((nvr) => (
        <Card key={nvr.id} variant="elevated">
          {/* NVR header */}
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/15"><Network size={16} className="text-sky-400" /></div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-text-primary">{nvr.brand} {nvr.model}</p>
                  <Badge size="sm">{nvr.deviceId}</Badge>
                  <Badge size="sm">{nvr.connectionType}</Badge>
                  <StatusBadge status={nvr.status} />
                </div>
                <p className="text-2xs text-text-muted">{nvr.ip}:{nvr.port} &middot; MAC {nvr.mac} &middot; FW {nvr.firmware} &middot; {nvr.channelCount} channels</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge size="sm" color={nvr.recordingStatus === "recording" ? "success" : nvr.recordingStatus === "paused" ? "warning" : "error"}>
                {nvr.recordingStatus}
              </Badge>
              <span className="text-2xs text-text-muted">{nvr.retentionDays}d retention</span>
            </div>
          </CardHeader>

          {/* Network stats + Storage row */}
          <div className="grid grid-cols-2 gap-4 border-b border-border px-5 py-3">
            <div className="space-y-2">
              <p className="text-2xs font-semibold text-text-muted uppercase tracking-wider">Network</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><span className="text-text-muted">IP:</span> <span className="font-mono text-text-primary">{nvr.ip}</span></div>
                <div><span className="text-text-muted">Port:</span> <span className="font-mono text-text-primary">{nvr.port}</span></div>
                <div><span className="text-text-muted">In:</span> <span className={cn("font-semibold", nvr.bandwidthIn > 60 ? "text-warning" : "text-success")}>{nvr.bandwidthIn} Mbps</span></div>
                <div><span className="text-text-muted">Out:</span> <span className="text-text-primary">{nvr.bandwidthOut} Mbps</span></div>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-2xs font-semibold text-text-muted uppercase tracking-wider">Storage</p>
              <StorageBar used={nvr.hddUsed} total={nvr.hddTotal} health={nvr.hddHealth} label="HDD" />
            </div>
          </div>

          {/* Camera Feed Grid */}
          <CardBody>
            <p className="mb-3 text-xs font-semibold text-text-primary flex items-center gap-2"><Camera size={14} className="text-accent" /> Camera Feeds</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {nvr.channels.map((ch) => {
                const gradient = sceneGradients[ch.label] ?? defaultGradient;
                const description = dvrChannelDescriptions[ch.label] ?? "IP camera monitoring this area for PPE compliance and safety events.";
                const isLive = ch.status === "live";

                return (
                  <div
                    key={ch.channelNumber}
                    className="group cursor-pointer overflow-hidden rounded-xl border border-border bg-surface-1 transition-all hover:border-accent/40 hover:shadow-lg"
                    onClick={() => {
                      const camId = `cam-${macMiniId}-${ch.channelNumber}`;
                      navigate(`/client-deployments/live-feed/${camId}`);
                    }}
                  >
                    <div className={cn("relative aspect-video overflow-hidden bg-gradient-to-br", gradient)}>
                      <div className="pointer-events-none absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)" }} />

                      <div className="absolute inset-0 flex items-center justify-center">
                        {isLive ? <Camera size={32} className="text-white/10" /> : <CameraOff size={32} className="text-white/15" />}
                      </div>

                      {isLive && (
                        <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-error/90 px-1.5 py-0.5 shadow-sm">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                          <span className="text-[9px] font-bold text-white tracking-wide">LIVE</span>
                        </div>
                      )}

                      {!isLive && (
                        <div className="absolute left-2 top-2 rounded-full bg-black/60 px-1.5 py-0.5">
                          <span className="text-[9px] font-semibold text-red-400 uppercase">{ch.status === "no-signal" ? "No Signal" : "Offline"}</span>
                        </div>
                      )}

                      {ch.recordingEnabled && isLive && (
                        <div className="absolute right-2 top-2 flex items-center gap-1">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-error shadow-[0_0_6px_rgba(239,68,68,0.6)]" />
                          <span className="text-[8px] font-bold text-red-300">REC</span>
                        </div>
                      )}

                      {ch.nightVision && isLive && (
                        <div className="absolute right-2 bottom-2 rounded bg-black/60 px-1.5 py-0.5">
                          <span className="text-[8px] font-semibold text-emerald-400">NV</span>
                        </div>
                      )}

                      <div className="absolute bottom-2 left-2 rounded bg-black/60 px-1.5 py-0.5">
                        <span className="font-mono text-[10px] font-bold text-white/90">CH {String(ch.channelNumber).padStart(2, "0")}</span>
                      </div>

                      {isLive && (
                        <div className="absolute bottom-2 right-2 rounded bg-black/60 px-1.5 py-0.5">
                          <span className="font-mono text-[9px] text-white/70">{ch.resolution} &middot; {ch.fps}fps</span>
                        </div>
                      )}

                      {isLive && (
                        <div className="absolute left-2 bottom-7 rounded bg-black/40 px-1 py-0.5">
                          <span className="font-mono text-[8px] text-white/50">{new Date().toLocaleTimeString()} &middot; {new Date().toLocaleDateString()}</span>
                        </div>
                      )}

                      <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/30">
                        <span className="text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">View Stream &rarr;</span>
                      </div>
                    </div>

                    <div className="space-y-2 p-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-semibold text-text-primary">{ch.label}</h4>
                        <StatusBadge status={ch.status} />
                      </div>

                      <p className="text-2xs leading-relaxed text-text-muted line-clamp-2">{description}</p>

                      <div className="flex items-center justify-between border-t border-border pt-2">
                        <div className="flex items-center gap-3 text-2xs text-text-muted">
                          <span>{ch.bitrate}</span>
                          <span className="font-mono">{ch.resolution}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {ch.poe && <span className="rounded bg-sky-500/15 px-1 py-0.5 text-[9px] font-semibold text-sky-400">PoE</span>}
                          <button
                            className="rounded p-1 text-text-muted hover:bg-surface-2 hover:text-accent"
                            title="Copy RTSP URL"
                            onClick={(e) => { e.stopPropagation(); navigator.clipboard?.writeText(ch.rtspUrl); }}
                          >
                            <Copy size={11} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardBody>

          {/* Channel detail table */}
          <div className="border-t border-border">
            <div className="px-5 py-3">
              <p className="text-xs font-semibold text-text-primary flex items-center gap-2"><Server size={14} className="text-text-muted" /> Channel Details</p>
            </div>
            <Table>
              <TableHead>
                <tr><TableTh>Ch</TableTh><TableTh>Label</TableTh><TableTh>Status</TableTh><TableTh>Resolution</TableTh><TableTh>FPS</TableTh><TableTh>Bitrate</TableTh><TableTh>Last Frame</TableTh><TableTh>PoE</TableTh><TableTh>Rec</TableTh><TableTh>Actions</TableTh></tr>
              </TableHead>
              <TableBody>
                {nvr.channels.map((ch) => (
                  <TableRow key={ch.channelNumber}>
                    <TableCell><span className="font-mono text-xs font-bold">{String(ch.channelNumber).padStart(2, "0")}</span></TableCell>
                    <TableCell><span className="text-xs font-medium text-text-primary">{ch.label}</span></TableCell>
                    <TableCell><StatusBadge status={ch.status} /></TableCell>
                    <TableCell><span className="text-2xs text-text-muted">{ch.resolution}</span></TableCell>
                    <TableCell><span className={cn("text-xs font-semibold tabular-nums", ch.fps >= 20 ? "text-success" : ch.fps >= 10 ? "text-warning" : "text-error")}>{ch.fps}</span></TableCell>
                    <TableCell><span className="text-2xs text-text-muted">{ch.bitrate}</span></TableCell>
                    <TableCell><span className="text-2xs text-text-muted">{relativeTime(ch.lastFrame)}</span></TableCell>
                    <TableCell>{ch.poe ? <span className="text-2xs text-sky-400 font-semibold">PoE</span> : <span className="text-2xs text-text-muted">—</span>}</TableCell>
                    <TableCell>{ch.recordingEnabled ? <span className="h-2 w-2 rounded-full bg-error inline-block" title="Recording" /> : <span className="text-2xs text-text-muted">Off</span>}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <button className="rounded p-1 text-text-muted hover:bg-surface-2 hover:text-accent" title="Test Stream"><Eye size={11} /></button>
                        <button className="rounded p-1 text-text-muted hover:bg-surface-2 hover:text-accent" title="Copy RTSP URL" onClick={() => navigator.clipboard?.writeText(ch.rtspUrl)}><Copy size={11} /></button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════
   Pipelines Tab
   ═══════════════════════════════════ */

function PipelinesTab() {
  return (
    <Card variant="elevated">
      <CardHeader><CardTitle>Active Pipelines</CardTitle><Badge>{mockPipelines.length}</Badge></CardHeader>
      <Table>
        <TableHead>
          <tr><TableTh>Pipeline</TableTh><TableTh>Status</TableTh><TableTh>Input Source</TableTh><TableTh>Models</TableTh><TableTh>Started</TableTh><TableTh>CPU %</TableTh><TableTh>GPU %</TableTh><TableTh>Actions</TableTh></tr>
        </TableHead>
        <TableBody>
          {mockPipelines.map((p) => (
            <TableRow key={p.id}>
              <TableCell><span className="text-xs font-semibold text-text-primary">{p.name}</span></TableCell>
              <TableCell><StatusBadge status={p.status} /></TableCell>
              <TableCell><span className="text-2xs text-text-muted">{p.input}</span></TableCell>
              <TableCell><Badge size="sm" variant="accent">{p.models}</Badge></TableCell>
              <TableCell><span className="text-2xs text-text-muted">{p.started}</span></TableCell>
              <TableCell><span className={cn("text-xs font-semibold tabular-nums", p.cpu < 30 ? "text-success" : p.cpu < 60 ? "text-warning" : "text-error")}>{p.cpu}%</span></TableCell>
              <TableCell><span className={cn("text-xs font-semibold tabular-nums", p.gpu < 40 ? "text-success" : p.gpu < 70 ? "text-warning" : "text-error")}>{p.gpu}%</span></TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost">{p.status === "running" ? <><Pause size={11} /> Pause</> : <><Play size={11} /> Resume</>}</Button>
                  <Button size="sm" variant="ghost"><Eye size={11} /> Logs</Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

/* ═══════════════════════════════════
   Main Page
   ═══════════════════════════════════ */

export default function MacMiniDetailPage() {
  const { macMiniId } = useParams<{ macMiniId: string }>();
  const navigate = useNavigate();

  const macMini = useMemo(() => {
    for (const branch of mockBranches) {
      const mms = generateMacMinis(branch.id, branch.clientId);
      const found = mms.find((m) => m.id === macMiniId);
      if (found) return found;
    }
    const fb = mockBranches[0];
    return generateMacMinis(fb.id, fb.clientId)[0];
  }, [macMiniId]);

  const branch = useMemo(() => mockBranches.find((b) => b.id === macMini.branchId), [macMini.branchId]);
  const client = useMemo(() => mockClients.find((c) => c.id === macMini.clientId), [macMini.clientId]);

  // Start live monitoring simulation for this device
  useMonitoringSimulation([macMini.id]);
  const liveMetrics = useMonitoringStore((s) => s.deviceHealth[macMini.id]);

  const tabItems: TabItem[] = [
    { label: "Edge Device", icon: <Cpu size={14} />, content: <EdgeDeviceTab macMini={macMini} liveMetrics={liveMetrics} /> },
    { label: "DVRs", icon: <Server size={14} />, content: <DVRTab macMiniId={macMini.id} /> },
    { label: "NVRs", icon: <Network size={14} />, content: <NVRTab macMiniId={macMini.id} branchCoords={branch?.coordinates} branchName={branch?.name} /> },
    { label: "Pipelines", icon: <Activity size={14} />, content: <PipelinesTab /> },
  ];

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-accent transition-colors">
        <ArrowLeft size={14} /> Back
      </button>

      {/* Header */}
      <Card variant="elevated">
        <CardBody>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-muted"><Monitor size={24} className="text-accent" /></div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-bold text-text-primary">{macMini.serial}</h2>
                  <StatusBadge status={macMini.status} />
                  <LiveBadge />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                  <span className="flex items-center gap-1"><Server size={12} />{macMini.os}</span>
                  <span className="flex items-center gap-1 font-mono"><Wifi size={12} />{macMini.ip}</span>
                  {branch && <span className="flex items-center gap-1"><MapPin size={12} />{client?.name} &rsaquo; {branch.name}</span>}
                  <span className="flex items-center gap-1"><Clock size={12} />Heartbeat {relativeTime(macMini.lastHeartbeat)}</span>
                  <span className="flex items-center gap-1"><Activity size={12} />Uptime {macMini.uptime}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-md bg-surface-2 px-2.5 py-1 font-mono text-text-secondary">v{macMini.appVersion}</span>
            </div>
          </div>
        </CardBody>
      </Card>

      <Tabs items={tabItems} />
    </div>
  );
}
