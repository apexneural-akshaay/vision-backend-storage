import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Brain,
  Database,
  SlidersHorizontal,
  Cpu,
  Rocket,
  Check,
  ChevronRight,
  Star,
  Shield,
  Car,
  Users,
  Eye,
  Scan,
  Factory,
  CircuitBoard,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { PageHeader } from "@vision/ui";
import { InfoCard } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody, CardFooter } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Button } from "@vision/ui";
import { Input } from "@vision/ui";
import { Select } from "@vision/ui";

/* ── Wizard Steps ── */

const steps = [
  { key: "base-model", label: "Select Base Model", icon: Brain },
  { key: "project", label: "Name & Configure", icon: Plus },
  { key: "dataset", label: "Select Dataset", icon: Database },
  { key: "training", label: "Training Config", icon: SlidersHorizontal },
  { key: "resources", label: "Resources", icon: Cpu },
  { key: "review", label: "Review & Launch", icon: Rocket },
];

/* ── Base Models ── */

interface BaseModel {
  id: string;
  name: string;
  category: string;
  accuracy: number;
  latency: string;
  size: string;
  backbone: string;
  classes: string[];
  popular: boolean;
}

const baseModels: BaseModel[] = [
  { id: "ppe-detection", name: "PPE Compliance Detection", category: "Safety & Compliance", accuracy: 94.1, latency: "4ms", size: "28 MB", backbone: "YOLOv8-s", classes: ["hardhat", "vest", "gloves", "goggles", "boots"], popular: true },
  { id: "fire-smoke", name: "Fire & Smoke Detection", category: "Safety & Compliance", accuracy: 91.7, latency: "6ms", size: "32 MB", backbone: "EfficientDet-D2", classes: ["fire", "smoke", "spark"], popular: true },
  { id: "face-detection", name: "Face Detection & Recognition", category: "People Analytics", accuracy: 98.2, latency: "5ms", size: "85 MB", backbone: "RetinaFace + ArcFace", classes: ["face", "face-mask", "face-occluded"], popular: true },
  { id: "vehicle-counting", name: "Vehicle Counting & Classification", category: "Traffic & Vehicles", accuracy: 95.3, latency: "5ms", size: "35 MB", backbone: "YOLOv8-s + ByteTrack", classes: ["car", "truck", "bus", "motorcycle", "bicycle", "van"], popular: false },
  { id: "lpr", name: "License Plate Recognition", category: "Traffic & Vehicles", accuracy: 96.8, latency: "8ms", size: "45 MB", backbone: "YOLOv8-s + CRNN", classes: ["plate-region", "plate-text"], popular: true },
  { id: "crowd-density", name: "Crowd Density Estimation", category: "People Analytics", accuracy: 89.5, latency: "12ms", size: "67 MB", backbone: "CSRNet", classes: ["person-head"], popular: false },
  { id: "intrusion", name: "Intrusion & Perimeter Detection", category: "Security", accuracy: 93.6, latency: "6ms", size: "52 MB", backbone: "YOLOv8-m + Zone Engine", classes: ["person", "vehicle", "animal"], popular: false },
  { id: "defect-surface", name: "Surface Defect Detection", category: "Quality Inspection", accuracy: 90.2, latency: "8ms", size: "98 MB", backbone: "ResNet-50 + FPN", classes: ["crack", "corrosion", "scratch", "dent", "delamination"], popular: false },
  { id: "age-gender", name: "Age & Gender Detection", category: "People Analytics", accuracy: 92.4, latency: "3ms", size: "12 MB", backbone: "MobileNetV3", classes: ["child", "teen", "adult", "senior", "male", "female"], popular: true },
  { id: "forklift-safety", name: "Forklift & Heavy Equipment Safety", category: "Safety & Compliance", accuracy: 93.1, latency: "5ms", size: "38 MB", backbone: "YOLOv8-s + Proximity Engine", classes: ["forklift", "person", "zone-violation"], popular: false },
];

const categoryIcons: Record<string, typeof Brain> = {
  "People Analytics": Users,
  "Traffic & Vehicles": Car,
  "Safety & Compliance": Shield,
  "Security": Eye,
  "Quality Inspection": Scan,
  "Operations": Factory,
};

/* ── Datasets ── */

const datasets = [
  { id: "ppe-v6.2", name: "PPE Construction v6.2", samples: 24850, classes: 7, quality: 97.8, status: "active" as const },
  { id: "ppe-v6.1", name: "PPE Construction v6.1", samples: 22100, classes: 7, quality: 96.5, status: "active" as const },
  { id: "fire-v4.1", name: "Fire & Smoke v4.1", samples: 8420, classes: 3, quality: 95.2, status: "active" as const },
  { id: "vehicle-v2.1", name: "Vehicle Count v2.1", samples: 18500, classes: 6, quality: 98.1, status: "active" as const },
  { id: "defect-v2.0", name: "Surface Defect v2.0", samples: 9800, classes: 5, quality: 94.7, status: "active" as const },
  { id: "face-v3.2", name: "Face Recognition v3.2", samples: 35000, classes: 3, quality: 97.1, status: "active" as const },
  { id: "crowd-v1.5", name: "Crowd Density v1.5", samples: 12200, classes: 1, quality: 93.8, status: "draft" as const },
];

/* ── Component ── */

export function NewModelPage() {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [modelSearch, setModelSearch] = useState("");
  const [config, setConfig] = useState({
    projectName: "",
    description: "",
    task: "detection",
    selectedDataset: "",
    lr: "0.001",
    batchSize: "16",
    epochs: "80",
    optimizer: "adamw",
    scheduler: "cosine",
    strategy: "standard",
    gpu: "a100",
    mixedPrecision: true,
  });

  const selectedBaseModel = baseModels.find((m) => m.id === selectedModel);

  const filteredModels = baseModels.filter((m) => {
    if (!modelSearch) return true;
    const q = modelSearch.toLowerCase();
    return m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q) || m.backbone.toLowerCase().includes(q);
  });

  const canProceed = () => {
    switch (activeStep) {
      case 0: return !!selectedModel;
      case 1: return config.projectName.trim().length >= 3;
      case 2: return !!config.selectedDataset;
      default: return true;
    }
  };

  return (
    <div>
      <button
        onClick={() => navigate("/training/models")}
        className="mb-3 flex cursor-pointer items-center gap-1.5 text-xs font-medium text-text-muted transition-colors hover:text-accent"
      >
        <ArrowLeft size={14} />
        Back to My Models
      </button>

      <PageHeader
        title="Create New Model"
        description="Set up a new model project — select base, configure training, and launch"
        icon={<Plus size={22} className="text-accent" />}
      />

      <div className="mt-6 flex gap-6">
        {/* LEFT: Step navigator */}
        <div className="w-56 shrink-0">
          <nav className="sticky top-32 space-y-1">
            {steps.map((step, i) => {
              const StepIcon = step.icon;
              return (
                <button
                  key={step.key}
                  onClick={() => i <= activeStep && setActiveStep(i)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-3 rounded-button px-3 py-2.5 text-sm transition-colors",
                    activeStep === i
                      ? "bg-accent-muted text-accent font-medium"
                      : i < activeStep
                        ? "text-success cursor-pointer"
                        : "text-text-muted cursor-default",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-2xs font-bold",
                      activeStep === i
                        ? "bg-accent text-white"
                        : i < activeStep
                          ? "bg-success text-white"
                          : "bg-surface-3 text-text-muted",
                    )}
                  >
                    {i < activeStep ? <Check size={12} /> : i + 1}
                  </span>
                  {step.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* CENTER: Step content */}
        <div className="flex-1">
          {/* Step 0: Select Base Model */}
          {activeStep === 0 && (
            <div className="space-y-4">
              <InfoCard variant="onboarding" title="Choose Your Foundation" compact>
                Select a pre-trained base model to fine-tune on your data. The base model determines the architecture, speed, and capability of your model.
              </InfoCard>

              <Input
                placeholder="Search models by name, category, or architecture..."
                inputSize="sm"
                value={modelSearch}
                onChange={(e) => setModelSearch(e.target.value)}
                className="mb-4"
              />

              <div className="grid gap-3 sm:grid-cols-2">
                {filteredModels.map((model) => {
                  const CatIcon = categoryIcons[model.category] ?? CircuitBoard;
                  const isSelected = selectedModel === model.id;
                  return (
                    <div
                      key={model.id}
                      onClick={() => setSelectedModel(model.id)}
                      className={cn(
                        "cursor-pointer rounded-xl border-2 bg-surface-1 p-4 transition-all",
                        isSelected
                          ? "border-accent ring-2 ring-accent/20 bg-accent-muted/30"
                          : "border-border hover:border-accent/40",
                      )}
                    >
                      <div className="mb-2 flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface-2">
                          <CatIcon size={14} className="text-accent" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-semibold text-text-primary truncate">{model.name}</p>
                            {model.popular && <Star size={10} className="fill-accent text-accent shrink-0" />}
                          </div>
                          <p className="text-2xs text-text-muted">{model.category}</p>
                        </div>
                        {isSelected && (
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-accent">
                            <Check size={12} className="text-white" />
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-2 mb-2">
                        <div className="rounded bg-surface-2 px-2 py-1 text-center">
                          <p className="text-2xs text-text-muted">Accuracy</p>
                          <p className={cn("font-mono text-xs font-bold", model.accuracy >= 95 ? "text-success" : model.accuracy >= 90 ? "text-accent" : "text-warning")}>{model.accuracy}%</p>
                        </div>
                        <div className="rounded bg-surface-2 px-2 py-1 text-center">
                          <p className="text-2xs text-text-muted">Latency</p>
                          <p className="font-mono text-xs font-bold text-text-primary">{model.latency}</p>
                        </div>
                        <div className="rounded bg-surface-2 px-2 py-1 text-center">
                          <p className="text-2xs text-text-muted">Size</p>
                          <p className="font-mono text-xs font-bold text-text-primary">{model.size}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {model.classes.slice(0, 4).map((cls) => (
                          <Badge key={cls} variant="default" size="sm">{cls}</Badge>
                        ))}
                        {model.classes.length > 4 && (
                          <Badge variant="default" size="sm">+{model.classes.length - 4}</Badge>
                        )}
                      </div>
                      <p className="mt-1.5 text-2xs text-text-muted">{model.backbone}</p>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end pt-2">
                <Button size="sm" rightIcon={<ChevronRight size={14} />} onClick={() => setActiveStep(1)} disabled={!canProceed()}>
                  Next: Name & Configure
                </Button>
              </div>
            </div>
          )}

          {/* Step 1: Name & Configure */}
          {activeStep === 1 && (
            <Card>
              <CardHeader><CardTitle>Name Your Model Project</CardTitle></CardHeader>
              <CardBody className="space-y-4">
                {selectedBaseModel && (
                  <div className="flex items-center gap-3 rounded-input bg-surface-2 p-3">
                    <Brain size={16} className="text-accent shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-text-primary">Base: {selectedBaseModel.name}</p>
                      <p className="text-2xs text-text-muted">{selectedBaseModel.backbone} &middot; {selectedBaseModel.accuracy}% accuracy</p>
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-text-secondary">Project Name *</label>
                  <Input
                    value={config.projectName}
                    onChange={(e) => setConfig({ ...config, projectName: e.target.value })}
                    placeholder="e.g., PPE-Warehouse-Mumbai, Fire-Detection-v2..."
                    inputSize="sm"
                  />
                  <p className="mt-1 text-2xs text-text-muted">A descriptive name for this model project. Min 3 characters.</p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-text-secondary">Description (optional)</label>
                  <Input
                    value={config.description}
                    onChange={(e) => setConfig({ ...config, description: e.target.value })}
                    placeholder="What is this model for? Where will it be deployed?"
                    inputSize="sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-text-secondary">Task Type</label>
                  <Select
                    value={config.task}
                    onChange={(v) => setConfig({ ...config, task: v })}
                    options={[
                      { value: "detection", label: "Object Detection" },
                      { value: "segmentation", label: "Instance Segmentation" },
                      { value: "classification", label: "Classification" },
                    ]}
                  />
                </div>
              </CardBody>
              <CardFooter className="justify-between">
                <Button variant="ghost" size="sm" onClick={() => setActiveStep(0)}>Back</Button>
                <Button size="sm" rightIcon={<ChevronRight size={14} />} onClick={() => setActiveStep(2)} disabled={!canProceed()}>Next: Select Dataset</Button>
              </CardFooter>
            </Card>
          )}

          {/* Step 2: Select Dataset */}
          {activeStep === 2 && (
            <div className="space-y-4">
              <InfoCard variant="tip" title="Dataset Selection" compact>
                Choose a dataset that matches your model's target classes. Higher quality scores mean cleaner labels and better training outcomes.
              </InfoCard>

              <div className="space-y-2">
                {datasets.map((ds) => {
                  const isSelected = config.selectedDataset === ds.id;
                  return (
                    <div
                      key={ds.id}
                      onClick={() => setConfig({ ...config, selectedDataset: ds.id })}
                      className={cn(
                        "cursor-pointer rounded-xl border-2 bg-surface-1 p-4 transition-all",
                        isSelected
                          ? "border-accent ring-2 ring-accent/20"
                          : "border-border hover:border-accent/40",
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {isSelected && (
                            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-accent">
                              <Check size={12} className="text-white" />
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-semibold text-text-primary">{ds.name}</p>
                            <p className="text-2xs text-text-muted">{ds.samples.toLocaleString()} samples &middot; {ds.classes} classes</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="text-2xs text-text-muted">Quality</p>
                            <p className={cn("font-mono text-xs font-bold", ds.quality >= 97 ? "text-success" : ds.quality >= 95 ? "text-accent" : "text-warning")}>{ds.quality}%</p>
                          </div>
                          <Badge variant={ds.status === "active" ? "success" : "default"} size="sm">{ds.status}</Badge>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between pt-2">
                <Button variant="ghost" size="sm" onClick={() => setActiveStep(1)}>Back</Button>
                <Button size="sm" rightIcon={<ChevronRight size={14} />} onClick={() => setActiveStep(3)} disabled={!canProceed()}>Next: Training Config</Button>
              </div>
            </div>
          )}

          {/* Step 3: Training Configuration */}
          {activeStep === 3 && (
            <Card>
              <CardHeader><CardTitle>Training Configuration</CardTitle></CardHeader>
              <CardBody>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-secondary">Learning Rate</label>
                    <Input value={config.lr} onChange={(e) => setConfig({ ...config, lr: e.target.value })} inputSize="sm" />
                    <p className="mt-0.5 text-2xs text-text-muted">Recommended: 0.001–0.01</p>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-secondary">Batch Size</label>
                    <Select value={config.batchSize} onChange={(v) => setConfig({ ...config, batchSize: v })} options={[
                      { value: "8", label: "8" }, { value: "16", label: "16" }, { value: "32", label: "32" }, { value: "64", label: "64" },
                    ]} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-secondary">Epochs</label>
                    <Input value={config.epochs} onChange={(e) => setConfig({ ...config, epochs: e.target.value })} inputSize="sm" />
                    <p className="mt-0.5 text-2xs text-text-muted">Recommended: 50–300</p>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-secondary">Optimizer</label>
                    <Select value={config.optimizer} onChange={(v) => setConfig({ ...config, optimizer: v })} options={[
                      { value: "adamw", label: "AdamW" }, { value: "adam", label: "Adam" }, { value: "sgd", label: "SGD" },
                    ]} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-secondary">LR Scheduler</label>
                    <Select value={config.scheduler} onChange={(v) => setConfig({ ...config, scheduler: v })} options={[
                      { value: "cosine", label: "Cosine Annealing" }, { value: "step", label: "Step Decay" }, { value: "linear", label: "Linear Warmup" },
                    ]} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-secondary">Training Strategy</label>
                    <Select value={config.strategy} onChange={(v) => setConfig({ ...config, strategy: v })} options={[
                      { value: "standard", label: "Standard Training" }, { value: "bayesian", label: "Bayesian Optimization" }, { value: "auto", label: "Auto (platform decides)" },
                    ]} />
                  </div>
                  <div className="col-span-2">
                    <label className="mb-1 block text-xs font-medium text-text-secondary">Mixed Precision</label>
                    <button
                      onClick={() => setConfig({ ...config, mixedPrecision: !config.mixedPrecision })}
                      className={cn(
                        "flex h-8 items-center gap-2 rounded-button border px-3 text-xs font-medium transition-colors",
                        config.mixedPrecision ? "border-accent bg-accent-muted text-accent" : "border-border bg-surface-2 text-text-muted",
                      )}
                    >
                      {config.mixedPrecision ? "FP16 Enabled (Recommended)" : "FP32 Only"}
                    </button>
                  </div>
                </div>
              </CardBody>
              <CardFooter className="justify-between">
                <Button variant="ghost" size="sm" onClick={() => setActiveStep(2)}>Back</Button>
                <Button size="sm" rightIcon={<ChevronRight size={14} />} onClick={() => setActiveStep(4)}>Next: Resources</Button>
              </CardFooter>
            </Card>
          )}

          {/* Step 4: Resources */}
          {activeStep === 4 && (
            <Card>
              <CardHeader><CardTitle>GPU Resources</CardTitle></CardHeader>
              <CardBody className="space-y-4">
                <Select value={config.gpu} onChange={(v) => setConfig({ ...config, gpu: v })} options={[
                  { value: "t4", label: "NVIDIA T4 (16 GB) — $0.35/hr" },
                  { value: "a10g", label: "NVIDIA A10G (24 GB) — $1.00/hr" },
                  { value: "a100", label: "NVIDIA A100 (40 GB) — $3.00/hr" },
                  { value: "a100-80", label: "NVIDIA A100 (80 GB) — $5.00/hr" },
                ]} />
                <div className="rounded-input bg-surface-2 p-4">
                  <p className="text-xs font-semibold uppercase text-text-muted">Estimated Cost</p>
                  <p className="mt-1 text-xl font-bold text-text-primary">
                    ${config.gpu === "t4" ? "2.80 – 5.60" : config.gpu === "a10g" ? "8.00 – 16.00" : config.gpu === "a100" ? "24.00 – 48.00" : "40.00 – 80.00"}
                  </p>
                  <p className="text-xs text-text-muted">~{config.epochs} epochs on {config.gpu.toUpperCase()}</p>
                </div>
              </CardBody>
              <CardFooter className="justify-between">
                <Button variant="ghost" size="sm" onClick={() => setActiveStep(3)}>Back</Button>
                <Button size="sm" rightIcon={<ChevronRight size={14} />} onClick={() => setActiveStep(5)}>Next: Review</Button>
              </CardFooter>
            </Card>
          )}

          {/* Step 5: Review & Launch */}
          {activeStep === 5 && (
            <Card>
              <CardHeader><CardTitle>Review & Launch</CardTitle></CardHeader>
              <CardBody>
                <div className="space-y-3">
                  {[
                    ["Project Name", config.projectName || "(unnamed)"],
                    ["Base Model", selectedBaseModel?.name ?? "-"],
                    ["Architecture", selectedBaseModel?.backbone ?? "-"],
                    ["Task", config.task === "detection" ? "Object Detection" : config.task === "segmentation" ? "Instance Segmentation" : "Classification"],
                    ["Dataset", datasets.find((d) => d.id === config.selectedDataset)?.name ?? "-"],
                    ["Learning Rate", config.lr],
                    ["Batch Size", config.batchSize],
                    ["Epochs", config.epochs],
                    ["Optimizer", config.optimizer.toUpperCase()],
                    ["Scheduler", config.scheduler],
                    ["Strategy", config.strategy],
                    ["GPU", config.gpu.toUpperCase()],
                    ["Mixed Precision", config.mixedPrecision ? "FP16" : "FP32"],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between border-b border-border pb-2 last:border-0">
                      <span className="text-sm text-text-muted">{label}</span>
                      <span className="text-sm font-medium text-text-primary">{value}</span>
                    </div>
                  ))}
                </div>
              </CardBody>
              <CardFooter className="justify-between">
                <Button variant="ghost" size="sm" onClick={() => setActiveStep(4)}>Back</Button>
                <Button size="sm" leftIcon={<Rocket size={14} />} onClick={() => navigate("/training/models")}>
                  Create Model & Launch Training
                </Button>
              </CardFooter>
            </Card>
          )}
        </div>

        {/* RIGHT: Sticky summary */}
        <div className="hidden w-60 shrink-0 xl:block">
          <Card className="sticky top-32">
            <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
            <CardBody className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-text-muted">Base Model</span><span className="font-medium text-text-primary truncate max-w-[120px]">{selectedBaseModel?.name ?? "—"}</span></div>
              <div className="flex justify-between"><span className="text-text-muted">Project</span><span className="font-medium text-text-primary truncate max-w-[120px]">{config.projectName || "—"}</span></div>
              <div className="flex justify-between"><span className="text-text-muted">Dataset</span><span className="font-medium text-text-primary">{config.selectedDataset || "—"}</span></div>
              <div className="flex justify-between"><span className="text-text-muted">Epochs</span><span className="font-mono text-text-primary">{config.epochs}</span></div>
              <div className="flex justify-between"><span className="text-text-muted">LR</span><span className="font-mono text-text-primary">{config.lr}</span></div>
              <div className="flex justify-between"><span className="text-text-muted">GPU</span><Badge variant="default" size="sm">{config.gpu}</Badge></div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
