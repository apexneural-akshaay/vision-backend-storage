import { useState } from "react";
import {
  Package,
  Rocket,
  Check,
  AlertTriangle,
  Database,
  Tags,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Select } from "@vision/ui";
import { Input } from "@vision/ui";
import { Progress } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody, CardFooter } from "@vision/ui";

/* ── Labeled batches ready for training ── */
interface LabeledBatch {
  id: string;
  name: string;
  source: string;
  frames: number;
  annotations: number;
  aiLabeled: number;
  manualLabeled: number;
  classes: string[];
  createdAt: string;
  status: "ready" | "incomplete" | "pushed";
}

const batches: LabeledBatch[] = [
  {
    id: "batch-1",
    name: "PPE Warehouse Entrance — Apr 3 AM",
    source: "Warehouse Entrance A",
    frames: 24,
    annotations: 87,
    aiLabeled: 62,
    manualLabeled: 25,
    classes: ["person", "hardhat", "no_hardhat", "vest", "no_vest"],
    createdAt: "2026-04-03 11:45",
    status: "ready",
  },
  {
    id: "batch-2",
    name: "Fire Detection — Exit Corridor",
    source: "Fire Exit Corridor",
    frames: 18,
    annotations: 34,
    aiLabeled: 34,
    manualLabeled: 0,
    classes: ["fire", "smoke", "person"],
    createdAt: "2026-04-03 10:20",
    status: "ready",
  },
  {
    id: "batch-3",
    name: "Defect Scan — Assembly Line",
    source: "Assembly Line B2",
    frames: 42,
    annotations: 15,
    aiLabeled: 8,
    manualLabeled: 7,
    classes: ["crack"],
    createdAt: "2026-04-03 09:05",
    status: "incomplete",
  },
  {
    id: "batch-4",
    name: "Vehicle Count — Parking",
    source: "Parking Lot West",
    frames: 30,
    annotations: 112,
    aiLabeled: 112,
    manualLabeled: 0,
    classes: ["vehicle", "person"],
    createdAt: "2026-04-02 16:30",
    status: "pushed",
  },
];

const targetDatasets = [
  { value: "ppe-v6.2", label: "ppe-construction-v6.2 (active)" },
  { value: "fire-v4.1", label: "fire-smoke-v4.1 (active)" },
  { value: "defect-v2.0", label: "surface-defect-v2.0 (active)" },
  { value: "vehicle-v2.1", label: "vehicle-count-v2.1 (active)" },
  { value: "new", label: "+ Create new dataset version" },
];

const trainingConfigs = [
  { value: "ppe-finetune", label: "PPE Fine-tune (YOLOv8-s, LR=0.001)" },
  { value: "fire-finetune", label: "Fire Detection (EfficientDet, LR=0.0005)" },
  { value: "defect-finetune", label: "Defect Detection (ResNet50, LR=0.001)" },
  { value: "custom", label: "Custom config..." },
];

export function BatchBuilder() {
  const [batchList, setBatchList] = useState(batches);
  const [selectedBatches, setSelectedBatches] = useState<Set<string>>(new Set());
  const [targetDataset, setTargetDataset] = useState("ppe-v6.2");
  const [trainingConfig, setTrainingConfig] = useState("ppe-finetune");
  const [pushing, setPushing] = useState(false);
  const [pushComplete, setPushComplete] = useState(false);

  const toggleBatch = (id: string) => {
    setSelectedBatches((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectedReady = batchList.filter(
    (b) => selectedBatches.has(b.id) && b.status === "ready",
  );
  const totalFrames = selectedReady.reduce((s, b) => s + b.frames, 0);
  const totalAnnotations = selectedReady.reduce((s, b) => s + b.annotations, 0);

  const handlePush = () => {
    setPushing(true);
    setPushComplete(false);
    setTimeout(() => {
      setBatchList((prev) =>
        prev.map((b) =>
          selectedBatches.has(b.id) && b.status === "ready"
            ? { ...b, status: "pushed" as const }
            : b,
        ),
      );
      setPushing(false);
      setPushComplete(true);
      setSelectedBatches(new Set());
    }, 2000);
  };

  return (
    <div className="space-y-4">
      {/* Pipeline config */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Rocket size={18} className="text-accent" />
            <CardTitle>Push to Training Pipeline</CardTitle>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-muted">
                Target Dataset
              </label>
              <Select
                value={targetDataset}
                onChange={setTargetDataset}
                options={targetDatasets}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-muted">
                Training Config
              </label>
              <Select
                value={trainingConfig}
                onChange={setTrainingConfig}
                options={trainingConfigs}
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={handlePush}
                isLoading={pushing}
                disabled={selectedReady.length === 0}
                leftIcon={<Rocket size={14} />}
                className="w-full"
              >
                {pushing
                  ? "Pushing..."
                  : `Push ${selectedReady.length} Batch${selectedReady.length !== 1 ? "es" : ""} to Training`}
              </Button>
            </div>
          </div>

          {/* Summary of what will be pushed */}
          {selectedReady.length > 0 && (
            <div className="mt-4 flex items-center gap-6 rounded-input border border-border bg-surface-0 p-3">
              <div className="flex items-center gap-2 text-sm">
                <Package size={14} className="text-text-muted" />
                <span className="text-text-secondary">
                  <strong className="text-text-primary">{selectedReady.length}</strong> batches
                </span>
              </div>
              <ArrowRight size={14} className="text-text-disabled" />
              <div className="flex items-center gap-2 text-sm">
                <span className="text-text-secondary">
                  <strong className="text-text-primary">{totalFrames}</strong> frames
                </span>
              </div>
              <ArrowRight size={14} className="text-text-disabled" />
              <div className="flex items-center gap-2 text-sm">
                <Tags size={14} className="text-text-muted" />
                <span className="text-text-secondary">
                  <strong className="text-text-primary">{totalAnnotations}</strong> annotations
                </span>
              </div>
              <ArrowRight size={14} className="text-text-disabled" />
              <div className="flex items-center gap-2 text-sm">
                <Database size={14} className="text-text-muted" />
                <span className="font-medium text-accent">
                  {targetDatasets.find((d) => d.value === targetDataset)?.label.split(" ")[0]}
                </span>
              </div>
            </div>
          )}

          {pushComplete && (
            <div className="mt-3 flex items-center gap-2 rounded-input bg-success-muted p-3 text-sm text-success">
              <Check size={16} />
              <span>
                Batches pushed to dataset and training job queued.{" "}
                <a href="/training" className="font-medium underline">
                  View training runs →
                </a>
              </span>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Batch list */}
      <div className="space-y-3">
        {batchList.map((batch) => {
          const isSelected = selectedBatches.has(batch.id);
          const completionPct = batch.status === "incomplete"
            ? Math.round((batch.annotations / (batch.frames * 3)) * 100)
            : 100;

          return (
            <div
              key={batch.id}
              onClick={() => batch.status !== "pushed" && toggleBatch(batch.id)}
              className={cn(
                "rounded-card border p-4 transition-all",
                batch.status === "pushed"
                  ? "cursor-default border-success-border bg-success-muted opacity-60"
                  : isSelected
                    ? "cursor-pointer border-accent ring-2 ring-accent/20"
                    : "cursor-pointer border-border bg-surface-1 hover:border-border-emphasis",
              )}
            >
              <div className="flex items-center gap-4">
                {/* Checkbox */}
                <div
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors",
                    isSelected
                      ? "border-accent bg-accent text-white"
                      : batch.status === "pushed"
                        ? "border-success bg-success text-white"
                        : "border-border-emphasis bg-surface-0",
                  )}
                >
                  {(isSelected || batch.status === "pushed") && <Check size={12} />}
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-text-primary">
                      {batch.name}
                    </span>
                    <Badge
                      variant={
                        batch.status === "ready"
                          ? "success"
                          : batch.status === "pushed"
                            ? "default"
                            : "warning"
                      }
                      size="sm"
                      dot
                    >
                      {batch.status}
                    </Badge>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-text-muted">
                    <span>Source: {batch.source}</span>
                    <span>{batch.frames} frames</span>
                    <span>{batch.annotations} annotations</span>
                    <span>AI: {batch.aiLabeled} · Manual: {batch.manualLabeled}</span>
                    <span>{batch.createdAt}</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {batch.classes.map((cls) => (
                      <Badge key={cls} variant="default" size="sm">
                        {cls}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Completion */}
                <div className="w-28 shrink-0">
                  {batch.status === "incomplete" ? (
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={14} className="text-warning" />
                      <Progress value={completionPct} size="sm" color="var(--warning)" />
                    </div>
                  ) : batch.status === "pushed" ? (
                    <span className="flex items-center gap-1 text-xs text-success">
                      <Check size={14} /> Pushed
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-success">
                      <Check size={14} /> Ready
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
