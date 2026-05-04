import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { InfoCard } from "@vision/ui";
import {
  Activity,
  CheckCircle2,
  Clock,
  Cpu,
  Pause,
  Square,
  Plus,
  Zap,
  Settings2,
  X,
  HardDrive,
  Gauge,
  Timer,
  Flame,
} from "lucide-react";
import { PageHeader } from "@vision/ui";
import { MetricCard } from "@vision/ui";
import { LogViewer } from "@vision/ui";
import { Button } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Progress } from "@vision/ui";
import { Tabs } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody } from "@vision/ui";
import {
  Table,
  TableHead,
  TableTh,
  TableBody,
  TableRow,
  TableCell,
} from "@vision/ui";
import { cn } from "@/lib/cn";
import { PredictionsPanel } from "../components/predictions-panel";
import { ExperimentTracker } from "../components/experiment-tracker";
import { TrainingPipeline } from "../components/training-pipeline";

const activeRuns = [
  {
    id: "run-0041",
    model: "YOLOv8-PPE-v3",
    modelHubId: "ppe-detection",
    dataset: "ppe-construction-v6.2",
    epoch: 34,
    totalEpochs: 80,
    loss: 0.0423,
    accuracy: 0.912,
    lr: 0.00025,
    gpu: "A100-40GB #2",
    startedAt: "2026-04-03T06:14:00Z",
    imgsPerSec: 68,
    vramUsedGB: 35.8,
    vramTotalGB: 40,
    powerW: 312,
    eta: "2h 15m",
  },
  {
    id: "run-0042",
    model: "EfficientDet-Fire-v2",
    modelHubId: "fire-smoke",
    dataset: "fire-smoke-v4.1",
    epoch: 12,
    totalEpochs: 50,
    loss: 0.1187,
    accuracy: 0.784,
    lr: 0.001,
    gpu: "A100-40GB #1",
    startedAt: "2026-04-03T08:31:00Z",
    imgsPerSec: 45,
    vramUsedGB: 28.4,
    vramTotalGB: 40,
    powerW: 287,
    eta: "1h 48m",
  },
  {
    id: "run-0043",
    model: "ResNet50-Defect-v1",
    modelHubId: "defect-surface",
    dataset: "surface-defect-v2.0",
    epoch: 3,
    totalEpochs: 40,
    loss: 0.3912,
    accuracy: 0.543,
    lr: 0.005,
    gpu: "A100-40GB #3",
    startedAt: "2026-04-03T11:02:00Z",
    imgsPerSec: 92,
    vramUsedGB: 18.2,
    vramTotalGB: 40,
    powerW: 241,
    eta: "3h 22m",
  },
];

const runHistory = [
  { id: "run-0040", model: "YOLOv8-PPE-v2", modelHubId: "ppe-detection", dataset: "ppe-construction-v6.1", epochs: "80/80", loss: 0.0312, accuracy: 0.938, duration: "4h 12m", status: "completed" as const },
  { id: "run-0039", model: "EfficientDet-Fire-v1", modelHubId: "fire-smoke", dataset: "fire-smoke-v3.8", epochs: "50/50", loss: 0.0456, accuracy: 0.921, duration: "2h 47m", status: "completed" as const },
  { id: "run-0038", model: "YOLOv8-PPE-v2", modelHubId: "ppe-detection", dataset: "ppe-construction-v6.0", epochs: "23/80", loss: 0.2145, accuracy: 0.672, duration: "1h 05m", status: "failed" as const },
  { id: "run-0037", model: "ResNet50-Defect-v1", modelHubId: "defect-surface", dataset: "surface-defect-v1.5", epochs: "40/40", loss: 0.0523, accuracy: 0.907, duration: "3h 31m", status: "completed" as const },
  { id: "run-0036", model: "YOLOv8-PPE-v1", modelHubId: "ppe-detection", dataset: "ppe-construction-v5.9", epochs: "80/80", loss: 0.0398, accuracy: 0.929, duration: "4h 08m", status: "completed" as const },
  { id: "run-0035", model: "SSD-Vehicle-v3", modelHubId: "vehicle-counting", dataset: "vehicle-count-v2.1", epochs: "60/60", loss: 0.0287, accuracy: 0.951, duration: "3h 55m", status: "completed" as const },
  { id: "run-0034", model: "EfficientDet-Fire-v1", modelHubId: "fire-smoke", dataset: "fire-smoke-v3.7", epochs: "15/50", loss: 0.1832, accuracy: 0.714, duration: "0h 52m", status: "cancelled" as const },
  { id: "run-0033", model: "YOLOv8-PPE-v1", modelHubId: "ppe-detection", dataset: "ppe-construction-v5.8", epochs: "80/80", loss: 0.0415, accuracy: 0.924, duration: "4h 10m", status: "completed" as const },
];

const statusBadge: Record<string, "success" | "error" | "warning" | "default"> = {
  completed: "success",
  failed: "error",
  cancelled: "warning",
  paused: "default",
};

const trainingLogs = [
  { timestamp: "06:14:02", level: "info" as const, message: "Initializing training run run-0041" },
  { timestamp: "06:14:03", level: "info" as const, message: "Loading dataset ppe-construction-v6.2..." },
  { timestamp: "06:14:05", level: "debug" as const, message: "Dataset loaded: 24,850 samples (train: 19,880 / val: 3,728 / test: 1,242)" },
  { timestamp: "06:14:06", level: "info" as const, message: "Model: YOLOv8-PPE-v3 | Backbone: CSPDarknet | Params: 11.2M" },
  { timestamp: "06:14:07", level: "debug" as const, message: "Optimizer: AdamW (lr=5e-4, weight_decay=0.01)" },
  { timestamp: "06:14:07", level: "debug" as const, message: "Scheduler: CosineAnnealing (T_max=80, eta_min=1e-6)" },
  { timestamp: "06:14:08", level: "info" as const, message: "Using GPU: A100-40GB #2 | CUDA 12.2 | Mixed precision: ON" },
  { timestamp: "06:14:09", level: "info" as const, message: "Augmentations: mosaic=0.5, mixup=0.15, hsv_h=0.015, translate=0.1" },
  { timestamp: "06:15:41", level: "info" as const, message: "Epoch 1/80 \u2014 loss: 0.8214, acc: 0.312, lr: 5.0e-4" },
  { timestamp: "06:17:18", level: "info" as const, message: "Epoch 2/80 \u2014 loss: 0.5437, acc: 0.487, lr: 4.9e-4" },
  { timestamp: "06:23:52", level: "info" as const, message: "Epoch 10/80 \u2014 loss: 0.1245, acc: 0.782, lr: 4.1e-4" },
  { timestamp: "06:25:30", level: "info" as const, message: "Checkpoint saved: epoch_10.pt (mAP: 78.2%)" },
  { timestamp: "06:34:17", level: "info" as const, message: "Epoch 20/80 \u2014 loss: 0.0687, acc: 0.871, lr: 3.3e-4" },
  { timestamp: "06:34:19", level: "info" as const, message: "Checkpoint saved: best.pt (mAP: 87.1%)" },
  { timestamp: "06:41:03", level: "warn" as const, message: "GPU memory usage at 89% \u2014 consider reducing batch size if OOM occurs" },
  { timestamp: "06:44:55", level: "info" as const, message: "Epoch 30/80 \u2014 loss: 0.0478, acc: 0.904, lr: 2.7e-4" },
  { timestamp: "06:46:33", level: "debug" as const, message: "Validation: mAP@0.5=0.904, mAP@0.5:0.95=0.712" },
  { timestamp: "06:48:12", level: "info" as const, message: "Epoch 34/80 \u2014 loss: 0.0423, acc: 0.912, lr: 2.5e-4" },
  { timestamp: "06:48:14", level: "info" as const, message: "Checkpoint saved: best.pt (mAP: 91.2%)" },
  { timestamp: "06:48:15", level: "warn" as const, message: "Early stopping patience: 8/20 epochs without improvement" },
];

const checkpoints = [
  { epoch: 34, mAP: 0.912, loss: 0.0423, size: "142 MB", savedAt: "2026-04-03 06:48:14", isBest: true },
  { epoch: 30, mAP: 0.904, loss: 0.0478, size: "142 MB", savedAt: "2026-04-03 06:44:58", isBest: false },
  { epoch: 25, mAP: 0.891, loss: 0.0542, size: "142 MB", savedAt: "2026-04-03 06:39:21", isBest: false },
  { epoch: 20, mAP: 0.871, loss: 0.0687, size: "142 MB", savedAt: "2026-04-03 06:34:17", isBest: false },
  { epoch: 15, mAP: 0.834, loss: 0.0891, size: "142 MB", savedAt: "2026-04-03 06:29:45", isBest: false },
  { epoch: 10, mAP: 0.782, loss: 0.1245, size: "142 MB", savedAt: "2026-04-03 06:25:30", isBest: false },
  { epoch: 5, mAP: 0.641, loss: 0.2314, size: "142 MB", savedAt: "2026-04-03 06:20:08", isBest: false },
  { epoch: 1, mAP: 0.312, loss: 0.8214, size: "142 MB", savedAt: "2026-04-03 06:15:41", isBest: false },
];

/* ── Quick Launch Modal ── */
const MODEL_OPTIONS = [
  "YOLOv8-PPE-v3.1", "YOLOv8-HardHat-v2.4", "YOLOv8-Vest-v2.1",
  "EfficientDet-PPE-v2.0", "ResNet50-Defect-v1", "YOLOv8-FullPPE-v3.0",
];
const DATASET_OPTIONS = [
  "ppe-construction-v6.2", "ppe-hardhat-v3.1", "ppe-vest-v2.0",
  "fire-smoke-v4.1", "surface-defect-v2.0", "ppe-chemical-v1.8",
];
const GPU_OPTIONS = ["A100-40GB #1", "A100-40GB #2", "A100-40GB #3", "T4-16GB"];
const LR_OPTIONS = ["1e-2", "1e-3", "5e-4", "1e-4", "1e-5"];

interface QuickLaunchForm {
  runName: string; model: string; dataset: string;
  epochs: string; batchSize: string; lr: string; gpu: string;
}

function QuickLaunchModal({ onClose, onLaunch }: { onClose: () => void; onLaunch: (f: QuickLaunchForm) => void }) {
  const navigate = useNavigate();
  const [form, setForm] = useState<QuickLaunchForm>({
    runName: `run-00${44 + Math.floor(Math.random() * 9)}`,
    model: MODEL_OPTIONS[0], dataset: DATASET_OPTIONS[0],
    epochs: "80", batchSize: "16", lr: "5e-4", gpu: GPU_OPTIONS[1],
  });

  const set = <K extends keyof QuickLaunchForm>(k: K, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const inputCls = "w-full rounded-md border border-border bg-surface-0 px-3 py-2 text-xs text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";
  const selectCls = "w-full rounded-md border border-border bg-surface-0 px-3 py-2 text-xs text-text-primary focus:border-accent focus:outline-none";
  const labelCls = "mb-1.5 block text-xs font-semibold text-text-primary";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-surface-1 shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-muted">
              <Zap size={16} className="text-accent" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-text-primary">New Training Run</h2>
              <p className="text-2xs text-text-muted">Quick-launch with default hyperparameters</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-text-muted hover:bg-surface-2"><X size={16} /></button>
        </div>

        {/* Body */}
        <div className="px-6 py-4 space-y-4">
          {/* Run name */}
          <div>
            <label className={labelCls}>Run Name</label>
            <input type="text" value={form.runName} onChange={(e) => set("runName", e.target.value)} className={inputCls} />
          </div>

          {/* Model + Dataset */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Base Model <span className="text-error">*</span></label>
              <select value={form.model} onChange={(e) => set("model", e.target.value)} className={selectCls}>
                {MODEL_OPTIONS.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Dataset <span className="text-error">*</span></label>
              <select value={form.dataset} onChange={(e) => set("dataset", e.target.value)} className={selectCls}>
                {DATASET_OPTIONS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>

          {/* Epochs + Batch + LR */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Epochs</label>
              <input type="number" min={1} value={form.epochs} onChange={(e) => set("epochs", e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Batch Size</label>
              <select value={form.batchSize} onChange={(e) => set("batchSize", e.target.value)} className={selectCls}>
                {["8","16","32","64"].map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Learning Rate</label>
              <select value={form.lr} onChange={(e) => set("lr", e.target.value)} className={selectCls}>
                {LR_OPTIONS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
          </div>

          {/* GPU */}
          <div>
            <label className={labelCls}>GPU</label>
            <select value={form.gpu} onChange={(e) => set("gpu", e.target.value)} className={selectCls}>
              {GPU_OPTIONS.map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>

          {/* Summary pill */}
          <div className="rounded-lg border border-border bg-surface-0 px-4 py-2.5 text-2xs text-text-muted flex flex-wrap gap-x-4 gap-y-1">
            <span><span className="font-semibold text-text-secondary">Model:</span> {form.model}</span>
            <span><span className="font-semibold text-text-secondary">Dataset:</span> {form.dataset}</span>
            <span><span className="font-semibold text-text-secondary">Epochs:</span> {form.epochs}</span>
            <span><span className="font-semibold text-text-secondary">LR:</span> {form.lr}</span>
            <span><span className="font-semibold text-text-secondary">GPU:</span> {form.gpu}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 border-t border-border px-6 py-4">
          <Button variant="ghost" size="sm" leftIcon={<Settings2 size={13} />}
            onClick={() => { onClose(); navigate("/training/fine-tuning"); }}
            className="mr-auto">
            Configure in Studio
          </Button>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button leftIcon={<Zap size={14} />} onClick={() => onLaunch(form)}>Launch Now</Button>
        </div>
      </div>
    </div>
  );
}

export function TrainingPage() {
  const navigate = useNavigate();
  const [pausedRuns, setPausedRuns] = useState<Set<string>>(new Set());
  const [showLaunch, setShowLaunch] = useState(false);
  const [launchedRun, setLaunchedRun] = useState<string | null>(null);

  const togglePause = (id: string) => {
    setPausedRuns((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleLaunch = (form: { runName: string; model: string; dataset: string }) => {
    setShowLaunch(false);
    setLaunchedRun(`${form.runName} · ${form.model} on ${form.dataset}`);
    setTimeout(() => setLaunchedRun(null), 6000);
  };

  return (
    <div>
      <PageHeader
        title="Training Runs"
        description="Monitor active training jobs and review run history"
        icon={<Activity size={20} className="text-stage-train" />}
        actions={
          <Button leftIcon={<Plus size={14} />} onClick={() => setShowLaunch(true)}>
            New Training Run
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-4 gap-4">
        <MetricCard label="Active Runs" value={3} change={50} icon={Activity} iconColor="var(--color-info)" />
        <MetricCard label="Completed (7d)" value={18} change={12.5} icon={CheckCircle2} iconColor="var(--color-success)" />
        <MetricCard label="Avg Duration" value="3h 24m" change={-8.2} icon={Clock} />
        <MetricCard label="GPU Utilization" value="87%" change={3.1} icon={Cpu} iconColor="var(--color-warning)" />
      </div>

      {launchedRun && (
        <div className="mb-4 flex items-center gap-3 rounded-lg border border-success/30 bg-success/10 px-4 py-3">
          <CheckCircle2 size={16} className="shrink-0 text-success" />
          <p className="text-xs text-text-primary">
            <span className="font-semibold">Training run launched —</span> {launchedRun}
          </p>
          <button onClick={() => setLaunchedRun(null)} className="ml-auto text-text-muted hover:text-text-primary"><X size={14} /></button>
        </div>
      )}

      <InfoCard variant="warning" title="Active Job Alert" compact className="mb-4">
        <strong>run-0043</strong> (ResNet50-Defect) has low accuracy (54.3%) at epoch 3. If loss doesn't improve by epoch 10, consider stopping and adjusting hyperparameters.
      </InfoCard>

      <Tabs
        items={[
          {
            label: "Active Runs",
            content: (
              <div className="space-y-4">
                {activeRuns.map((run) => (
                  <div
                    key={run.id}
                    className="rounded-card border border-border bg-surface-1 p-5"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Badge variant="info" dot>{run.id}</Badge>
                        <button className="cursor-pointer text-sm font-semibold text-text-primary underline decoration-transparent transition-colors hover:text-accent hover:decoration-accent" onClick={() => navigate(`/training/models/${run.modelHubId}`)}>{run.model}</button>
                        <span className="text-xs text-text-muted">on {run.dataset}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-text-muted">{run.gpu}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Pause size={14} />}
                          onClick={() => togglePause(run.id)}
                        >
                          {pausedRuns.has(run.id) ? "Resume" : "Pause"}
                        </Button>
                        <Button variant="danger" size="sm" leftIcon={<Square size={14} />}>
                          Stop
                        </Button>
                      </div>
                    </div>

                    <Progress
                      value={run.epoch}
                      max={run.totalEpochs}
                      label={`Epoch ${run.epoch} / ${run.totalEpochs}`}
                      showValue
                      size="md"
                    />

                    <div className="mt-3 flex gap-6">
                      <div className="text-xs">
                        <span className="text-text-muted">Loss: </span>
                        <span className={cn("font-mono font-semibold", run.loss < 0.05 ? "text-success" : "text-text-primary")}>
                          {run.loss.toFixed(4)}
                        </span>
                      </div>
                      <div className="text-xs">
                        <span className="text-text-muted">Accuracy: </span>
                        <span className="font-mono font-semibold text-text-primary">
                          {(run.accuracy * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="text-xs">
                        <span className="text-text-muted">LR: </span>
                        <span className="font-mono text-text-secondary">{run.lr}</span>
                      </div>
                    </div>

                    {/* GPU throughput strip */}
                    <div className="mt-3 rounded-lg border border-border bg-surface-0 px-4 py-3 grid grid-cols-4 gap-4">
                      {/* Throughput */}
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-accent-muted">
                          <Gauge size={13} className="text-accent" />
                        </div>
                        <div>
                          <p className="text-2xs text-text-muted leading-none mb-0.5">Throughput</p>
                          <p className="text-xs font-bold font-mono text-text-primary">{run.imgsPerSec} <span className="text-2xs font-normal text-text-muted">img/s</span></p>
                        </div>
                      </div>
                      {/* VRAM */}
                      <div className="flex items-center gap-2">
                        <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-md", run.vramUsedGB / run.vramTotalGB > 0.88 ? "bg-error/10" : run.vramUsedGB / run.vramTotalGB > 0.75 ? "bg-warning/10" : "bg-success/10")}>
                          <HardDrive size={13} className={cn(run.vramUsedGB / run.vramTotalGB > 0.88 ? "text-error" : run.vramUsedGB / run.vramTotalGB > 0.75 ? "text-warning" : "text-success")} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-2xs text-text-muted leading-none mb-0.5">VRAM</p>
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-bold font-mono text-text-primary whitespace-nowrap">{run.vramUsedGB} <span className="text-2xs font-normal text-text-muted">/ {run.vramTotalGB} GB</span></p>
                          </div>
                          <div className="mt-1 h-1 w-full rounded-full bg-surface-2 overflow-hidden">
                            <div
                              className={cn("h-full rounded-full transition-all", run.vramUsedGB / run.vramTotalGB > 0.88 ? "bg-error" : run.vramUsedGB / run.vramTotalGB > 0.75 ? "bg-warning" : "bg-success")}
                              style={{ width: `${(run.vramUsedGB / run.vramTotalGB) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      {/* Power */}
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-warning/10">
                          <Flame size={13} className="text-warning" />
                        </div>
                        <div>
                          <p className="text-2xs text-text-muted leading-none mb-0.5">Power Draw</p>
                          <p className="text-xs font-bold font-mono text-text-primary">{run.powerW} <span className="text-2xs font-normal text-text-muted">W</span></p>
                        </div>
                      </div>
                      {/* ETA */}
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-info/10">
                          <Timer size={13} className="text-info" />
                        </div>
                        <div>
                          <p className="text-2xs text-text-muted leading-none mb-0.5">ETA</p>
                          <p className="text-xs font-bold font-mono text-text-primary">{run.eta}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ),
          },
          {
            label: "Run History",
            content: (
              <Table>
                <TableHead>
                  <TableTh>Run ID</TableTh>
                  <TableTh>Model</TableTh>
                  <TableTh>Dataset</TableTh>
                  <TableTh>Epochs</TableTh>
                  <TableTh>Loss</TableTh>
                  <TableTh>Accuracy</TableTh>
                  <TableTh>Duration</TableTh>
                  <TableTh>Status</TableTh>
                </TableHead>
                <TableBody>
                  {runHistory.map((run) => (
                    <TableRow key={run.id}>
                      <TableCell className="font-mono text-xs">{run.id}</TableCell>
                      <TableCell><button className="cursor-pointer font-medium underline decoration-transparent transition-colors hover:text-accent hover:decoration-accent" onClick={() => navigate(`/training/models/${run.modelHubId}`)}>{run.model}</button></TableCell>
                      <TableCell className="text-text-muted">{run.dataset}</TableCell>
                      <TableCell className="font-mono text-xs">{run.epochs}</TableCell>
                      <TableCell className="font-mono text-xs">{run.loss.toFixed(4)}</TableCell>
                      <TableCell className="font-mono text-xs">{(run.accuracy * 100).toFixed(1)}%</TableCell>
                      <TableCell>{run.duration}</TableCell>
                      <TableCell>
                        <Badge variant={statusBadge[run.status] ?? "default"}>
                          {run.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ),
          },
          {
            label: "Artifacts",
            content: (
              <div className="rounded-card border border-border bg-surface-1 p-6">
                <Table>
                  <TableHead>
                    <TableTh>Run</TableTh>
                    <TableTh>Artifact</TableTh>
                    <TableTh>Size</TableTh>
                    <TableTh>Created</TableTh>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-mono text-xs">run-0040</TableCell>
                      <TableCell>yolov8-ppe-v2-best.pt</TableCell>
                      <TableCell className="text-text-muted">142 MB</TableCell>
                      <TableCell className="text-text-muted">2026-04-02 18:26</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-mono text-xs">run-0039</TableCell>
                      <TableCell>efficientdet-fire-v1-best.pt</TableCell>
                      <TableCell className="text-text-muted">87 MB</TableCell>
                      <TableCell className="text-text-muted">2026-04-01 22:14</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-mono text-xs">run-0037</TableCell>
                      <TableCell>resnet50-defect-v1-best.pt</TableCell>
                      <TableCell className="text-text-muted">98 MB</TableCell>
                      <TableCell className="text-text-muted">2026-03-30 15:41</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            ),
          },
          {
            label: "Logs",
            content: (
              <Card>
                <CardHeader>
                  <CardTitle>Training Logs</CardTitle>
                </CardHeader>
                <CardBody>
                  <LogViewer lines={trainingLogs} maxHeight="500px" />
                </CardBody>
              </Card>
            ),
          },
          {
            label: "Checkpoints",
            content: (
              <Card>
                <CardHeader>
                  <CardTitle>Model Checkpoints</CardTitle>
                </CardHeader>
                <CardBody className="p-0">
                  <Table>
                    <TableHead>
                      <TableTh>Epoch</TableTh>
                      <TableTh>mAP@0.5</TableTh>
                      <TableTh>Loss</TableTh>
                      <TableTh>Size</TableTh>
                      <TableTh>Saved At</TableTh>
                      <TableTh>Actions</TableTh>
                    </TableHead>
                    <TableBody>
                      {checkpoints.map((cp) => (
                        <TableRow key={cp.epoch} className={cn(cp.isBest && "bg-success/5")}>
                          <TableCell className="font-mono text-xs font-semibold">
                            <span className="flex items-center gap-2">
                              {cp.epoch}
                              {cp.isBest && <Badge variant="success" size="sm">best</Badge>}
                            </span>
                          </TableCell>
                          <TableCell className={cn("font-mono text-xs font-semibold", cp.mAP >= 0.9 ? "text-success" : "text-text-primary")}>
                            {(cp.mAP * 100).toFixed(1)}%
                          </TableCell>
                          <TableCell className="font-mono text-xs">{cp.loss.toFixed(4)}</TableCell>
                          <TableCell className="text-xs text-text-muted">{cp.size}</TableCell>
                          <TableCell className="text-xs text-text-muted">{cp.savedAt}</TableCell>
                          <TableCell>
                            <Button variant="secondary" size="sm">Restore</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardBody>
              </Card>
            ),
          },
          {
            label: "Experiments",
            content: <ExperimentTracker />,
          },
          {
            label: "Predictions",
            content: <PredictionsPanel />,
          },
          {
            label: "Pipeline",
            content: <TrainingPipeline />,
          },
        ]}
      />

      {showLaunch && (
        <QuickLaunchModal onClose={() => setShowLaunch(false)} onLaunch={handleLaunch} />
      )}
    </div>
  );
}
