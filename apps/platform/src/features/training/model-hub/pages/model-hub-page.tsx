import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Layers,
  Brain,
  Activity,
  Rocket,
  Server,
  SlidersHorizontal,
  TrendingUp,
  Target,
  Crosshair,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowUpCircle,
  Eye,
  AlertCircle,
  Pause,
  Square,
  BarChart3,
  Database,
  GitBranch,
  Shield,
  FlaskConical,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { PageHeader } from "@vision/ui";
import { MetricCard } from "@vision/ui";
import { InfoCard } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Button } from "@vision/ui";
import { Progress } from "@vision/ui";
import { Tabs } from "@vision/ui";
import { SimpleLineChart, SimpleBarChart } from "@vision/ui";
import {
  Table,
  TableHead,
  TableTh,
  TableBody,
  TableRow,
  TableCell,
} from "@vision/ui";

/* ── Data types ── */

interface Version {
  version: string;
  status: "deployed" | "approved" | "evaluated" | "trained" | "draft" | "archived";
  mAP: number;
  trainingRun: string;
  dataset: string;
  promotedBy: string | null;
  promotedAt: string | null;
  epochs: string;
  duration: string;
}

interface TrainingRun {
  id: string;
  version: string;
  dataset: string;
  epoch: number;
  totalEpochs: number;
  loss: number;
  accuracy: number;
  lr: number;
  gpu: string;
  status: "running" | "completed" | "failed" | "cancelled";
  startedAt: string;
  duration: string;
}

interface Experiment {
  id: string;
  name: string;
  lr: number;
  bestLoss: number;
  bestAccuracy: number;
  status: "running" | "completed" | "failed";
  duration: string;
  createdAt: string;
}

interface ClassMetric {
  cls: string;
  precision: number;
  recall: number;
  f1: number;
  support: number;
}

interface ModelData {
  id: string;
  name: string;
  description: string;
  baseArchitecture: string;
  category: string;
  classes: string[];
  inputType: string;
  backbone: string;
  size: string;
  latency: string;
  totalDeployments: number;
  versions: Version[];
  runs: TrainingRun[];
  experiments: Experiment[];
  classMetrics: ClassMetric[];
  deployments: { site: string; version: string; status: "online" | "offline"; cameras: number; since: string }[];
  datasets: { name: string; version: string; samples: number; usedInRuns: string[] }[];
  performanceTrend: { version: string; mAP: number }[];
}

/* ── Mock data per model ── */

const modelDataMap: Record<string, ModelData> = {
  "ppe-detection": {
    id: "ppe-detection",
    name: "PPE Compliance Detection",
    description: "Detects hardhat, safety vest, gloves, boots, goggles. Multi-person real-time compliance scoring across construction, manufacturing, and industrial environments.",
    baseArchitecture: "YOLOv8-Small",
    category: "Safety & Compliance",
    classes: ["hardhat", "no-hardhat", "vest", "no-vest", "gloves", "goggles", "boots"],
    inputType: "Image + Video",
    backbone: "YOLOv8-s (CSPDarknet)",
    size: "28 MB",
    latency: "4ms",
    totalDeployments: 2156,
    versions: [
      { version: "v2.5", status: "trained", mAP: 91.2, trainingRun: "run-0041", dataset: "ppe-construction-v6.2", promotedBy: null, promotedAt: null, epochs: "34/80", duration: "2h 14m (running)" },
      { version: "v2.4", status: "deployed", mAP: 93.8, trainingRun: "run-0040", dataset: "ppe-construction-v6.1", promotedBy: "Sarah Chen", promotedAt: "Apr 1, 14:22", epochs: "80/80", duration: "4h 12m" },
      { version: "v2.3", status: "archived", mAP: 92.9, trainingRun: "run-0036", dataset: "ppe-construction-v5.9", promotedBy: "Sarah Chen", promotedAt: "Mar 22, 09:15", epochs: "80/80", duration: "4h 08m" },
      { version: "v2.2", status: "archived", mAP: 92.4, trainingRun: "run-0033", dataset: "ppe-construction-v5.8", promotedBy: "James Wu", promotedAt: "Mar 14, 16:41", epochs: "80/80", duration: "4h 10m" },
    ],
    runs: [
      { id: "run-0041", version: "v2.5", dataset: "ppe-construction-v6.2", epoch: 34, totalEpochs: 80, loss: 0.0423, accuracy: 0.912, lr: 0.00025, gpu: "A100-40GB #2", status: "running", startedAt: "Apr 3, 06:14", duration: "2h 14m" },
      { id: "run-0040", version: "v2.4", dataset: "ppe-construction-v6.1", epoch: 80, totalEpochs: 80, loss: 0.0312, accuracy: 0.938, lr: 0.0005, gpu: "A100-40GB #1", status: "completed", startedAt: "Apr 2, 14:14", duration: "4h 12m" },
      { id: "run-0038", version: "v2.4-attempt", dataset: "ppe-construction-v6.0", epoch: 23, totalEpochs: 80, loss: 0.2145, accuracy: 0.672, lr: 0.005, gpu: "A100-40GB #3", status: "failed", startedAt: "Apr 1, 09:02", duration: "1h 05m" },
      { id: "run-0036", version: "v2.3", dataset: "ppe-construction-v5.9", epoch: 80, totalEpochs: 80, loss: 0.0398, accuracy: 0.929, lr: 0.001, gpu: "A100-40GB #2", status: "completed", startedAt: "Mar 21, 10:00", duration: "4h 08m" },
      { id: "run-0033", version: "v2.2", dataset: "ppe-construction-v5.8", epoch: 80, totalEpochs: 80, loss: 0.0415, accuracy: 0.924, lr: 0.001, gpu: "A100-40GB #1", status: "completed", startedAt: "Mar 13, 08:30", duration: "4h 10m" },
    ],
    experiments: [
      { id: "exp-001", name: "happy_blackbird_1970", lr: 0.001, bestLoss: 0.0423, bestAccuracy: 0.938, status: "running", duration: "2h 14m", createdAt: "Apr 3" },
      { id: "exp-002", name: "dizzy_ocelot_9667", lr: 0.0005, bestLoss: 0.0312, bestAccuracy: 0.942, status: "completed", duration: "4h 12m", createdAt: "Apr 2" },
      { id: "exp-003", name: "spatial_work_4296", lr: 0.005, bestLoss: 0.2145, bestAccuracy: 0.672, status: "failed", duration: "1h 05m", createdAt: "Apr 1" },
      { id: "exp-006", name: "productive_stadium_408", lr: 0.001, bestLoss: 0.0398, bestAccuracy: 0.929, status: "completed", duration: "4h 08m", createdAt: "Mar 31" },
    ],
    classMetrics: [
      { cls: "Hardhat", precision: 0.943, recall: 0.921, f1: 0.932, support: 4210 },
      { cls: "No Hardhat", precision: 0.918, recall: 0.895, f1: 0.906, support: 1890 },
      { cls: "Safety Vest", precision: 0.931, recall: 0.908, f1: 0.919, support: 3890 },
      { cls: "No Vest", precision: 0.897, recall: 0.872, f1: 0.884, support: 1560 },
      { cls: "Person", precision: 0.961, recall: 0.954, f1: 0.957, support: 8420 },
      { cls: "Gloves", precision: 0.887, recall: 0.845, f1: 0.866, support: 2100 },
      { cls: "Goggles", precision: 0.871, recall: 0.823, f1: 0.846, support: 1340 },
    ],
    deployments: [
      { site: "Mumbai Construction HQ", version: "v2.4", status: "online", cameras: 24, since: "Apr 1" },
      { site: "Delhi Metro Phase 4", version: "v2.4", status: "online", cameras: 18, since: "Apr 2" },
      { site: "Pune Manufacturing", version: "v2.4", status: "online", cameras: 12, since: "Mar 28" },
      { site: "Nagpur Construction", version: "v2.3", status: "offline", cameras: 8, since: "Mar 15" },
    ],
    datasets: [
      { name: "ppe-construction", version: "v6.2", samples: 24850, usedInRuns: ["run-0041"] },
      { name: "ppe-construction", version: "v6.1", samples: 22100, usedInRuns: ["run-0040"] },
      { name: "ppe-construction", version: "v6.0", samples: 21200, usedInRuns: ["run-0038"] },
      { name: "ppe-construction", version: "v5.9", samples: 19800, usedInRuns: ["run-0036"] },
    ],
    performanceTrend: [
      { version: "v2.2", mAP: 92.4 },
      { version: "v2.3", mAP: 92.9 },
      { version: "v2.4", mAP: 93.8 },
      { version: "v2.5*", mAP: 91.2 },
    ],
  },

  "fire-smoke": {
    id: "fire-smoke",
    name: "Fire & Smoke Detection",
    description: "Early detection of fire and smoke from visual feeds. Optimized for indoor and outdoor environments with low false-positive rate.",
    baseArchitecture: "EfficientDet-D2",
    category: "Safety & Compliance",
    classes: ["fire", "smoke", "spark"],
    inputType: "Video",
    backbone: "EfficientDet-D2 (EfficientNet-B2)",
    size: "32 MB",
    latency: "6ms",
    totalDeployments: 1890,
    versions: [
      { version: "v1.2", status: "evaluated", mAP: 78.4, trainingRun: "run-0042", dataset: "fire-smoke-v4.1", promotedBy: null, promotedAt: null, epochs: "12/50", duration: "0h 48m (running)" },
      { version: "v1.1", status: "approved", mAP: 92.1, trainingRun: "run-0039", dataset: "fire-smoke-v3.8", promotedBy: "Maria Lopez", promotedAt: "Apr 2, 11:08", epochs: "50/50", duration: "2h 47m" },
    ],
    runs: [
      { id: "run-0042", version: "v1.2", dataset: "fire-smoke-v4.1", epoch: 12, totalEpochs: 50, loss: 0.1187, accuracy: 0.784, lr: 0.001, gpu: "A100-40GB #1", status: "running", startedAt: "Apr 3, 08:31", duration: "0h 48m" },
      { id: "run-0039", version: "v1.1", dataset: "fire-smoke-v3.8", epoch: 50, totalEpochs: 50, loss: 0.0456, accuracy: 0.921, lr: 0.001, gpu: "A100-40GB #2", status: "completed", startedAt: "Apr 1, 19:27", duration: "2h 47m" },
      { id: "run-0034", version: "v1.0-attempt", dataset: "fire-smoke-v3.7", epoch: 15, totalEpochs: 50, loss: 0.1832, accuracy: 0.714, lr: 0.01, gpu: "A100-40GB #3", status: "cancelled", startedAt: "Mar 29, 16:20", duration: "0h 52m" },
    ],
    experiments: [
      { id: "exp-004", name: "occupational_butter_7080", lr: 0.001, bestLoss: 0.0456, bestAccuracy: 0.921, status: "completed", duration: "2h 47m", createdAt: "Apr 1" },
      { id: "exp-008", name: "awkward_tuna_6446", lr: 0.01, bestLoss: 0.1832, bestAccuracy: 0.714, status: "failed", duration: "0h 52m", createdAt: "Mar 29" },
    ],
    classMetrics: [
      { cls: "Fire", precision: 0.887, recall: 0.812, f1: 0.848, support: 1230 },
      { cls: "Smoke", precision: 0.834, recall: 0.778, f1: 0.805, support: 980 },
      { cls: "Spark", precision: 0.901, recall: 0.867, f1: 0.884, support: 650 },
    ],
    deployments: [
      { site: "Chennai Industrial Park", version: "v1.1", status: "online", cameras: 32, since: "Apr 3" },
      { site: "Hyderabad Warehouse", version: "v1.1", status: "online", cameras: 16, since: "Apr 2" },
    ],
    datasets: [
      { name: "fire-smoke", version: "v4.1", samples: 8420, usedInRuns: ["run-0042"] },
      { name: "fire-smoke", version: "v3.8", samples: 7600, usedInRuns: ["run-0039"] },
    ],
    performanceTrend: [
      { version: "v1.1", mAP: 92.1 },
      { version: "v1.2*", mAP: 78.4 },
    ],
  },

  "vehicle-counting": {
    id: "vehicle-counting",
    name: "Vehicle Counting & Classification",
    description: "Counts and classifies vehicles by type. Supports multi-lane counting with directional tracking and speed estimation.",
    baseArchitecture: "YOLOv8-Small + ByteTrack",
    category: "Traffic & Vehicles",
    classes: ["car", "truck", "bus", "motorcycle", "bicycle", "van"],
    inputType: "Video",
    backbone: "YOLOv8-s + ByteTrack",
    size: "35 MB",
    latency: "5ms",
    totalDeployments: 967,
    versions: [
      { version: "v3.0", status: "deployed", mAP: 95.1, trainingRun: "run-0035", dataset: "vehicle-count-v2.1", promotedBy: "James Wu", promotedAt: "Mar 28, 08:30", epochs: "60/60", duration: "3h 55m" },
    ],
    runs: [
      { id: "run-0035", version: "v3.0", dataset: "vehicle-count-v2.1", epoch: 60, totalEpochs: 60, loss: 0.0287, accuracy: 0.951, lr: 0.001, gpu: "A100-40GB #1", status: "completed", startedAt: "Mar 27, 14:35", duration: "3h 55m" },
    ],
    experiments: [
      { id: "exp-007", name: "architectural_pergola_4445", lr: 0.001, bestLoss: 0.0287, bestAccuracy: 0.951, status: "completed", duration: "3h 55m", createdAt: "Mar 30" },
    ],
    classMetrics: [
      { cls: "Car", precision: 0.967, recall: 0.958, f1: 0.962, support: 12400 },
      { cls: "Truck", precision: 0.943, recall: 0.921, f1: 0.932, support: 3200 },
      { cls: "Bus", precision: 0.951, recall: 0.934, f1: 0.942, support: 1800 },
      { cls: "Motorcycle", precision: 0.928, recall: 0.912, f1: 0.920, support: 2400 },
      { cls: "Bicycle", precision: 0.912, recall: 0.889, f1: 0.900, support: 1100 },
      { cls: "Van", precision: 0.938, recall: 0.917, f1: 0.927, support: 2800 },
    ],
    deployments: [
      { site: "Bangalore Ring Road", version: "v3.0", status: "online", cameras: 48, since: "Mar 29" },
      { site: "Mumbai Western Express", version: "v3.0", status: "online", cameras: 36, since: "Mar 30" },
      { site: "Delhi NH-8 Corridor", version: "v3.0", status: "online", cameras: 24, since: "Apr 1" },
    ],
    datasets: [
      { name: "vehicle-count", version: "v2.1", samples: 18500, usedInRuns: ["run-0035"] },
    ],
    performanceTrend: [
      { version: "v3.0", mAP: 95.1 },
    ],
  },

  "defect-surface": {
    id: "defect-surface",
    name: "Surface Defect Detection",
    description: "Detects cracks, corrosion, scratches, dents on surfaces. Works on metal, concrete, and composite materials for quality inspection.",
    baseArchitecture: "ResNet-50 + FPN",
    category: "Quality Inspection",
    classes: ["crack", "corrosion", "scratch", "dent", "delamination"],
    inputType: "Image",
    backbone: "ResNet-50 + FPN",
    size: "98 MB",
    latency: "8ms",
    totalDeployments: 534,
    versions: [
      { version: "v1.0", status: "draft", mAP: 90.7, trainingRun: "run-0043", dataset: "surface-defect-v2.0", promotedBy: null, promotedAt: null, epochs: "3/40", duration: "0h 22m (running)" },
    ],
    runs: [
      { id: "run-0043", version: "v1.0", dataset: "surface-defect-v2.0", epoch: 3, totalEpochs: 40, loss: 0.3912, accuracy: 0.543, lr: 0.005, gpu: "A100-40GB #3", status: "running", startedAt: "Apr 3, 11:02", duration: "0h 22m" },
      { id: "run-0037", version: "v1.0-prev", dataset: "surface-defect-v1.5", epoch: 40, totalEpochs: 40, loss: 0.0523, accuracy: 0.907, lr: 0.001, gpu: "A100-40GB #2", status: "completed", startedAt: "Mar 29, 12:10", duration: "3h 31m" },
    ],
    experiments: [
      { id: "exp-005", name: "magnetic_lynx_6843", lr: 0.001, bestLoss: 0.0523, bestAccuracy: 0.907, status: "completed", duration: "3h 31m", createdAt: "Apr 1" },
    ],
    classMetrics: [
      { cls: "Crack", precision: 0.912, recall: 0.891, f1: 0.901, support: 3200 },
      { cls: "Corrosion", precision: 0.823, recall: 0.791, f1: 0.807, support: 1540 },
      { cls: "Scratch", precision: 0.891, recall: 0.867, f1: 0.879, support: 2400 },
      { cls: "Dent", precision: 0.878, recall: 0.845, f1: 0.861, support: 1800 },
      { cls: "Delamination", precision: 0.845, recall: 0.812, f1: 0.828, support: 920 },
    ],
    deployments: [
      { site: "Tata Steel Jamshedpur", version: "v1.0-prev", status: "online", cameras: 8, since: "Mar 30" },
    ],
    datasets: [
      { name: "surface-defect", version: "v2.0", samples: 9800, usedInRuns: ["run-0043"] },
      { name: "surface-defect", version: "v1.5", samples: 7200, usedInRuns: ["run-0037"] },
    ],
    performanceTrend: [
      { version: "v1.0", mAP: 90.7 },
    ],
  },
};

/* ── Helpers ── */

const statusVariant: Record<string, "success" | "warning" | "accent" | "info" | "error" | "default"> = {
  deployed: "success",
  approved: "warning",
  evaluated: "info",
  trained: "accent",
  draft: "default",
  archived: "default",
};

const runStatusVariant: Record<string, "success" | "error" | "warning" | "info" | "default"> = {
  completed: "success",
  failed: "error",
  cancelled: "warning",
  running: "info",
};

const expStatusBadge: Record<string, "success" | "error" | "info"> = {
  completed: "success",
  failed: "error",
  running: "info",
};

function fmtPct(v: number) {
  return (v * 100).toFixed(1) + "%";
}

function metricColor(v: number) {
  if (v >= 0.9) return "text-success";
  if (v >= 0.8) return "text-warning";
  return "text-error";
}

/* ── Component ── */

export function ModelHubPage() {
  const { modelId } = useParams<{ modelId: string }>();
  const navigate = useNavigate();

  const model = modelDataMap[modelId ?? ""];

  if (!model) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-4">
        <p className="text-lg font-semibold text-text-primary">Model not found</p>
        <p className="text-sm text-text-muted">The model "{modelId}" doesn't exist.</p>
        <Button onClick={() => navigate("/training/models")}>Back to My Models</Button>
      </div>
    );
  }

  const bestVersion = model.versions.reduce((best, v) => (v.mAP > best.mAP ? v : best), model.versions[0]);
  const activeRuns = model.runs.filter((r) => r.status === "running");
  const completedRuns = model.runs.filter((r) => r.status === "completed");
  const deployedVersions = model.versions.filter((v) => v.status === "deployed");
  const onlineDeploys = model.deployments.filter((d) => d.status === "online");

  /* ── Overview Tab ── */
  const overviewTab = (
    <div className="grid gap-4 lg:grid-cols-3">
      {/* Model Identity Card */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Brain size={16} className="text-accent" />
            <CardTitle>Model Profile</CardTitle>
          </div>
        </CardHeader>
        <CardBody className="space-y-4">
          <p className="text-sm text-text-secondary leading-relaxed">{model.description}</p>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-input bg-surface-2 px-3 py-2">
              <p className="text-2xs text-text-muted">Architecture</p>
              <p className="text-xs font-semibold text-text-primary">{model.backbone}</p>
            </div>
            <div className="rounded-input bg-surface-2 px-3 py-2">
              <p className="text-2xs text-text-muted">Input</p>
              <p className="text-xs font-semibold text-text-primary">{model.inputType}</p>
            </div>
            <div className="rounded-input bg-surface-2 px-3 py-2">
              <p className="text-2xs text-text-muted">Model Size</p>
              <p className="text-xs font-semibold text-text-primary">{model.size}</p>
            </div>
            <div className="rounded-input bg-surface-2 px-3 py-2">
              <p className="text-2xs text-text-muted">Inference</p>
              <p className="text-xs font-semibold text-text-primary">{model.latency}</p>
            </div>
          </div>

          {/* Classes */}
          <div>
            <p className="mb-1.5 text-2xs font-medium uppercase text-text-muted">Detects ({model.classes.length} classes)</p>
            <div className="flex flex-wrap gap-1.5">
              {model.classes.map((cls) => (
                <Badge key={cls} variant="default" size="sm">{cls}</Badge>
              ))}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Performance Trend */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp size={16} className="text-accent" />
            <CardTitle>mAP Across Versions</CardTitle>
          </div>
        </CardHeader>
        <CardBody>
          {model.performanceTrend.length > 1 ? (
            <SimpleBarChart
              data={model.performanceTrend}
              xKey="version"
              bars={[{ key: "mAP", label: "mAP@0.5" }]}
              height={220}
            />
          ) : (
            <div className="flex h-52 items-center justify-center text-sm text-text-muted">
              Only one version — train more to see trends
            </div>
          )}
        </CardBody>
      </Card>

      {/* Active Training */}
      {activeRuns.length > 0 && (
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Activity size={16} className="text-info" />
              <CardTitle>Active Training</CardTitle>
              <Badge variant="info" size="sm" dot>{activeRuns.length} running</Badge>
            </div>
          </CardHeader>
          <CardBody className="space-y-3">
            {activeRuns.map((run) => (
              <div key={run.id} className="rounded-input border border-border bg-surface-0 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="info" dot>{run.id}</Badge>
                    <span className="text-sm font-semibold text-text-primary">{run.version}</span>
                    <span className="text-xs text-text-muted">on {run.dataset}</span>
                  </div>
                  <span className="text-xs text-text-muted">{run.gpu}</span>
                </div>
                <Progress value={run.epoch} max={run.totalEpochs} size="md" showValue label={`Epoch ${run.epoch}/${run.totalEpochs}`} />
                <div className="mt-2 flex gap-6 text-xs">
                  <span className="text-text-muted">Loss: <span className={cn("font-mono font-semibold", run.loss < 0.05 ? "text-success" : "text-text-primary")}>{run.loss.toFixed(4)}</span></span>
                  <span className="text-text-muted">Acc: <span className="font-mono font-semibold text-text-primary">{(run.accuracy * 100).toFixed(1)}%</span></span>
                  <span className="text-text-muted">LR: <span className="font-mono text-text-secondary">{run.lr}</span></span>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {/* Version Lineage */}
      <Card className={activeRuns.length > 0 ? "" : "lg:col-span-2"}>
        <CardHeader>
          <div className="flex items-center gap-2">
            <GitBranch size={16} className="text-text-muted" />
            <CardTitle>Version Lineage</CardTitle>
          </div>
        </CardHeader>
        <CardBody>
          <div className="space-y-0">
            <div className="mb-2 flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-text-primary">{model.baseArchitecture}</span>
              <Badge variant="default" size="sm">base</Badge>
            </div>
            <div className="ml-3 border-l-2 border-border pl-4">
              {model.versions.map((v, idx) => (
                <div key={v.version} className="relative flex items-center gap-3 py-1.5">
                  <span className="absolute -left-[1.125rem] top-1/2 h-px w-3 bg-border" />
                  {idx === model.versions.length - 1 && (
                    <span className="absolute -left-[1.125rem] top-1/2 bottom-0 w-0.5 bg-surface-1" />
                  )}
                  <span className="font-mono text-sm font-medium text-text-secondary">{v.version}</span>
                  <Badge variant={statusVariant[v.status]} size="sm" dot>{v.status}</Badge>
                  <span className="font-mono text-2xs text-text-muted">{v.mAP}% mAP</span>
                </div>
              ))}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Quick Datasets */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Database size={16} className="text-text-muted" />
            <CardTitle>Datasets Used</CardTitle>
          </div>
        </CardHeader>
        <CardBody className="space-y-2">
          {model.datasets.map((ds) => (
            <div key={ds.version} className="flex items-center justify-between rounded-input bg-surface-0 p-2.5">
              <div>
                <p className="text-xs font-semibold text-text-primary">{ds.name}-{ds.version}</p>
                <p className="text-2xs text-text-muted">{ds.samples.toLocaleString()} samples</p>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-2xs text-text-muted">{ds.usedInRuns.length} run{ds.usedInRuns.length !== 1 ? "s" : ""}</span>
              </div>
            </div>
          ))}
        </CardBody>
      </Card>
    </div>
  );

  /* ── Versions Tab ── */
  const versionsTab = (
    <div className="space-y-4">
      <InfoCard variant="info" title="Version Lifecycle" compact>
        Versions follow: <strong>Draft &rarr; Trained &rarr; Evaluated &rarr; Approved &rarr; Deployed &rarr; Archived</strong>. Click Promote to advance a version.
      </InfoCard>
      <div className="rounded-card border border-border bg-surface-1">
        <Table>
          <TableHead>
            <TableTh>Version</TableTh>
            <TableTh>Status</TableTh>
            <TableTh>mAP@0.5</TableTh>
            <TableTh>Training Run</TableTh>
            <TableTh>Dataset</TableTh>
            <TableTh>Epochs</TableTh>
            <TableTh>Duration</TableTh>
            <TableTh>Promoted By</TableTh>
            <TableTh>Actions</TableTh>
          </TableHead>
          <TableBody>
            {model.versions.map((v) => (
              <TableRow key={v.version}>
                <TableCell className="font-mono text-sm font-semibold">{v.version}</TableCell>
                <TableCell><Badge variant={statusVariant[v.status]} dot>{v.status}</Badge></TableCell>
                <TableCell className={cn("font-mono text-xs font-semibold", v.mAP >= 93 ? "text-success" : v.mAP >= 90 ? "text-accent" : "text-warning")}>{v.mAP}%</TableCell>
                <TableCell className="font-mono text-xs text-text-muted">{v.trainingRun}</TableCell>
                <TableCell className="text-xs text-text-muted">{v.dataset}</TableCell>
                <TableCell className="font-mono text-xs">{v.epochs}</TableCell>
                <TableCell className="text-xs text-text-muted">{v.duration}</TableCell>
                <TableCell className="text-xs">{v.promotedBy ?? "-"}</TableCell>
                <TableCell>
                  {v.status === "draft" && <Button size="sm" leftIcon={<ArrowUpCircle size={14} />}>Promote</Button>}
                  {v.status === "trained" && <Button size="sm" variant="secondary" leftIcon={<ArrowUpCircle size={14} />}>Evaluate</Button>}
                  {v.status === "evaluated" && <Button size="sm" leftIcon={<ArrowUpCircle size={14} />}>Approve</Button>}
                  {v.status === "approved" && <Button size="sm" variant="success" leftIcon={<Rocket size={14} />}>Deploy</Button>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );

  /* ── Training Runs Tab ── */
  const trainingTab = (
    <div className="space-y-4">
      {activeRuns.length > 0 && (
        <>
          <h3 className="text-sm font-semibold text-text-primary">Active Runs</h3>
          {activeRuns.map((run) => (
            <div key={run.id} className="rounded-card border border-info/20 bg-info/5 p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge variant="info" dot>{run.id}</Badge>
                  <span className="text-sm font-semibold text-text-primary">{run.version}</span>
                  <span className="text-xs text-text-muted">on {run.dataset}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-text-muted">{run.gpu}</span>
                  <Button variant="ghost" size="sm" leftIcon={<Pause size={14} />}>Pause</Button>
                  <Button variant="danger" size="sm" leftIcon={<Square size={14} />}>Stop</Button>
                </div>
              </div>
              <Progress value={run.epoch} max={run.totalEpochs} size="md" showValue label={`Epoch ${run.epoch}/${run.totalEpochs}`} />
              <div className="mt-2 flex gap-6 text-xs">
                <span className="text-text-muted">Loss: <span className={cn("font-mono font-semibold", run.loss < 0.05 ? "text-success" : "text-text-primary")}>{run.loss.toFixed(4)}</span></span>
                <span className="text-text-muted">Accuracy: <span className="font-mono font-semibold text-text-primary">{(run.accuracy * 100).toFixed(1)}%</span></span>
                <span className="text-text-muted">LR: <span className="font-mono text-text-secondary">{run.lr}</span></span>
                <span className="text-text-muted">Started: {run.startedAt}</span>
              </div>
            </div>
          ))}
        </>
      )}

      <h3 className="text-sm font-semibold text-text-primary">Run History</h3>
      <div className="rounded-card border border-border bg-surface-1">
        <Table>
          <TableHead>
            <TableTh>Run ID</TableTh>
            <TableTh>Version</TableTh>
            <TableTh>Dataset</TableTh>
            <TableTh>Epochs</TableTh>
            <TableTh>Loss</TableTh>
            <TableTh>Accuracy</TableTh>
            <TableTh>GPU</TableTh>
            <TableTh>Duration</TableTh>
            <TableTh>Status</TableTh>
          </TableHead>
          <TableBody>
            {model.runs.map((run) => (
              <TableRow key={run.id}>
                <TableCell className="font-mono text-xs">{run.id}</TableCell>
                <TableCell className="font-medium text-xs">{run.version}</TableCell>
                <TableCell className="text-xs text-text-muted">{run.dataset}</TableCell>
                <TableCell className="font-mono text-xs">{run.epoch}/{run.totalEpochs}</TableCell>
                <TableCell className={cn("font-mono text-xs font-semibold", run.loss < 0.05 ? "text-success" : "text-text-primary")}>{run.loss.toFixed(4)}</TableCell>
                <TableCell className="font-mono text-xs">{(run.accuracy * 100).toFixed(1)}%</TableCell>
                <TableCell className="text-xs text-text-muted">{run.gpu}</TableCell>
                <TableCell className="text-xs text-text-muted">{run.duration}</TableCell>
                <TableCell><Badge variant={runStatusVariant[run.status]} size="sm" dot>{run.status}</Badge></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );

  /* ── Evaluation Tab ── */
  const evaluationTab = (
    <div className="space-y-4">
      <InfoCard variant="insight" title={`Evaluation — ${bestVersion.version} (Best: ${bestVersion.mAP}% mAP)`} compact>
        Showing class-level metrics for the best performing version. Weak classes may benefit from additional training data or augmentation.
      </InfoCard>

      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard label="mAP@0.5" value={`${bestVersion.mAP}%`} icon={Target} iconColor="var(--color-accent)" />
        <MetricCard
          label="Avg Precision"
          value={fmtPct(model.classMetrics.reduce((s, c) => s + c.precision, 0) / model.classMetrics.length)}
          icon={Crosshair}
          iconColor="var(--color-success)"
        />
        <MetricCard
          label="Avg Recall"
          value={fmtPct(model.classMetrics.reduce((s, c) => s + c.recall, 0) / model.classMetrics.length)}
          icon={BarChart3}
          iconColor="var(--color-info)"
        />
        <MetricCard
          label="Avg F1"
          value={fmtPct(model.classMetrics.reduce((s, c) => s + c.f1, 0) / model.classMetrics.length)}
          icon={TrendingUp}
        />
      </div>

      <Card>
        <CardHeader><CardTitle>Per-Class Performance</CardTitle></CardHeader>
        <CardBody className="p-0">
          <Table>
            <TableHead>
              <TableTh>Class</TableTh>
              <TableTh>Precision</TableTh>
              <TableTh>Recall</TableTh>
              <TableTh>F1 Score</TableTh>
              <TableTh>Support</TableTh>
            </TableHead>
            <TableBody>
              {model.classMetrics.map((row) => (
                <TableRow key={row.cls}>
                  <TableCell className="font-medium">{row.cls}</TableCell>
                  <TableCell className={cn("font-mono text-xs", metricColor(row.precision))}>{fmtPct(row.precision)}</TableCell>
                  <TableCell className={cn("font-mono text-xs", metricColor(row.recall))}>{fmtPct(row.recall)}</TableCell>
                  <TableCell className={cn("font-mono text-xs", metricColor(row.f1))}>{fmtPct(row.f1)}</TableCell>
                  <TableCell className="font-mono text-xs text-text-muted">{row.support.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardBody>
      </Card>

      {model.classMetrics.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Class F1 Scores</CardTitle></CardHeader>
          <CardBody>
            <SimpleBarChart
              data={model.classMetrics.map((c) => ({ name: c.cls, f1: +(c.f1 * 100).toFixed(1) }))}
              xKey="name"
              bars={[{ key: "f1", label: "F1 Score (%)" }]}
              height={280}
            />
          </CardBody>
        </Card>
      )}
    </div>
  );

  /* ── Experiments Tab ── */
  const experimentsTab = (
    <div className="space-y-4">
      <InfoCard variant="tip" title="Model Experiments" compact>
        All experiments run for <strong>{model.name}</strong>. Compare hyperparameter choices and their impact on accuracy.
      </InfoCard>
      <div className="rounded-card border border-border bg-surface-1">
        <Table>
          <TableHead>
            <TableTh>Experiment</TableTh>
            <TableTh>Learning Rate</TableTh>
            <TableTh>Best Loss</TableTh>
            <TableTh>Best Accuracy</TableTh>
            <TableTh>Status</TableTh>
            <TableTh>Duration</TableTh>
            <TableTh>Created</TableTh>
          </TableHead>
          <TableBody>
            {model.experiments.map((exp) => (
              <TableRow key={exp.id}>
                <TableCell className="text-sm font-medium">{exp.name}</TableCell>
                <TableCell className="font-mono text-xs">{exp.lr}</TableCell>
                <TableCell className={cn("font-mono text-xs font-semibold", exp.bestLoss < 0.05 ? "text-success" : "text-text-primary")}>{exp.bestLoss.toFixed(4)}</TableCell>
                <TableCell className={cn("font-mono text-xs font-semibold", exp.bestAccuracy > 0.9 ? "text-success" : "text-text-primary")}>{(exp.bestAccuracy * 100).toFixed(1)}%</TableCell>
                <TableCell><Badge variant={expStatusBadge[exp.status]} size="sm" dot>{exp.status}</Badge></TableCell>
                <TableCell className="text-xs text-text-muted">{exp.duration}</TableCell>
                <TableCell className="text-xs text-text-muted">{exp.createdAt}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {model.experiments.filter((e) => e.status !== "failed").length > 1 && (
        <Card>
          <CardHeader><CardTitle>Experiment Accuracy Comparison</CardTitle></CardHeader>
          <CardBody>
            <SimpleBarChart
              data={model.experiments.filter((e) => e.status !== "failed").map((e) => ({
                name: e.name.split("_").slice(0, 2).join("_"),
                accuracy: +(e.bestAccuracy * 100).toFixed(1),
              }))}
              xKey="name"
              bars={[{ key: "accuracy", label: "Best Accuracy (%)" }]}
              height={260}
            />
          </CardBody>
        </Card>
      )}
    </div>
  );

  /* ── Deployments Tab ── */
  const deploymentsTab = (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <MetricCard label="Total Sites" value={model.deployments.length} icon={Server} />
        <MetricCard label="Online" value={onlineDeploys.length} icon={CheckCircle2} iconColor="var(--color-success)" />
        <MetricCard label="Total Cameras" value={model.deployments.reduce((s, d) => s + d.cameras, 0)} icon={Eye} />
      </div>

      <div className="rounded-card border border-border bg-surface-1">
        <Table>
          <TableHead>
            <TableTh>Site</TableTh>
            <TableTh>Version</TableTh>
            <TableTh>Status</TableTh>
            <TableTh>Cameras</TableTh>
            <TableTh>Deployed Since</TableTh>
          </TableHead>
          <TableBody>
            {model.deployments.map((d) => (
              <TableRow key={d.site}>
                <TableCell className="font-medium">{d.site}</TableCell>
                <TableCell className="font-mono text-xs">{d.version}</TableCell>
                <TableCell>
                  <Badge variant={d.status === "online" ? "success" : "error"} size="sm" dot>{d.status}</Badge>
                </TableCell>
                <TableCell className="font-mono text-xs">{d.cameras}</TableCell>
                <TableCell className="text-xs text-text-muted">{d.since}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );

  return (
    <div>
      {/* Back navigation */}
      <button
        onClick={() => navigate("/training/models")}
        className="mb-3 flex cursor-pointer items-center gap-1.5 text-xs font-medium text-text-muted transition-colors hover:text-accent"
      >
        <ArrowLeft size={14} />
        Back to My Models
      </button>

      <PageHeader
        title={model.name}
        description={`${model.baseArchitecture} \u00b7 ${model.versions.length} version${model.versions.length !== 1 ? "s" : ""} \u00b7 ${model.totalDeployments.toLocaleString()} deployments`}
        icon={<Layers size={22} className="text-accent" />}
        actions={
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<SlidersHorizontal size={14} />}
              onClick={() => navigate(`/training/fine-tuning?model=${model.id}`)}
            >
              Fine-tune
            </Button>
            <Button
              size="sm"
              leftIcon={<Rocket size={14} />}
              onClick={() => navigate("/training/deployments")}
            >
              Deploy
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <MetricCard label="Best mAP" value={`${bestVersion.mAP}%`} icon={Target} iconColor="var(--color-accent)" />
        <MetricCard label="Latest Version" value={model.versions[0].version} icon={Layers} />
        <MetricCard label="Active Runs" value={activeRuns.length} icon={Activity} iconColor="var(--color-info)" />
        <MetricCard label="Completed Runs" value={completedRuns.length} icon={CheckCircle2} iconColor="var(--color-success)" />
        <MetricCard label="Deployments" value={model.totalDeployments.toLocaleString()} icon={Rocket} />
      </div>

      <Tabs
        items={[
          { label: "Overview", content: overviewTab },
          { label: `Versions (${model.versions.length})`, content: versionsTab },
          { label: `Training (${model.runs.length})`, content: trainingTab },
          { label: "Evaluation", content: evaluationTab },
          { label: `Experiments (${model.experiments.length})`, content: experimentsTab },
          { label: `Deployments (${model.deployments.length})`, content: deploymentsTab },
        ]}
      />
    </div>
  );
}
