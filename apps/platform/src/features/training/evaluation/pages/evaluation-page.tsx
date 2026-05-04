import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3, Target, Crosshair, Radar, Rocket, Stethoscope,
  FlaskConical, Brain, Building2, TrendingUp, Minus,
  HardHat, Flame, Wrench, Car, ShieldAlert, ChevronDown, ChevronRight,
} from "lucide-react";
import { Button } from "@vision/ui";
import { PageHeader } from "@vision/ui";
import { MetricCard } from "@vision/ui";
import { SimpleLineChart } from "@vision/ui";
import { Tabs } from "@vision/ui";
import { InfoCard } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Progress } from "@vision/ui";
import {
  Table, TableHead, TableTh, TableBody, TableRow, TableCell,
} from "@vision/ui";
import { cn } from "@/lib/cn";
import { mockClients } from "@/data/mock/clients.mock";

/* ─────────────────────────────────────────
   Task / Pipeline taxonomy
───────────────────────────────────────── */
type TaskType = "ppe" | "fire" | "defect" | "vehicle" | "access";

const TASKS: { id: TaskType; label: string; icon: typeof Brain; color: string }[] = [
  { id: "ppe",     label: "PPE Detection",        icon: HardHat,     color: "bg-amber-500/15 text-amber-400" },
  { id: "fire",    label: "Fire & Smoke",          icon: Flame,       color: "bg-red-500/15 text-red-400" },
  { id: "defect",  label: "Surface Defect",        icon: Wrench,      color: "bg-orange-500/15 text-orange-400" },
  { id: "vehicle", label: "Vehicle / Forklift",    icon: Car,         color: "bg-sky-500/15 text-sky-400" },
  { id: "access",  label: "Access Control",        icon: ShieldAlert, color: "bg-violet-500/15 text-violet-400" },
];

/* ─────────────────────────────────────────
   Full model catalog across all pipelines
───────────────────────────────────────── */
interface EvalModel {
  id: string;
  task: TaskType;
  label: string;
  type: "base" | "finetuned";
  backbone: string;
  dataset: string;
  run: string;
  epochs: number;
  mAP: number;
  precision: number;
  recall: number;
  f1: number;
  latency: number;
  params: string;
  clientId?: string;
  clientName?: string;
  parentModelId?: string;
}

const ALL_MODELS: EvalModel[] = [
  /* ── PPE base ── */
  { id: "ppe-base-v2.4",  task: "ppe",     type: "base",      label: "PPE Compliance v2.4",        backbone: "YOLOv8s",  dataset: "ppe-general-v5.0",    run: "run-0040", epochs: 80, mAP: 93.8, precision: 94.3, recall: 92.1, f1: 93.2, latency: 4.2, params: "11.2M" },
  { id: "ppe-base-v2.3",  task: "ppe",     type: "base",      label: "PPE Compliance v2.3",        backbone: "YOLOv8s",  dataset: "ppe-general-v4.2",    run: "run-0036", epochs: 80, mAP: 92.9, precision: 93.1, recall: 91.4, f1: 92.2, latency: 4.2, params: "11.2M" },

  /* ── PPE fine-tuned (per client) ── */
  { id: "ppe-ft-armorbuild-v1",  task: "ppe", type: "finetuned", label: "ArmorBuild PPE v1.0",    backbone: "YOLOv8s", dataset: "ds-armorbuild-v1.2",  run: "run-0044", epochs: 30, mAP: 96.2, precision: 97.1, recall: 95.4, f1: 96.2, latency: 4.4, params: "11.2M", clientId: "client-1", clientName: "ArmorBuild Construction", parentModelId: "ppe-base-v2.4" },
  { id: "ppe-ft-steelforge-v1",  task: "ppe", type: "finetuned", label: "SteelForge PPE v1.0",    backbone: "YOLOv8s", dataset: "ds-steelforge-v2.0",  run: "run-0045", epochs: 30, mAP: 95.8, precision: 96.3, recall: 94.9, f1: 95.6, latency: 4.3, params: "11.2M", clientId: "client-2", clientName: "SteelForge Industries",  parentModelId: "ppe-base-v2.4" },
  { id: "ppe-ft-petroshield-v1", task: "ppe", type: "finetuned", label: "PetroShield PPE v1.5",   backbone: "YOLOv8s", dataset: "ds-petroshield-v1.5", run: "run-0047", epochs: 25, mAP: 95.1, precision: 95.7, recall: 94.2, f1: 94.9, latency: 4.3, params: "11.2M", clientId: "client-3", clientName: "PetroShield Refinery",   parentModelId: "ppe-base-v2.4" },

  /* ── Fire base ── */
  { id: "fire-base-v1.1", task: "fire",    type: "base",      label: "Fire & Smoke v1.1",          backbone: "YOLOv8n",  dataset: "fire-smoke-v4.1",     run: "run-0042", epochs: 50, mAP: 92.1, precision: 91.7, recall: 89.3, f1: 90.5, latency: 6.1, params: "8.1M" },
  { id: "fire-base-v1.0", task: "fire",    type: "base",      label: "Fire & Smoke v1.0",          backbone: "YOLOv8n",  dataset: "fire-smoke-v3.8",     run: "run-0039", epochs: 50, mAP: 90.4, precision: 89.8, recall: 87.6, f1: 88.7, latency: 6.0, params: "8.1M" },

  /* ── Fire fine-tuned ── */
  { id: "fire-ft-steelforge-v1", task: "fire", type: "finetuned", label: "SteelForge Fire Detect v1.0", backbone: "YOLOv8n", dataset: "ds-steelforge-fire-v1.0", run: "run-0048", epochs: 20, mAP: 94.8, precision: 94.2, recall: 93.1, f1: 93.6, latency: 6.2, params: "8.1M", clientId: "client-2", clientName: "SteelForge Industries", parentModelId: "fire-base-v1.1" },

  /* ── Surface Defect base ── */
  { id: "defect-base-v2.0", task: "defect", type: "base",     label: "Surface Defect v2.0",        backbone: "YOLOv8m",  dataset: "surface-defect-v2.0", run: "run-0037", epochs: 60, mAP: 90.7, precision: 90.2, recall: 88.5, f1: 89.3, latency: 8.4, params: "25.6M" },

  /* ── Surface Defect fine-tuned ── */
  { id: "defect-ft-armorbuild-v1", task: "defect", type: "finetuned", label: "ArmorBuild Weld Defect v1.0", backbone: "YOLOv8m", dataset: "ds-armorbuild-weld-v1.0", run: "run-0050", epochs: 25, mAP: 93.4, precision: 93.9, recall: 92.1, f1: 93.0, latency: 8.6, params: "25.6M", clientId: "client-1", clientName: "ArmorBuild Construction", parentModelId: "defect-base-v2.0" },

  /* ── Vehicle / Forklift base ── */
  { id: "vehicle-base-v3.0", task: "vehicle", type: "base",  label: "Vehicle Counter v3.0",        backbone: "YOLOv8n",  dataset: "vehicle-count-v2.1",  run: "run-0035", epochs: 60, mAP: 95.1, precision: 95.3, recall: 93.8, f1: 94.5, latency: 5.3, params: "11.2M" },
  { id: "vehicle-ft-construmax-v1", task: "vehicle", type: "finetuned", label: "ConstruMax Forklift v1.0", backbone: "YOLOv8n", dataset: "ds-construmax-forklift-v1.0", run: "run-0051", epochs: 20, mAP: 97.2, precision: 97.8, recall: 96.4, f1: 97.1, latency: 5.4, params: "11.2M", clientId: "client-4", clientName: "ConstruMax Solutions", parentModelId: "vehicle-base-v3.0" },

  /* ── Access Control base ── */
  { id: "access-base-v1.2", task: "access", type: "base",    label: "Access Control v1.2",         backbone: "RetinaFace", dataset: "access-control-v1.2", run: "run-0033", epochs: 40, mAP: 94.0, precision: 94.8, recall: 92.7, f1: 93.7, latency: 7.1, params: "14.8M" },
];

/* ─────────────────────────────────────────
   Per-class metrics (keyed by model ID)
───────────────────────────────────────── */
const CLASS_METRICS: Record<string, Array<{ cls: string; precision: number; recall: number; f1: number; support: number }>> = {
  "ppe-base-v2.4": [
    { cls: "Hardhat",      precision: 0.943, recall: 0.921, f1: 0.932, support: 4210 },
    { cls: "No Hardhat",   precision: 0.918, recall: 0.895, f1: 0.906, support: 3890 },
    { cls: "Safety Vest",  precision: 0.961, recall: 0.954, f1: 0.957, support: 8420 },
    { cls: "No Vest",      precision: 0.887, recall: 0.812, f1: 0.848, support: 1230 },
    { cls: "Person",       precision: 0.975, recall: 0.968, f1: 0.971, support: 12340 },
    { cls: "Gloves",       precision: 0.823, recall: 0.791, f1: 0.807, support: 1640 },
  ],
  "ppe-ft-armorbuild-v1": [
    { cls: "Blue Hard Hat + Logo", precision: 0.981, recall: 0.974, f1: 0.977, support: 842 },
    { cls: "ArmorBuild Vest",      precision: 0.971, recall: 0.962, f1: 0.966, support: 780 },
    { cls: "No Helmet",            precision: 0.958, recall: 0.943, f1: 0.950, support: 610 },
    { cls: "No Vest",              precision: 0.944, recall: 0.929, f1: 0.936, support: 490 },
  ],
  "fire-base-v1.1": [
    { cls: "Fire",   precision: 0.934, recall: 0.912, f1: 0.923, support: 1240 },
    { cls: "Smoke",  precision: 0.891, recall: 0.867, f1: 0.879, support: 980 },
    { cls: "Normal", precision: 0.948, recall: 0.951, f1: 0.949, support: 6200 },
  ],
  "defect-base-v2.0": [
    { cls: "Crack",       precision: 0.912, recall: 0.894, f1: 0.903, support: 1840 },
    { cls: "Corrosion",   precision: 0.883, recall: 0.861, f1: 0.872, support: 1540 },
    { cls: "Dent",        precision: 0.874, recall: 0.848, f1: 0.861, support: 980 },
    { cls: "Scratch",     precision: 0.908, recall: 0.889, f1: 0.898, support: 1120 },
    { cls: "Weld Defect", precision: 0.896, recall: 0.871, f1: 0.883, support: 760 },
    { cls: "None",        precision: 0.964, recall: 0.971, f1: 0.967, support: 5260 },
  ],
};

/* ─────────────────────────────────────────
   Client performance table — per task
───────────────────────────────────────── */
const CLIENT_PERF: Record<TaskType, Array<{
  clientId: string; client: string; baseMAP: number; ftMAP: number | null; ftModelId: string | null; samples: number;
}>> = {
  ppe: [
    { clientId: "client-1", client: "ArmorBuild Construction", baseMAP: 76.3, ftMAP: 96.2, ftModelId: "ppe-ft-armorbuild-v1",  samples: 842 },
    { clientId: "client-2", client: "SteelForge Industries",   baseMAP: 81.4, ftMAP: 95.8, ftModelId: "ppe-ft-steelforge-v1",  samples: 920 },
    { clientId: "client-3", client: "PetroShield Refinery",    baseMAP: 79.2, ftMAP: 95.1, ftModelId: "ppe-ft-petroshield-v1", samples: 480 },
    { clientId: "client-4", client: "ConstruMax Solutions",    baseMAP: 83.1, ftMAP: null,  ftModelId: null,                   samples: 310 },
    { clientId: "client-5", client: "SafeZone Mining Co.",     baseMAP: 71.8, ftMAP: null,  ftModelId: null,                   samples: 540 },
  ],
  fire: [
    { clientId: "client-2", client: "SteelForge Industries",   baseMAP: 88.4, ftMAP: 94.8, ftModelId: "fire-ft-steelforge-v1", samples: 620 },
    { clientId: "client-3", client: "PetroShield Refinery",    baseMAP: 86.1, ftMAP: null,  ftModelId: null,                   samples: 380 },
    { clientId: "client-5", client: "SafeZone Mining Co.",     baseMAP: 84.9, ftMAP: null,  ftModelId: null,                   samples: 290 },
  ],
  defect: [
    { clientId: "client-1", client: "ArmorBuild Construction", baseMAP: 82.4, ftMAP: 93.4, ftModelId: "defect-ft-armorbuild-v1", samples: 480 },
    { clientId: "client-2", client: "SteelForge Industries",   baseMAP: 85.7, ftMAP: null,  ftModelId: null,                    samples: 310 },
  ],
  vehicle: [
    { clientId: "client-4", client: "ConstruMax Solutions",    baseMAP: 91.8, ftMAP: 97.2, ftModelId: "vehicle-ft-construmax-v1", samples: 740 },
    { clientId: "client-1", client: "ArmorBuild Construction", baseMAP: 89.3, ftMAP: null,  ftModelId: null,                     samples: 420 },
  ],
  access: [
    { clientId: "client-3", client: "PetroShield Refinery",    baseMAP: 90.1, ftMAP: null, ftModelId: null, samples: 280 },
    { clientId: "client-2", client: "SteelForge Industries",   baseMAP: 88.6, ftMAP: null, ftModelId: null, samples: 310 },
  ],
};

/* ─────────────────────────────────────────
   Threshold table
───────────────────────────────────────── */
const THRESHOLD_TABLE = [
  { t: 0.3, p: 0.712, r: 0.961 }, { t: 0.4, p: 0.789, r: 0.934 },
  { t: 0.5, p: 0.845, r: 0.901 }, { t: 0.6, p: 0.891, r: 0.867 },
  { t: 0.7, p: 0.921, r: 0.823 }, { t: 0.8, p: 0.948, r: 0.764 },
  { t: 0.9, p: 0.972, r: 0.681 },
];

/* Helpers */
function fmtPct(v: number) { return (v * 100).toFixed(1) + "%"; }
function metricColor(v: number) {
  if (v >= 0.9) return "text-success";
  if (v >= 0.8) return "text-warning";
  return "text-error";
}
function makeEpochData(epochs: number) {
  return Array.from({ length: Math.min(epochs, 20) }, (_, i) => ({
    epoch: `${Math.round((i / 19) * (epochs - 1)) + 1}`,
    precision: +(0.62 + 0.018 * i - 0.0004 * i * i + Math.random() * 0.01).toFixed(3),
    recall:    +(0.55 + 0.022 * i - 0.0005 * i * i + Math.random() * 0.01).toFixed(3),
    mAP:       +(0.58 + 0.020 * i - 0.0003 * i * i + Math.random() * 0.01).toFixed(3),
  }));
}

/* Confusion matrix */
const confusionClasses = ["Hardhat", "No Hardhat", "Vest", "Person", "Fire"];
const confusionMatrix = [
  [412, 8, 2, 3, 0], [12, 287, 1, 5, 0],
  [3, 1, 365, 4, 0], [5, 7, 6, 821, 1], [0, 1, 0, 0, 39],
];
const maxConfusion = Math.max(...confusionMatrix.flat());

/* ─────────────────────────────────────────
   Page
───────────────────────────────────────── */
export function EvaluationPage() {
  const navigate = useNavigate();
  const [activeTask, setActiveTask] = useState<TaskType>("ppe");
  const [selectedModelId, setSelectedModelId] = useState("ppe-base-v2.4");
  const [compareModelId, setCompareModelId] = useState("ppe-ft-armorbuild-v1");
  const [expandedTask, setExpandedTask] = useState<TaskType | null>(null);

  const taskModels = useMemo(() =>
    ALL_MODELS.filter((m) => m.task === activeTask),
    [activeTask],
  );

  const baseModels = taskModels.filter((m) => m.type === "base");
  const ftModels   = taskModels.filter((m) => m.type === "finetuned");

  const selectedModel = ALL_MODELS.find((m) => m.id === selectedModelId) ?? ALL_MODELS[0];
  const epochData = useMemo(() => makeEpochData(selectedModel.epochs), [selectedModel.id]);
  const classes = CLASS_METRICS[selectedModelId] ?? CLASS_METRICS["ppe-base-v2.4"];
  const clientPerf = CLIENT_PERF[activeTask] ?? [];
  const taskMeta = TASKS.find((t) => t.id === activeTask)!;

  return (
    <div>
      <PageHeader
        title="Evaluation Lab"
        description="Select a pipeline, choose a model version, and analyse performance"
        icon={<BarChart3 size={20} className="text-stage-evaluation" />}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" leftIcon={<Stethoscope size={13} />}
              onClick={() => navigate("/training/diagnostics")}>Diagnose</Button>
            <Button variant="secondary" size="sm" leftIcon={<FlaskConical size={13} />}
              onClick={() => navigate("/training/playground")}>Playground</Button>
            <Button size="sm" leftIcon={<Rocket size={13} />}
              onClick={() => navigate("/training/deployments")}>Deploy</Button>
          </div>
        }
      />

      {/* ── Pipeline / Task selector ── */}
      <div className="mb-4 flex flex-wrap gap-2">
        {TASKS.map((task) => {
          const Icon = task.icon;
          const count = ALL_MODELS.filter((m) => m.task === task.id).length;
          return (
            <button
              key={task.id}
              onClick={() => {
                setActiveTask(task.id);
                const first = ALL_MODELS.find((m) => m.task === task.id);
                if (first) setSelectedModelId(first.id);
              }}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                activeTask === task.id
                  ? "border-accent bg-accent-muted text-accent"
                  : "border-border bg-surface-1 text-text-muted hover:border-accent/40 hover:text-text-primary",
              )}
            >
              <div className={cn("flex h-5 w-5 items-center justify-center rounded", task.color)}>
                <Icon size={12} />
              </div>
              {task.label}
              <span className={cn("rounded-full px-1.5 py-0.5 text-2xs font-semibold tabular-nums",
                activeTask === task.id ? "bg-accent/20" : "bg-surface-3 text-text-muted")}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Model selector panel ── */}
      <div className="mb-6 rounded-xl border border-border bg-surface-1 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-2xs font-semibold uppercase tracking-wider text-text-muted">
            {taskMeta.label} — Select Model Version
          </p>
          <Badge size="sm">{taskModels.length} model{taskModels.length !== 1 ? "s" : ""}</Badge>
        </div>

        {/* Base models row */}
        {baseModels.length > 0 && (
          <div>
            <p className="mb-1.5 text-2xs text-text-muted flex items-center gap-1"><Brain size={11} /> Base Models</p>
            <div className="flex flex-wrap gap-2">
              {baseModels.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedModelId(m.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                    selectedModelId === m.id
                      ? "border-accent bg-accent-muted/40 text-accent"
                      : "border-border bg-surface-0 text-text-secondary hover:border-accent/40 hover:bg-surface-2",
                  )}
                >
                  {m.label}
                  <span className="text-2xs text-text-muted">{m.mAP}% mAP</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Fine-tuned models row — grouped by client */}
        {ftModels.length > 0 && (
          <div>
            <p className="mb-1.5 text-2xs text-text-muted flex items-center gap-1"><Building2 size={11} /> Client Fine-Tuned Models</p>
            <div className="flex flex-wrap gap-2">
              {ftModels.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedModelId(m.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                    selectedModelId === m.id
                      ? "border-accent bg-accent-muted/40 text-accent"
                      : "border-border bg-surface-0 text-text-secondary hover:border-accent/40 hover:bg-surface-2",
                  )}
                >
                  <Building2 size={11} className="shrink-0 text-accent/60" />
                  {m.label}
                  <span className="text-2xs text-success font-semibold">{m.mAP}%</span>
                </button>
              ))}
              <Button size="sm" variant="ghost" leftIcon={<Rocket size={11} />}
                onClick={() => navigate("/training/fine-tuning")}>
                + Fine-tune new
              </Button>
            </div>
          </div>
        )}

        {ftModels.length === 0 && (
          <div className="flex items-center gap-3 rounded-lg border border-dashed border-border px-4 py-3">
            <p className="text-xs text-text-muted">No client fine-tuned models for this pipeline yet.</p>
            <Button size="sm" variant="ghost" leftIcon={<Rocket size={11} />}
              onClick={() => navigate("/training/fine-tuning")}>Fine-tune now</Button>
          </div>
        )}

        {/* Selected model details bar */}
        <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-surface-0 px-4 py-2.5 text-xs">
          <span className="font-semibold text-text-primary">{selectedModel.label}</span>
          <span className="text-text-muted">{selectedModel.backbone}</span>
          <span className="font-mono text-text-muted">{selectedModel.run}</span>
          <span className="text-text-muted">{selectedModel.dataset}</span>
          <span className="text-text-muted">{selectedModel.epochs} epochs</span>
          <span className="font-mono text-text-muted">{selectedModel.latency}ms latency</span>
          {selectedModel.type === "finetuned" && (
            <Badge variant="accent" size="sm">
              fine-tuned · {selectedModel.clientName}
            </Badge>
          )}
        </div>
      </div>

      {/* ── Metrics strip ── */}
      <div className="mb-6 grid grid-cols-4 gap-4">
        <MetricCard label="mAP@0.5"    value={`${selectedModel.mAP}%`}       change={2.4} icon={Target}   iconColor="var(--color-accent)" />
        <MetricCard label="Precision"  value={`${selectedModel.precision}%`}  change={1.8} icon={Crosshair} iconColor="var(--color-success)" />
        <MetricCard label="Recall"     value={`${selectedModel.recall}%`}     change={3.1} icon={Radar}    iconColor="var(--color-info)" />
        <MetricCard label="F1 Score"   value={`${selectedModel.f1}%`}         change={2.1} icon={BarChart3} />
      </div>

      <Tabs
        items={[
          /* ── Aggregate ── */
          {
            label: "Aggregate Metrics",
            content: (
              <Card>
                <CardHeader>
                  <CardTitle>Precision · Recall · mAP over Epochs</CardTitle>
                  <span className="text-2xs text-text-muted">{selectedModel.label}</span>
                </CardHeader>
                <CardBody>
                  <SimpleLineChart
                    data={epochData}
                    xKey="epoch"
                    lines={[
                      { key: "precision", label: "Precision" },
                      { key: "recall",    label: "Recall" },
                      { key: "mAP",       label: "mAP" },
                    ]}
                    height={300}
                  />
                </CardBody>
              </Card>
            ),
          },

          /* ── Per-class metrics ── */
          {
            label: "Class Metrics",
            content: (
              <Card>
                <CardHeader>
                  <CardTitle>Per-Class Performance</CardTitle>
                  <Badge variant={selectedModel.type === "finetuned" ? "accent" : "default"} size="sm">
                    {selectedModel.label}
                  </Badge>
                </CardHeader>
                <CardBody className="p-0">
                  <Table>
                    <TableHead>
                      <TableTh>Class</TableTh>
                      <TableTh>Precision</TableTh><TableTh>Recall</TableTh>
                      <TableTh>F1 Score</TableTh><TableTh>Support</TableTh>
                    </TableHead>
                    <TableBody>
                      {classes.map((row) => (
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
            ),
          },

          /* ── Client Performance — generic for any pipeline ── */
          {
            label: "Client Performance",
            icon: <Building2 size={14} />,
            content: (
              <div className="space-y-4">
                <InfoCard variant="info" compact title={`${taskMeta.label} — Base vs Fine-Tuned`}>
                  How the base <strong>{taskMeta.label}</strong> model performs on each client's specific data vs their
                  client-specific fine-tuned version. Fine-tuning typically adds <strong>+10–25% mAP</strong> for client-specific class variants.
                </InfoCard>

                {clientPerf.length === 0 ? (
                  <div className="py-12 text-center text-xs text-text-muted">
                    No client evaluation data available for this pipeline yet.
                  </div>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle>Per-Client mAP — {taskMeta.label}</CardTitle>
                    </CardHeader>
                    <CardBody className="space-y-3">
                      {clientPerf.map((cp) => {
                        const client = mockClients.find((c) => c.id === cp.clientId);
                        return (
                          <div key={cp.clientId} className="rounded-lg border border-border bg-surface-0 p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-muted text-2xs font-bold text-accent">
                                  {cp.client.slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <p className="text-xs font-semibold text-text-primary">{cp.client}</p>
                                  <p className="text-2xs text-text-muted">{client?.industry} · {cp.samples} test samples</p>
                                </div>
                              </div>
                              {cp.ftMAP ? (
                                <Badge variant="success" size="sm">Fine-tuned available</Badge>
                              ) : (
                                <Button size="sm" variant="ghost" leftIcon={<Rocket size={11} />}
                                  onClick={() => navigate("/training/fine-tuning")}>
                                  Fine-tune now
                                </Button>
                              )}
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                              <div>
                                <p className="text-2xs text-text-muted mb-1">Base Model mAP</p>
                                <p className={cn("text-xl font-bold tabular-nums", cp.baseMAP >= 90 ? "text-success" : cp.baseMAP >= 80 ? "text-warning" : "text-error")}>
                                  {cp.baseMAP}%
                                </p>
                                <Progress value={cp.baseMAP} size="sm" className="mt-1" />
                              </div>
                              <div>
                                <p className="text-2xs text-text-muted mb-1">Fine-Tuned mAP</p>
                                {cp.ftMAP ? (
                                  <>
                                    <p className="text-xl font-bold text-success tabular-nums">{cp.ftMAP}%</p>
                                    <Progress value={cp.ftMAP} size="sm" className="mt-1" />
                                  </>
                                ) : (
                                  <p className="mt-2 text-sm italic text-text-muted">No fine-tuned model yet</p>
                                )}
                              </div>
                              <div>
                                <p className="text-2xs text-text-muted mb-1">Improvement</p>
                                {cp.ftMAP !== null ? (
                                  <div className="flex items-center gap-1 mt-1">
                                    <TrendingUp size={16} className="text-success" />
                                    <p className="text-xl font-bold text-success">+{(cp.ftMAP - cp.baseMAP).toFixed(1)}%</p>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-1 mt-2">
                                    <Minus size={14} className="text-text-muted" />
                                    <p className="text-sm italic text-text-muted">Pending</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </CardBody>
                  </Card>
                )}
              </div>
            ),
          },

          /* ── Model Comparison ── */
          {
            label: "Compare Models",
            content: (
              <Card>
                <CardHeader><CardTitle>Side-by-Side Comparison</CardTitle></CardHeader>
                <CardBody className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="mb-1 text-xs font-medium text-text-muted">Model A</p>
                      <select value={selectedModelId} onChange={(e) => setSelectedModelId(e.target.value)}
                        className="w-full rounded-md border border-border bg-surface-0 px-3 py-2 text-xs text-text-primary focus:border-accent focus:outline-none">
                        {ALL_MODELS.map((m) => <option key={m.id} value={m.id}>[{TASKS.find((t) => t.id === m.task)?.label}] {m.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-medium text-text-muted">Model B</p>
                      <select value={compareModelId} onChange={(e) => setCompareModelId(e.target.value)}
                        className="w-full rounded-md border border-border bg-surface-0 px-3 py-2 text-xs text-text-primary focus:border-accent focus:outline-none">
                        {ALL_MODELS.map((m) => <option key={m.id} value={m.id}>[{TASKS.find((t) => t.id === m.task)?.label}] {m.label}</option>)}
                      </select>
                    </div>
                  </div>
                  {(() => {
                    const a = ALL_MODELS.find((m) => m.id === selectedModelId)!;
                    const b = ALL_MODELS.find((m) => m.id === compareModelId)!;
                    const rows: Array<{ label: string; aVal: string; bVal: string; aNum: number; bNum: number }> = [
                      { label: "Pipeline",        aVal: TASKS.find((t) => t.id === a.task)?.label ?? a.task, bVal: TASKS.find((t) => t.id === b.task)?.label ?? b.task, aNum: 0, bNum: 0 },
                      { label: "Type",            aVal: a.type,         bVal: b.type,         aNum: 0,       bNum: 0 },
                      { label: "mAP@0.5",         aVal: `${a.mAP}%`,   bVal: `${b.mAP}%`,    aNum: a.mAP,   bNum: b.mAP },
                      { label: "Precision",        aVal: `${a.precision}%`, bVal: `${b.precision}%`, aNum: a.precision, bNum: b.precision },
                      { label: "Recall",           aVal: `${a.recall}%`, bVal: `${b.recall}%`, aNum: a.recall, bNum: b.recall },
                      { label: "F1",               aVal: `${a.f1}%`,    bVal: `${b.f1}%`,     aNum: a.f1,    bNum: b.f1 },
                      { label: "Latency",          aVal: `${a.latency}ms`, bVal: `${b.latency}ms`, aNum: -a.latency, bNum: -b.latency },
                      { label: "Parameters",       aVal: a.params,      bVal: b.params,       aNum: 0,       bNum: 0 },
                      { label: "Training Dataset", aVal: a.dataset,     bVal: b.dataset,      aNum: 0,       bNum: 0 },
                      { label: "Epochs",           aVal: String(a.epochs), bVal: String(b.epochs), aNum: 0, bNum: 0 },
                      { label: "Client",           aVal: a.clientName ?? "General", bVal: b.clientName ?? "General", aNum: 0, bNum: 0 },
                    ];
                    return (
                      <Table>
                        <TableHead>
                          <TableTh>Metric</TableTh>
                          <TableTh>{a.label}</TableTh>
                          <TableTh>{b.label}</TableTh>
                        </TableHead>
                        <TableBody>
                          {rows.map((row) => (
                            <TableRow key={row.label}>
                              <TableCell className="font-medium text-xs">{row.label}</TableCell>
                              <TableCell className={cn("font-mono text-xs", row.aNum > row.bNum && row.aNum !== 0 ? "text-success font-semibold" : "")}>{row.aVal}</TableCell>
                              <TableCell className={cn("font-mono text-xs", row.bNum > row.aNum && row.bNum !== 0 ? "text-success font-semibold" : "")}>{row.bVal}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    );
                  })()}
                </CardBody>
              </Card>
            ),
          },

          /* ── Threshold Tuning ── */
          {
            label: "Threshold Tuning",
            content: (
              <Card>
                <CardHeader><CardTitle>Precision / Recall vs Confidence Threshold</CardTitle></CardHeader>
                <CardBody>
                  <p className="mb-4 text-sm text-text-muted">Tune the confidence threshold to control false positives vs missed detections for <strong>{selectedModel.label}</strong>.</p>
                  <Table>
                    <TableHead><TableTh>Threshold</TableTh><TableTh>Precision</TableTh><TableTh>Recall</TableTh><TableTh>F1 (est.)</TableTh></TableHead>
                    <TableBody>
                      {THRESHOLD_TABLE.map((row) => {
                        const f1 = (2 * row.p * row.r) / (row.p + row.r);
                        return (
                          <TableRow key={row.t}>
                            <TableCell className="font-mono text-xs font-semibold">{row.t.toFixed(2)}</TableCell>
                            <TableCell className={cn("font-mono text-xs", metricColor(row.p))}>{fmtPct(row.p)}</TableCell>
                            <TableCell className={cn("font-mono text-xs", metricColor(row.r))}>{fmtPct(row.r)}</TableCell>
                            <TableCell className={cn("font-mono text-xs", metricColor(f1))}>{fmtPct(f1)}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardBody>
              </Card>
            ),
          },

          /* ── Confusion Matrix ── */
          {
            label: "Confusion Matrix",
            content: (
              <Card>
                <CardHeader><CardTitle>Confusion Matrix — {selectedModel.label}</CardTitle></CardHeader>
                <CardBody>
                  <p className="mb-4 text-sm text-text-muted">Predicted (columns) vs actual (rows). Diagonal = correct classifications.</p>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr>
                          <th className="p-2 text-left text-text-muted font-medium">Actual \ Predicted</th>
                          {confusionClasses.map((cls) => (
                            <th key={cls} className="p-2 text-center text-text-muted font-medium">{cls}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {confusionMatrix.map((row, ri) => (
                          <tr key={confusionClasses[ri]}>
                            <td className="p-2 font-medium text-text-primary">{confusionClasses[ri]}</td>
                            {row.map((val, ci) => {
                              const intensity = val / maxConfusion;
                              const isDiagonal = ri === ci;
                              return (
                                <td key={ci}
                                  className={cn("p-2 text-center font-mono font-semibold border border-border",
                                    isDiagonal ? "text-success" : val > 5 ? "text-warning" : "text-text-muted")}
                                  style={{ backgroundColor: isDiagonal ? `rgba(34,197,94,${0.08 + intensity * 0.35})` : val > 0 ? `rgba(239,68,68,${0.03 + intensity * 0.2})` : undefined }}
                                >
                                  {val}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardBody>
              </Card>
            ),
          },
        ]}
      />
    </div>
  );
}
