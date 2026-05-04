import { useState, useMemo, useEffect, useRef } from "react";
import {
  Play,
  Zap,
  AlertTriangle,
  Timer,
  Cpu,
  MemoryStick,
  Activity,
  Server,
  CheckCircle2,
  XCircle,
  BarChart3,
  Settings,
  Gauge,
  Radio,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  PageHeader,
  MetricCard,
  SimpleLineChart,
  SimpleBarChart,
  Tabs,
  Select,
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  Badge,
  Button,
  Progress,
} from "@vision/ui";
import { cn } from "@/lib/cn";

/* ═══════════════════════════════════
   Mock real-time data generators
   ═══════════════════════════════════ */

function generateTimeSeriesPoint(i: number) {
  return {
    time: `${i}s`,
    throughput: Math.round(120 + Math.sin(i * 0.4) * 25 + Math.random() * 10),
    latency: Math.round(18 + Math.cos(i * 0.3) * 6 + Math.random() * 3),
    gpu: Math.round(45 + Math.sin(i * 0.2) * 20 + Math.random() * 10),
    memory: Math.round(62 + Math.sin(i * 0.15) * 8 + Math.random() * 5),
  };
}

const initialData = Array.from({ length: 30 }, (_, i) => generateTimeSeriesPoint(i));

/* Per-model stats */
const activeModels = [
  { id: "m1", name: "YOLOv8m-PPE", version: "v2.4", status: "healthy" as const, fps: 28, latency: 18, gpu: 34, instances: 12, detections: 4520, errors: 2 },
  { id: "m2", name: "RetinaFace-HD", version: "v1.8", status: "healthy" as const, fps: 42, latency: 12, gpu: 22, instances: 8, detections: 8910, errors: 0 },
  { id: "m3", name: "PlateReader-OCR", version: "v3.1", status: "degraded" as const, fps: 15, latency: 45, gpu: 18, instances: 4, detections: 1230, errors: 14 },
  { id: "m4", name: "FireSmoke-v2", version: "v2.0", status: "healthy" as const, fps: 35, latency: 11, gpu: 12, instances: 6, detections: 87, errors: 0 },
  { id: "m5", name: "CrowdDensity", version: "v1.2", status: "error" as const, fps: 0, latency: 0, gpu: 0, instances: 3, detections: 0, errors: 48 },
];

/* Recent inference events */
const recentEvents = [
  { time: "3s ago", model: "YOLOv8m-PPE", type: "detection", result: "5 persons, 2 no_hard_hat", confidence: 0.92, status: "success" as const },
  { time: "5s ago", model: "RetinaFace-HD", type: "detection", result: "3 faces detected", confidence: 0.96, status: "success" as const },
  { time: "8s ago", model: "PlateReader-OCR", type: "detection+OCR", result: "KA-01-AB-1234", confidence: 0.88, status: "success" as const },
  { time: "12s ago", model: "CrowdDensity", type: "regression", result: "Error: model load failed", confidence: 0, status: "error" as const },
  { time: "15s ago", model: "FireSmoke-v2", type: "detection", result: "No fire/smoke detected", confidence: 0.12, status: "success" as const },
  { time: "18s ago", model: "YOLOv8m-PPE", type: "detection", result: "8 persons, 1 missing_vest", confidence: 0.89, status: "success" as const },
  { time: "22s ago", model: "PlateReader-OCR", type: "detection+OCR", result: "Timeout: stream buffer full", confidence: 0, status: "error" as const },
  { time: "25s ago", model: "RetinaFace-HD", type: "detection", result: "1 face → matched: Employee #4012", confidence: 0.97, status: "success" as const },
  { time: "30s ago", model: "YOLOv8m-PPE", type: "detection", result: "3 persons, all compliant", confidence: 0.94, status: "success" as const },
  { time: "35s ago", model: "FireSmoke-v2", type: "detection", result: "Smoke plume detected (low conf)", confidence: 0.31, status: "success" as const },
];

/* Queue status */
const queueStats = { pending: 12, processing: 4, completed: 14520, failed: 62, avgWait: 0.8 };

/* ═══════════════════════════════════
   Config options
   ═══════════════════════════════════ */

const confidenceOptions = [
  { value: "0.3", label: "0.30 (Low)" }, { value: "0.5", label: "0.50 (Medium)" },
  { value: "0.7", label: "0.70 (High)" }, { value: "0.85", label: "0.85 (Very High)" }, { value: "0.95", label: "0.95 (Strict)" },
];

const samplingOptions = [
  { value: "1", label: "Every frame (1:1)" }, { value: "2", label: "Every 2nd frame" },
  { value: "5", label: "Every 5th frame" }, { value: "10", label: "Every 10th frame" },
];

const batchOptions = [
  { value: "1", label: "Batch 1 (real-time)" }, { value: "4", label: "Batch 4" },
  { value: "8", label: "Batch 8" }, { value: "16", label: "Batch 16 (throughput)" },
];

const precisionOptions = [
  { value: "fp32", label: "FP32 (Full precision)" }, { value: "fp16", label: "FP16 (Half precision)" },
  { value: "int8", label: "INT8 (Quantized)" },
];

/* ═══════════════════════════════════
   Main Inference Page
   ═══════════════════════════════════ */

export function InferencePage() {
  const [confidence, setConfidence] = useState("0.7");
  const [sampling, setSampling] = useState("2");
  const [batchSize, setBatchSize] = useState("1");
  const [precision, setPrecision] = useState("fp16");
  const [timeData, setTimeData] = useState(initialData);
  const counterRef = useRef(30);

  // Simulate live data
  useEffect(() => {
    const interval = setInterval(() => {
      counterRef.current += 1;
      setTimeData((prev) => [...prev.slice(-29), generateTimeSeriesPoint(counterRef.current)]);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const modelGpuData = activeModels.filter((m) => m.gpu > 0).map((m) => ({ name: m.name.split("-")[0], gpu: m.gpu }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inference Engine"
        description="Real-time ML inference monitoring, model status, and pipeline configuration"
        icon={<div className="flex h-10 w-10 items-center justify-center rounded-lg bg-stage-inference/20"><Zap size={20} className="text-stage-inference" /></div>}
      />

      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <MetricCard label="Throughput" value="132 fps" change={4.1} icon={Activity} iconColor="var(--color-success)" />
        <MetricCard label="Avg Latency" value="18.4ms" change={-6.2} icon={Timer} />
        <MetricCard label="Active Models" value={activeModels.filter((m) => m.status === "healthy").length} icon={Server} iconColor="var(--color-accent)" />
        <MetricCard label="GPU Utilization" value="86%" change={2.3} icon={Cpu} iconColor="var(--color-warning)" />
        <MetricCard label="Error Rate" value="0.4%" change={-12.5} icon={AlertTriangle} iconColor="var(--color-error)" />
      </div>

      <Tabs items={[
        {
          label: "Live Dashboard",
          icon: <Activity size={13} />,
          content: (
            <div className="space-y-6">
              {/* Charts row */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card>
                  <CardHeader><CardTitle>Throughput & Latency</CardTitle></CardHeader>
                  <CardBody>
                    <SimpleLineChart data={timeData} xKey="time" lines={[{ key: "throughput", label: "Throughput (fps)" }, { key: "latency", label: "Latency (ms)" }]} height={240} />
                  </CardBody>
                </Card>
                <Card>
                  <CardHeader><CardTitle>GPU & Memory Usage</CardTitle></CardHeader>
                  <CardBody>
                    <SimpleLineChart data={timeData} xKey="time" lines={[{ key: "gpu", label: "GPU %" }, { key: "memory", label: "Memory %" }]} height={240} />
                  </CardBody>
                </Card>
              </div>

              {/* GPU per model */}
              <Card>
                <CardHeader><CardTitle>GPU Usage by Model</CardTitle></CardHeader>
                <CardBody>
                  <SimpleBarChart data={modelGpuData} xKey="name" bars={[{ key: "gpu", label: "GPU %" }]} height={200} />
                </CardBody>
              </Card>

              {/* Queue status */}
              <Card>
                <CardHeader><CardTitle>Inference Queue</CardTitle></CardHeader>
                <CardBody>
                  <div className="grid grid-cols-5 gap-4 text-center">
                    <div><p className="text-xl font-bold text-warning tabular-nums">{queueStats.pending}</p><p className="text-2xs text-text-muted">Pending</p></div>
                    <div><p className="text-xl font-bold text-accent tabular-nums">{queueStats.processing}</p><p className="text-2xs text-text-muted">Processing</p></div>
                    <div><p className="text-xl font-bold text-success tabular-nums">{queueStats.completed.toLocaleString()}</p><p className="text-2xs text-text-muted">Completed</p></div>
                    <div><p className="text-xl font-bold text-error tabular-nums">{queueStats.failed}</p><p className="text-2xs text-text-muted">Failed</p></div>
                    <div><p className="text-xl font-bold text-text-primary tabular-nums">{queueStats.avgWait}s</p><p className="text-2xs text-text-muted">Avg Wait</p></div>
                  </div>
                </CardBody>
              </Card>
            </div>
          ),
        },
        {
          label: "Active Models",
          icon: <Server size={13} />,
          content: (
            <div className="space-y-3">
              {activeModels.map((m) => (
                <Card key={m.id} variant="elevated">
                  <CardBody className="p-4">
                    <div className="flex items-center gap-4">
                      <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", m.status === "healthy" ? "bg-success/15" : m.status === "degraded" ? "bg-warning/15" : "bg-error/15")}>
                        <Server size={18} className={m.status === "healthy" ? "text-success" : m.status === "degraded" ? "text-warning" : "text-error"} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-text-primary">{m.name}</p>
                          <Badge size="sm">{m.version}</Badge>
                          <Badge size="sm" color={m.status === "healthy" ? "success" : m.status === "degraded" ? "warning" : "error"}>{m.status}</Badge>
                        </div>
                        <p className="text-2xs text-text-muted mt-0.5">{m.instances} instances running</p>
                      </div>
                      <div className="grid grid-cols-5 gap-6 text-center">
                        <div>
                          <p className={cn("text-sm font-bold tabular-nums", m.fps > 20 ? "text-success" : m.fps > 0 ? "text-warning" : "text-error")}>{m.fps}</p>
                          <p className="text-2xs text-text-muted">FPS</p>
                        </div>
                        <div>
                          <p className={cn("text-sm font-bold tabular-nums", m.latency < 20 ? "text-success" : m.latency < 40 ? "text-warning" : "text-error")}>{m.latency}ms</p>
                          <p className="text-2xs text-text-muted">Latency</p>
                        </div>
                        <div>
                          <p className="text-sm font-bold tabular-nums text-text-primary">{m.gpu}%</p>
                          <p className="text-2xs text-text-muted">GPU</p>
                        </div>
                        <div>
                          <p className="text-sm font-bold tabular-nums text-text-primary">{m.detections.toLocaleString()}</p>
                          <p className="text-2xs text-text-muted">Detections</p>
                        </div>
                        <div>
                          <p className={cn("text-sm font-bold tabular-nums", m.errors === 0 ? "text-success" : "text-error")}>{m.errors}</p>
                          <p className="text-2xs text-text-muted">Errors</p>
                        </div>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          ),
        },
        {
          label: "Event Log",
          icon: <Radio size={13} />,
          content: (
            <Card variant="elevated">
              <CardHeader><CardTitle>Recent Inference Events</CardTitle><Badge>{recentEvents.length}</Badge></CardHeader>
              <CardBody className="p-0">
                <div className="divide-y divide-border">
                  {recentEvents.map((ev, i) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-2.5">
                      {ev.status === "success" ? <CheckCircle2 size={14} className="text-success shrink-0" /> : <XCircle size={14} className="text-error shrink-0" />}
                      <Badge variant="accent" size="sm">{ev.model}</Badge>
                      <span className="text-xs text-text-secondary flex-1">{ev.result}</span>
                      {ev.confidence > 0 && <span className="text-2xs text-text-muted tabular-nums">{(ev.confidence * 100).toFixed(0)}%</span>}
                      <span className="text-2xs text-text-muted">{ev.time}</span>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          ),
        },
        {
          label: "Configuration",
          icon: <Settings size={13} />,
          content: (
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader><CardTitle>Detection Settings</CardTitle></CardHeader>
                <CardBody className="space-y-4">
                  <div>
                    <p className="mb-2 text-xs font-medium text-text-secondary">Confidence Threshold</p>
                    <Select value={confidence} onChange={setConfidence} options={confidenceOptions} />
                    <p className="mt-1.5 text-2xs text-text-muted">Detections below {confidence} will be discarded</p>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-medium text-text-secondary">Frame Sampling</p>
                    <Select value={sampling} onChange={setSampling} options={samplingOptions} />
                  </div>
                </CardBody>
              </Card>
              <Card>
                <CardHeader><CardTitle>Performance Settings</CardTitle></CardHeader>
                <CardBody className="space-y-4">
                  <div>
                    <p className="mb-2 text-xs font-medium text-text-secondary">Batch Size</p>
                    <Select value={batchSize} onChange={setBatchSize} options={batchOptions} />
                    <p className="mt-1.5 text-2xs text-text-muted">Higher batch = more throughput, higher latency</p>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-medium text-text-secondary">Precision Mode</p>
                    <Select value={precision} onChange={setPrecision} options={precisionOptions} />
                    <p className="mt-1.5 text-2xs text-text-muted">FP16 recommended for production — 2x faster, minimal accuracy loss</p>
                  </div>
                </CardBody>
              </Card>
            </div>
          ),
        },
      ]} />
    </div>
  );
}
