import { useState } from "react";
import {
  Database,
  ShieldCheck,
  Shuffle,
  SlidersHorizontal,
  Brain,
  BarChart3,
  Rocket,
  CheckCircle,
  Clock,
  AlertTriangle,
  ArrowRight,
  Play,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody } from "@vision/ui";
import { Progress } from "@vision/ui";
import { Button } from "@vision/ui";

/* ── Pipeline Steps ── */

type StepStatus = "completed" | "running" | "pending" | "failed" | "skipped";

interface PipelineStep {
  id: string;
  name: string;
  description: string;
  icon: typeof Database;
  status: StepStatus;
  duration?: string;
  details: string[];
  metrics?: Record<string, string>;
}

const pipelineSteps: PipelineStep[] = [
  {
    id: "data-load",
    name: "Data Loading",
    description: "Load dataset version and validate integrity",
    icon: Database,
    status: "completed",
    duration: "12s",
    details: [
      "Dataset: ppe-construction-v6.2",
      "24,850 images loaded",
      "12 classes validated",
      "Checksum verified: OK",
    ],
    metrics: { Images: "24,850", Classes: "12", Size: "18.4 GB" },
  },
  {
    id: "data-validation",
    name: "Data Validation",
    description: "Check for corrupt files, missing labels, class imbalance",
    icon: ShieldCheck,
    status: "completed",
    duration: "45s",
    details: [
      "0 corrupt images found",
      "3 images with missing labels (auto-excluded)",
      "Class imbalance ratio: 3.2x (acceptable)",
      "Bounding box validation: 99.7% valid",
    ],
    metrics: { Excluded: "3", "Valid Rate": "99.7%", "Imbalance": "3.2x" },
  },
  {
    id: "preprocessing",
    name: "Preprocessing & Augmentation",
    description: "Resize, normalize, and apply augmentation pipeline",
    icon: Shuffle,
    status: "completed",
    duration: "3m 22s",
    details: [
      "Resize: 640×640 (letterbox)",
      "Normalize: mean=[0.485,0.456,0.406], std=[0.229,0.224,0.225]",
      "Augmentations: Mosaic(p=0.5), HSV(h=0.015,s=0.7,v=0.4), Flip(p=0.5)",
      "Cache: RAM cache enabled (24,847 images cached)",
    ],
    metrics: { "Output Size": "640×640", "Cache": "RAM", "Aug Types": "4" },
  },
  {
    id: "split",
    name: "Train/Val/Test Split",
    description: "Stratified split maintaining class distribution",
    icon: Shuffle,
    status: "completed",
    duration: "5s",
    details: [
      "Train: 19,878 images (80%)",
      "Validation: 3,727 images (15%)",
      "Test: 1,242 images (5%)",
      "Stratified by class — distribution verified",
    ],
    metrics: { Train: "19,878", Val: "3,727", Test: "1,242" },
  },
  {
    id: "model-init",
    name: "Model Initialization",
    description: "Load base model and configure for fine-tuning",
    icon: SlidersHorizontal,
    status: "completed",
    duration: "8s",
    details: [
      "Base: YOLOv8-Small (11.2M params)",
      "Pre-trained: COCO 2017",
      "Head replaced: 80 → 12 classes",
      "Freeze: backbone frozen for first 5 epochs",
      "Optimizer: AdamW (lr=0.001, weight_decay=0.0005)",
    ],
    metrics: { Params: "11.2M", "Trainable": "8.1M", "Frozen": "3.1M" },
  },
  {
    id: "training",
    name: "Training Loop",
    description: "Forward pass → Loss → Backward pass → Update weights",
    icon: Brain,
    status: "running",
    duration: "2h 14m (in progress)",
    details: [
      "Epoch: 34 / 80",
      "Batch size: 16 | Grad accum: 2 (effective: 32)",
      "Learning rate: 2.5e-4 (cosine annealing)",
      "Mixed precision: FP16 enabled",
      "EMA: enabled (decay=0.9999)",
      "GPU: A100-40GB | Utilization: 94%",
    ],
    metrics: {
      Epoch: "34/80",
      Loss: "0.0423",
      "mAP@0.5": "91.2%",
      LR: "2.5e-4",
    },
  },
  {
    id: "validation",
    name: "Validation & Checkpointing",
    description: "Evaluate on validation set every N epochs, save best model",
    icon: BarChart3,
    status: "running",
    details: [
      "Validation every 2 epochs",
      "Best mAP@0.5: 91.2% (epoch 32)",
      "Best model saved: best.pt",
      "Last model saved: last.pt",
      "Early stopping: patience=15 (no trigger yet)",
    ],
    metrics: { "Best mAP": "91.2%", "Best Epoch": "32", Checkpoints: "17" },
  },
  {
    id: "evaluation",
    name: "Final Evaluation",
    description: "Run on held-out test set, generate metrics report",
    icon: BarChart3,
    status: "pending",
    details: [
      "Test set: 1,242 images",
      "Metrics: mAP@0.5, mAP@0.5:0.95, precision, recall, F1",
      "Per-class breakdown",
      "Confusion matrix generation",
    ],
  },
  {
    id: "export",
    name: "Model Export & Registration",
    description: "Export to deployment formats and register in model registry",
    icon: Rocket,
    status: "pending",
    details: [
      "Export formats: PyTorch (.pt), ONNX, TensorRT",
      "Quantization: INT8 (optional)",
      "Register as new version in Model Registry",
      "Link to dataset version + training config",
    ],
  },
];

const statusConfig: Record<StepStatus, { color: string; icon: typeof CheckCircle; label: string }> = {
  completed: { color: "text-success", icon: CheckCircle, label: "Completed" },
  running: { color: "text-info", icon: Loader2, label: "Running" },
  pending: { color: "text-text-muted", icon: Clock, label: "Pending" },
  failed: { color: "text-error", icon: AlertTriangle, label: "Failed" },
  skipped: { color: "text-text-disabled", icon: ArrowRight, label: "Skipped" },
};

export function TrainingPipeline() {
  const [expandedStep, setExpandedStep] = useState<string | null>("training");

  // Overall progress
  const completedSteps = pipelineSteps.filter((s) => s.status === "completed").length;
  const totalSteps = pipelineSteps.length;
  const overallProgress = Math.round((completedSteps / totalSteps) * 100);

  return (
    <div className="space-y-4">
      {/* Overall progress */}
      <Card>
        <CardBody>
          <div className="flex items-center gap-4">
            <Brain size={20} className="text-accent" />
            <div className="flex-1">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-semibold text-text-primary">
                  Training Pipeline — run-0041
                </span>
                <span className="text-xs text-text-muted">
                  {completedSteps}/{totalSteps} steps completed
                </span>
              </div>
              <Progress value={overallProgress} size="md" showValue />
            </div>
            <Badge variant="info" dot>In Progress</Badge>
          </div>
        </CardBody>
      </Card>

      {/* Pipeline steps */}
      <div className="relative">
        {pipelineSteps.map((step, i) => {
          const config = statusConfig[step.status];
          const StatusIcon = config.icon;
          const StepIcon = step.icon;
          const isExpanded = expandedStep === step.id;
          const isLast = i === pipelineSteps.length - 1;

          return (
            <div key={step.id} className="relative flex gap-4">
              {/* Vertical connector line */}
              {!isLast && (
                <div
                  className={cn(
                    "absolute left-[19px] top-10 w-0.5",
                    step.status === "completed" ? "bg-success" : "bg-border",
                  )}
                  style={{ height: isExpanded ? "calc(100% - 20px)" : "calc(100% - 20px)" }}
                />
              )}

              {/* Step indicator */}
              <div
                className={cn(
                  "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2",
                  step.status === "completed" && "border-success bg-success-muted",
                  step.status === "running" && "border-info bg-info-muted",
                  step.status === "pending" && "border-border bg-surface-2",
                  step.status === "failed" && "border-error bg-error-muted",
                )}
              >
                {step.status === "running" ? (
                  <Loader2 size={16} className="animate-spin text-info" />
                ) : step.status === "completed" ? (
                  <CheckCircle size={16} className="text-success" />
                ) : (
                  <StepIcon size={16} className={config.color} />
                )}
              </div>

              {/* Step content */}
              <div className={cn("mb-4 flex-1 pb-2", !isLast && "mb-2")}>
                <button
                  onClick={() => setExpandedStep(isExpanded ? null : step.id)}
                  className="flex w-full cursor-pointer items-center justify-between text-left"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-text-primary">
                        {step.name}
                      </span>
                      <Badge
                        variant={
                          step.status === "completed" ? "success"
                            : step.status === "running" ? "info"
                              : step.status === "failed" ? "error"
                                : "default"
                        }
                        size="sm"
                      >
                        {config.label}
                      </Badge>
                      {step.duration && (
                        <span className="text-2xs text-text-muted">{step.duration}</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-text-muted">{step.description}</p>
                  </div>
                  <svg
                    width="16" height="16" viewBox="0 0 16 16"
                    className={cn("text-text-muted transition-transform", isExpanded && "rotate-180")}
                  >
                    <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="mt-3 rounded-card border border-border bg-surface-0 p-4 animate-fade-in">
                    {/* Metrics row */}
                    {step.metrics && (
                      <div className="mb-3 flex flex-wrap gap-3">
                        {Object.entries(step.metrics).map(([k, v]) => (
                          <div key={k} className="rounded-input bg-surface-2 px-3 py-1.5">
                            <span className="text-2xs text-text-muted">{k}: </span>
                            <span className="font-mono text-xs font-semibold text-text-primary">{v}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Detail lines */}
                    <ul className="space-y-1">
                      {step.details.map((detail, j) => (
                        <li key={j} className="flex items-start gap-2 text-xs text-text-secondary">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-text-muted" />
                          <span className="font-mono">{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
