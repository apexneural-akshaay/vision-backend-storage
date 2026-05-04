import { useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Monitor,
  Cpu,
  HardDrive,
  MemoryStick,
  Gpu,
  Camera,
  CameraOff,
  Video,
  Activity,
  Clock,
  MapPin,
  ChevronRight,
  Box,
  CirclePlay,
  CirclePause,
  AlertTriangle,
  AlertOctagon,
  Info,
  CheckCircle2,
  XCircle,
  Rocket,
  Wrench,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  ThermometerSun,
  Wifi,
  WifiOff,
  Server,
  BarChart3,
} from "lucide-react";
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  Button,
  Badge,
  Tabs,
  Table,
  TableHead,
  TableTh,
  TableBody,
  TableRow,
  TableCell,
  Progress,
  SimpleLineChart,
  type TabItem,
} from "@vision/ui";
import { cn } from "@/lib/cn";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { HealthRing } from "@/components/shared/HealthRing";
import { StatCard } from "@/components/shared/StatCard";
import { mockDevices } from "@/data/mock/devices.mock";
import { mockIncidents, mockJobs } from "@/data/mock/ops.mock";
import { relativeTime, formatDate } from "@/utils/formatters";

/* ═══════════════════════════════════
   Mock data enrichment
   ═══════════════════════════════════ */

const mockProcesses = [
  { name: "vision-ai-core", cpu: 34.2, ram: 1240, status: "running", pid: 1201 },
  { name: "stream-manager", cpu: 12.8, ram: 860, status: "running", pid: 1205 },
  { name: "inference-engine", cpu: 48.6, ram: 2100, status: "running", pid: 1210 },
  { name: "mqtt-agent", cpu: 2.1, ram: 120, status: "running", pid: 1215 },
  { name: "log-collector", cpu: 1.4, ram: 85, status: "running", pid: 1220 },
  { name: "watchdog", cpu: 0.3, ram: 45, status: "running", pid: 1225 },
];

const mockModels = [
  { name: "YOLOv8m-PPE", version: "v2.4", size: "65 MB", status: "Active", inferences: 14520, avgLatency: 18 },
  { name: "RetinaFace-HD", version: "v1.8", size: "28 MB", status: "Active", inferences: 8910, avgLatency: 12 },
  { name: "FireSmoke-v2", version: "v2.0", size: "35 MB", status: "Standby", inferences: 87, avgLatency: 11 },
];

const mockStreams = [
  { name: "Main Entrance", url: "rtsp://10.0.1.10:554/stream1", status: "ok", latency: "12ms", bitrate: "4.2 Mbps", packetLoss: "0.01%", resolution: "1920x1080", fps: 30 },
  { name: "Parking Lot", url: "rtsp://10.0.1.10:554/stream2", status: "ok", latency: "15ms", bitrate: "3.8 Mbps", packetLoss: "0.02%", resolution: "1920x1080", fps: 30 },
  { name: "Loading Dock", url: "rtsp://10.0.1.10:554/stream3", status: "degraded", latency: "85ms", bitrate: "2.1 Mbps", packetLoss: "1.2%", resolution: "1280x720", fps: 15 },
  { name: "Server Room", url: "rtsp://10.0.1.10:554/stream4", status: "error", latency: "---", bitrate: "0 Mbps", packetLoss: "100%", resolution: "1920x1080", fps: 0 },
];

const mockCameras = Array.from({ length: 16 }, (_, i) => ({
  id: `CAM-${String(i + 1).padStart(2, "0")}`,
  status: i < 14 ? "live" : "offline",
  resolution: "1920x1080",
  fps: i < 14 ? 30 : 0,
  lastSeen: new Date(Date.now() - Math.floor(Math.random() * (i < 14 ? 60000 : 3600000))).toISOString(),
}));

/* Health timeline — simulated hourly resource usage for last 24h */
const healthTimeline = Array.from({ length: 24 }, (_, i) => ({
  hour: `${String(i).padStart(2, "0")}:00`,
  cpu: Math.round(25 + Math.sin(i * 0.5) * 20 + Math.random() * 10),
  ram: Math.round(55 + Math.sin(i * 0.3) * 12 + Math.random() * 5),
  gpu: Math.round(30 + Math.sin(i * 0.4) * 25 + Math.random() * 8),
  temp: Math.round(42 + Math.sin(i * 0.35) * 12 + Math.random() * 4),
}));

/* Mock SLA data */
const slaMock = { uptime: 99.82, mttr: 12, incidents30d: 4, avgResponseTime: 3.2 };

/* Severity styling */
const severityIcon: Record<string, typeof Info> = { info: Info, warning: AlertTriangle, critical: AlertOctagon };
const severityColor: Record<string, string> = { info: "text-info", warning: "text-warning", critical: "text-error" };

/* ═══════════════════════════════════
   Edge Device Tab
   ═══════════════════════════════════ */

function EdgeDeviceTab({ device }: { device: (typeof mockDevices)[0] }) {
  return (
    <div className="space-y-6">
      {/* System specs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "CPU Model", value: "Apple M2 Pro", icon: Cpu },
          { label: "RAM Total", value: "32 GB", icon: MemoryStick },
          { label: "Disk Total", value: "512 GB SSD", icon: HardDrive },
          { label: "GPU Model", value: "Apple M2 Pro GPU 19-core", icon: Gpu },
        ].map((spec) => (
          <Card key={spec.label}>
            <CardBody className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-2"><spec.icon size={16} className="text-text-muted" /></div>
              <div>
                <p className="text-2xs font-medium text-text-muted">{spec.label}</p>
                <p className="text-sm font-semibold text-text-primary">{spec.value}</p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Health rings */}
      <Card variant="elevated">
        <CardHeader><CardTitle>Resource Utilization</CardTitle></CardHeader>
        <CardBody>
          <div className="flex items-center justify-center gap-10">
            <HealthRing value={device.cpu} label="CPU" size={88} />
            <HealthRing value={device.ram} label="RAM" size={88} />
            <HealthRing value={device.gpu} label="GPU" size={88} />
            <HealthRing value={device.disk} label="Disk" size={88} />
          </div>
        </CardBody>
      </Card>

      {/* Processes */}
      <Card variant="elevated">
        <CardHeader><CardTitle>Running Processes</CardTitle><Badge>{mockProcesses.length} active</Badge></CardHeader>
        <Table>
          <TableHead>
            <tr><TableTh>Process</TableTh><TableTh>PID</TableTh><TableTh>CPU %</TableTh><TableTh>Memory</TableTh><TableTh>Status</TableTh></tr>
          </TableHead>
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

      {/* Installed models */}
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
                  <p className="text-2xs text-text-muted">{m.size} &middot; {m.inferences.toLocaleString()} inferences &middot; avg {m.avgLatency}ms</p>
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
   Operations & Metrics Tab (NEW)
   ═══════════════════════════════════ */

function OpsMetricsTab({ device }: { device: (typeof mockDevices)[0] }) {
  const deviceIncidents = mockIncidents.filter((inc) => inc.deviceSerial === device.serial || inc.clientName === device.clientName);
  const deviceJobs = mockJobs.filter((j) => j.target.includes(device.serial) || j.target.includes(device.clientName) || j.target.includes("All"));
  const openIncidents = deviceIncidents.filter((i) => i.status === "open");
  const criticalCount = deviceIncidents.filter((i) => i.severity === "critical").length;

  return (
    <div className="space-y-6">
      {/* SLA & Health KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Uptime (30d)" value={`${slaMock.uptime}%`} icon={ShieldCheck} />
        <StatCard label="MTTR" value={`${slaMock.mttr} min`} icon={Wrench} />
        <StatCard label="Incidents (30d)" value={slaMock.incidents30d} icon={AlertTriangle} />
        <StatCard label="Avg Response" value={`${slaMock.avgResponseTime}s`} icon={Clock} />
      </div>

      {/* 24h Health Timeline */}
      <Card variant="elevated">
        <CardHeader><CardTitle>24-Hour Resource Timeline</CardTitle></CardHeader>
        <CardBody>
          <SimpleLineChart
            data={healthTimeline}
            xKey="hour"
            lines={[
              { key: "cpu", label: "CPU %" },
              { key: "ram", label: "RAM %" },
              { key: "gpu", label: "GPU %" },
              { key: "temp", label: "Temp °C" },
            ]}
            height={280}
          />
        </CardBody>
      </Card>

      {/* Device Incidents */}
      <Card variant="elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><AlertTriangle size={14} /> Incidents</CardTitle>
          <div className="flex items-center gap-2">
            {openIncidents.length > 0 && <Badge color="error">{openIncidents.length} open</Badge>}
            <Badge>{deviceIncidents.length} total</Badge>
          </div>
        </CardHeader>
        <CardBody className="p-0">
          {deviceIncidents.length === 0 ? (
            <div className="py-8 text-center text-xs text-text-muted">No incidents recorded for this device</div>
          ) : (
            <div className="divide-y divide-border">
              {deviceIncidents.map((inc) => {
                const Icon = severityIcon[inc.severity] ?? Info;
                return (
                  <div key={inc.id} className="flex items-start gap-3 px-4 py-3">
                    <Icon size={14} className={cn("mt-0.5 shrink-0", severityColor[inc.severity])} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-semibold text-text-primary">{inc.title}</p>
                        <Badge size="sm" color={inc.status === "open" ? "error" : "success"}>{inc.status}</Badge>
                      </div>
                      <p className="text-2xs text-text-muted mt-0.5">{inc.message}</p>
                      <p className="text-2xs text-text-muted mt-1">{relativeTime(inc.timestamp)} &middot; {inc.deviceSerial}</p>
                    </div>
                    <Badge size="sm" color={inc.severity === "critical" ? "error" : inc.severity === "warning" ? "warning" : "default"}>
                      {inc.severity}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Deployment Jobs */}
      <Card variant="elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Rocket size={14} /> Deployment Jobs</CardTitle>
          <Badge>{deviceJobs.length}</Badge>
        </CardHeader>
        <CardBody className="p-0">
          {deviceJobs.length === 0 ? (
            <div className="py-8 text-center text-xs text-text-muted">No deployment jobs for this device</div>
          ) : (
            <div className="divide-y divide-border">
              {deviceJobs.map((job) => (
                <div key={job.id} className="flex items-center gap-4 px-4 py-3">
                  <div className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                    job.status === "complete" ? "bg-success-muted" : job.status === "running" ? "bg-accent-muted" : job.status === "failed" ? "bg-error-muted" : "bg-surface-3",
                  )}>
                    {job.status === "complete" ? <CheckCircle2 size={14} className="text-success" /> :
                     job.status === "running" ? <Rocket size={14} className="text-accent" /> :
                     job.status === "failed" ? <XCircle size={14} className="text-error" /> :
                     <Clock size={14} className="text-text-muted" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold text-text-primary">{job.type}</p>
                      <span className="text-2xs text-text-muted">{job.target}</span>
                    </div>
                    {(job.status === "running" || job.status === "queued") && (
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-surface-3 overflow-hidden">
                          <div className={cn("h-full rounded-full transition-all", job.status === "running" ? "bg-accent" : "bg-surface-4")} style={{ width: `${job.progress}%` }} />
                        </div>
                        <span className="text-2xs text-text-muted tabular-nums">{job.progress}%</span>
                      </div>
                    )}
                  </div>
                  <StatusBadge status={job.status} />
                  {job.eta && <span className="text-2xs text-text-muted">ETA {job.eta}</span>}
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Network & Connectivity */}
      <Card variant="elevated">
        <CardHeader><CardTitle className="flex items-center gap-2"><Wifi size={14} /> Network & Connectivity</CardTitle></CardHeader>
        <CardBody>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-lg border border-border bg-surface-0 p-3">
              <p className="text-2xs text-text-muted">Network Latency</p>
              <p className="text-lg font-bold text-success">12ms</p>
              <p className="text-2xs text-text-muted flex items-center gap-1 mt-1"><TrendingDown size={10} className="text-success" /> -3ms vs yesterday</p>
            </div>
            <div className="rounded-lg border border-border bg-surface-0 p-3">
              <p className="text-2xs text-text-muted">Packet Loss</p>
              <p className="text-lg font-bold text-success">0.02%</p>
              <p className="text-2xs text-text-muted flex items-center gap-1 mt-1"><TrendingDown size={10} className="text-success" /> -0.01%</p>
            </div>
            <div className="rounded-lg border border-border bg-surface-0 p-3">
              <p className="text-2xs text-text-muted">Bandwidth Usage</p>
              <p className="text-lg font-bold text-warning">78%</p>
              <p className="text-2xs text-text-muted flex items-center gap-1 mt-1"><TrendingUp size={10} className="text-warning" /> +5% vs yesterday</p>
            </div>
            <div className="rounded-lg border border-border bg-surface-0 p-3">
              <p className="text-2xs text-text-muted">Temperature</p>
              <p className="text-lg font-bold text-text-primary">54°C</p>
              <p className="text-2xs text-text-muted flex items-center gap-1 mt-1"><ThermometerSun size={10} className="text-text-muted" /> Normal range</p>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════
   Streams Tab
   ═══════════════════════════════════ */

function StreamsTab() {
  return (
    <Card variant="elevated">
      <CardHeader><CardTitle>RTSP Streams</CardTitle><Badge>{mockStreams.length}</Badge></CardHeader>
      <Table>
        <TableHead>
          <tr><TableTh>Name</TableTh><TableTh>URL</TableTh><TableTh>Status</TableTh><TableTh>Latency</TableTh><TableTh>Bitrate</TableTh><TableTh>Packet Loss</TableTh><TableTh>Resolution</TableTh><TableTh>FPS</TableTh></tr>
        </TableHead>
        <TableBody>
          {mockStreams.map((s) => (
            <TableRow key={s.name}>
              <TableCell><span className="font-medium text-text-primary">{s.name}</span></TableCell>
              <TableCell><span className="font-mono text-2xs text-text-muted">{s.url}</span></TableCell>
              <TableCell>
                <span className={cn("inline-flex items-center gap-1.5 rounded-badge px-2 py-0.5 text-xs font-medium capitalize",
                  s.status === "ok" ? "bg-success-muted text-success" : s.status === "degraded" ? "bg-warning-muted text-warning" : "bg-error-muted text-error"
                )}><span className="h-1.5 w-1.5 rounded-full bg-current" />{s.status}</span>
              </TableCell>
              <TableCell><span className={cn("text-xs font-semibold", s.status === "ok" ? "text-success" : s.status === "degraded" ? "text-warning" : "text-error")}>{s.latency}</span></TableCell>
              <TableCell><span className="text-xs">{s.bitrate}</span></TableCell>
              <TableCell><span className={cn("text-xs font-semibold", parseFloat(s.packetLoss) < 0.1 ? "text-success" : parseFloat(s.packetLoss) < 2 ? "text-warning" : "text-error")}>{s.packetLoss}</span></TableCell>
              <TableCell><span className="text-xs">{s.resolution}</span></TableCell>
              <TableCell><span className={cn("text-xs font-semibold", s.fps > 0 ? "text-text-primary" : "text-error")}>{s.fps}</span></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

/* ═══════════════════════════════════
   Camera Feeds Tab
   ═══════════════════════════════════ */

function CameraFeedsTab() {
  const navigate = useNavigate();
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-2xs text-text-muted">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success" />{mockCameras.filter((c) => c.status === "live").length} Live</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-error" />{mockCameras.filter((c) => c.status === "offline").length} Offline</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {mockCameras.map((cam) => {
          const isLive = cam.status === "live";
          return (
            <Card key={cam.id} variant="interactive" className={cn("group", !isLive && "opacity-60")} onClick={() => navigate(`/client-deployments/live-feed/${cam.id}`)}>
              <CardBody className="space-y-2.5 p-3">
                <div className={cn("flex aspect-video items-center justify-center rounded-lg", isLive ? "bg-surface-3" : "bg-surface-2")}>
                  {isLive ? (
                    <>
                      <Camera size={24} className="text-text-muted/30" />
                      <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-error px-1.5 py-0.5">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                        <span className="text-[9px] font-bold text-white">LIVE</span>
                      </div>
                    </>
                  ) : <CameraOff size={24} className="text-text-muted/30" />}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-text-primary group-hover:text-accent transition-colors">{cam.id}</span>
                  <StatusBadge status={isLive ? "live" : "offline"} />
                </div>
                <div className="flex items-center justify-between text-2xs text-text-muted">
                  <span>{cam.resolution}</span>
                  <span>{cam.fps > 0 ? `${cam.fps} FPS` : "---"}</span>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════
   Main DeviceDetailPage
   ═══════════════════════════════════ */

export default function DeviceDetailPage() {
  const { deviceId } = useParams<{ deviceId: string }>();
  const navigate = useNavigate();

  const device = useMemo(() => mockDevices.find((d) => d.id === deviceId), [deviceId]);

  if (!device) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Monitor size={48} className="text-text-muted/30" />
        <p className="mt-4 text-lg font-semibold text-text-primary">Device Not Found</p>
        <Button variant="secondary" className="mt-6" onClick={() => navigate("/devices/overview")}><ArrowLeft size={14} /> Back to Devices</Button>
      </div>
    );
  }

  const mockIp = `10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  const mockUptime = `${Math.floor(Math.random() * 30) + 1}d ${Math.floor(Math.random() * 24)}h`;

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate("/devices/overview")}><ArrowLeft size={14} /> Back to Devices</Button>

      {/* Header */}
      <Card variant="elevated">
        <CardBody>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-accent-muted"><Monitor size={24} className="text-accent" /></div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-3">
                  <h1 className="text-xl font-bold text-text-primary">{device.serial}</h1>
                  <StatusBadge status={device.status} />
                </div>
                <div className="flex items-center gap-1.5 text-sm text-text-secondary">
                  <span className="font-medium">{device.clientName}</span>
                  <ChevronRight size={12} className="text-text-muted" />
                  <span>{device.branchName}</span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs text-text-muted">
                  <span className="flex items-center gap-1"><MapPin size={11} />{device.location}</span>
                  <span>{device.os}</span>
                  <span className="font-mono">{mockIp}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-6">
              <div className="text-right">
                <p className="text-2xs font-medium text-text-muted">Heartbeat</p>
                <p className="text-sm font-semibold text-text-primary">{relativeTime(device.lastHeartbeat)}</p>
              </div>
              <div className="text-right">
                <p className="text-2xs font-medium text-text-muted">Uptime</p>
                <p className="text-sm font-semibold text-text-primary">{mockUptime}</p>
              </div>
              <div className="text-right">
                <p className="text-2xs font-medium text-text-muted">Cameras</p>
                <p className="text-sm font-semibold text-text-primary">{device.cameraCount}</p>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Quick health strip */}
      <div className="flex items-center gap-6 rounded-card border border-border bg-surface-1 px-5 py-3">
        <div className="flex items-center gap-2">
          <Cpu size={14} className="text-text-muted" />
          <span className="text-xs text-text-muted">CPU</span>
          <span className={cn("text-xs font-bold", device.cpu < 60 ? "text-success" : device.cpu < 80 ? "text-warning" : "text-error")}>{device.cpu}%</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2">
          <MemoryStick size={14} className="text-text-muted" />
          <span className="text-xs text-text-muted">RAM</span>
          <span className={cn("text-xs font-bold", device.ram < 60 ? "text-success" : device.ram < 80 ? "text-warning" : "text-error")}>{device.ram}%</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2">
          <Gpu size={14} className="text-text-muted" />
          <span className="text-xs text-text-muted">GPU</span>
          <span className={cn("text-xs font-bold", device.gpu < 60 ? "text-success" : device.gpu < 80 ? "text-warning" : "text-error")}>{device.gpu}%</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2">
          <HardDrive size={14} className="text-text-muted" />
          <span className="text-xs text-text-muted">Disk</span>
          <span className={cn("text-xs font-bold", device.disk < 60 ? "text-success" : device.disk < 80 ? "text-warning" : "text-error")}>{device.disk}%</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2">
          <ThermometerSun size={14} className="text-text-muted" />
          <span className="text-xs text-text-muted">Temp</span>
          <span className="text-xs font-bold text-text-primary">54°C</span>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          <ShieldCheck size={14} className="text-success" />
          <span className="text-xs font-semibold text-success">{slaMock.uptime}% uptime</span>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        items={[
          { label: "Edge Device", icon: <Cpu size={14} />, content: <EdgeDeviceTab device={device} /> },
          { label: "Operations", icon: <Activity size={14} />, content: <OpsMetricsTab device={device} /> },
          { label: "Streams", icon: <Video size={14} />, content: <StreamsTab /> },
          { label: "Camera Feeds", icon: <Camera size={14} />, content: <CameraFeedsTab /> },
        ]}
      />
    </div>
  );
}
