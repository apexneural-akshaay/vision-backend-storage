import { useState } from "react";
import {
  Sparkles,
  Loader2,
  Check,
  X,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Progress } from "@vision/ui";
import { Select } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody, CardFooter } from "@vision/ui";
import type { BoundingBox } from "./annotation-canvas";

interface AiPrediction {
  id: string;
  frameId: string;
  boxes: BoundingBox[];
  status: "pending" | "accepted" | "rejected" | "modified";
}

const modelOptions = [
  { value: "yolov8-ppe-v2", label: "YOLOv8-PPE-v2 (Production)" },
  { value: "yolov8-ppe-v3", label: "YOLOv8-PPE-v3 (Training)" },
  { value: "efficientdet-fire", label: "EfficientDet-Fire-v1" },
  { value: "resnet50-defect", label: "ResNet50-Defect-v1" },
];

const confidenceOptions = [
  { value: "0.3", label: "0.30 — Include low-confidence" },
  { value: "0.5", label: "0.50 — Balanced" },
  { value: "0.7", label: "0.70 — High confidence only" },
  { value: "0.9", label: "0.90 — Very strict" },
];

// Mock predictions for batch
const mockPredictions: AiPrediction[] = [
  {
    id: "ai-1",
    frameId: "frame_04821.jpg",
    boxes: [
      { id: "ab-1", x: 120, y: 80, w: 200, h: 280, classLabel: "person", confidence: 0.96, source: "ai" },
      { id: "ab-2", x: 140, y: 85, w: 80, h: 60, classLabel: "hardhat", confidence: 0.91, source: "ai" },
      { id: "ab-3", x: 130, y: 150, w: 120, h: 140, classLabel: "vest", confidence: 0.87, source: "ai" },
    ],
    status: "pending",
  },
  {
    id: "ai-2",
    frameId: "frame_04822.jpg",
    boxes: [
      { id: "ab-4", x: 300, y: 100, w: 180, h: 260, classLabel: "person", confidence: 0.94, source: "ai" },
      { id: "ab-5", x: 310, y: 105, w: 70, h: 55, classLabel: "no_hardhat", confidence: 0.72, source: "ai" },
    ],
    status: "pending",
  },
  {
    id: "ai-3",
    frameId: "frame_04823.jpg",
    boxes: [
      { id: "ab-6", x: 50, y: 200, w: 400, h: 250, classLabel: "vehicle", confidence: 0.98, source: "ai" },
      { id: "ab-7", x: 500, y: 150, w: 180, h: 270, classLabel: "person", confidence: 0.89, source: "ai" },
      { id: "ab-8", x: 510, y: 155, w: 70, h: 50, classLabel: "hardhat", confidence: 0.84, source: "ai" },
      { id: "ab-9", x: 505, y: 220, w: 100, h: 120, classLabel: "vest", confidence: 0.78, source: "ai" },
    ],
    status: "pending",
  },
  {
    id: "ai-4",
    frameId: "frame_04824.jpg",
    boxes: [
      { id: "ab-10", x: 200, y: 300, w: 350, h: 200, classLabel: "forklift", confidence: 0.93, source: "ai" },
    ],
    status: "pending",
  },
  {
    id: "ai-5",
    frameId: "frame_04825.jpg",
    boxes: [
      { id: "ab-11", x: 100, y: 50, w: 600, h: 400, classLabel: "smoke", confidence: 0.58, source: "ai" },
    ],
    status: "pending",
  },
];

export function AiLabelingPanel() {
  const [model, setModel] = useState("yolov8-ppe-v2");
  const [minConfidence, setMinConfidence] = useState("0.5");
  const [isRunning, setIsRunning] = useState(false);
  const [predictions, setPredictions] = useState<AiPrediction[]>([]);
  const [batchProgress, setBatchProgress] = useState(0);

  const handleRunInference = () => {
    setIsRunning(true);
    setBatchProgress(0);
    setPredictions([]);

    // Simulate batch inference
    const total = mockPredictions.length;
    let loaded = 0;
    const interval = setInterval(() => {
      loaded++;
      setBatchProgress(Math.round((loaded / total) * 100));
      setPredictions((prev) => [...prev, mockPredictions[loaded - 1]]);
      if (loaded >= total) {
        clearInterval(interval);
        setIsRunning(false);
      }
    }, 600);
  };

  const handleAction = (id: string, action: "accepted" | "rejected") => {
    setPredictions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: action } : p)),
    );
  };

  const handleAcceptAll = () => {
    setPredictions((prev) =>
      prev.map((p) => (p.status === "pending" ? { ...p, status: "accepted" } : p)),
    );
  };

  const pendingCount = predictions.filter((p) => p.status === "pending").length;
  const acceptedCount = predictions.filter((p) => p.status === "accepted").length;
  const rejectedCount = predictions.filter((p) => p.status === "rejected").length;
  const totalBoxes = predictions.reduce((s, p) => s + p.boxes.length, 0);

  return (
    <div className="space-y-4">
      {/* Config */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-accent" />
            <CardTitle>AI-Assisted Labeling</CardTitle>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-muted">
                Model
              </label>
              <Select value={model} onChange={setModel} options={modelOptions} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-muted">
                Min Confidence
              </label>
              <Select
                value={minConfidence}
                onChange={setMinConfidence}
                options={confidenceOptions}
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={handleRunInference}
                isLoading={isRunning}
                leftIcon={<Sparkles size={14} />}
                className="w-full"
              >
                {isRunning ? "Running Inference..." : "Run AI Labeling"}
              </Button>
            </div>
          </div>

          {isRunning && (
            <div className="mt-4">
              <Progress
                value={batchProgress}
                label="Processing frames..."
                showValue
                size="md"
              />
            </div>
          )}
        </CardBody>
      </Card>

      {/* Results */}
      {predictions.length > 0 && (
        <>
          {/* Stats bar */}
          <div className="flex items-center gap-4 rounded-card border border-border bg-surface-1 px-5 py-3">
            <span className="text-sm font-medium text-text-primary">
              {predictions.length} frames processed
            </span>
            <Badge variant="default" size="sm">{totalBoxes} boxes</Badge>
            <Badge variant="info" size="sm" dot>{pendingCount} pending</Badge>
            <Badge variant="success" size="sm" dot>{acceptedCount} accepted</Badge>
            <Badge variant="error" size="sm" dot>{rejectedCount} rejected</Badge>
            <div className="ml-auto flex gap-2">
              <Button
                variant="success"
                size="sm"
                leftIcon={<CheckCircle size={14} />}
                onClick={handleAcceptAll}
                disabled={pendingCount === 0}
              >
                Accept All Pending
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RefreshCw size={14} />}
                onClick={handleRunInference}
              >
                Re-run
              </Button>
            </div>
          </div>

          {/* Prediction cards */}
          <div className="space-y-3">
            {predictions.map((pred) => (
              <div
                key={pred.id}
                className={cn(
                  "rounded-card border p-4 transition-all",
                  pred.status === "accepted" && "border-success-border bg-success-muted",
                  pred.status === "rejected" && "border-error-border bg-error-muted",
                  pred.status === "pending" && "border-border bg-surface-1",
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* Mini preview */}
                    <div className="flex h-16 w-24 items-center justify-center rounded-input bg-surface-0 text-2xs text-text-disabled">
                      {pred.frameId}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-medium text-text-primary">
                          {pred.frameId}
                        </span>
                        <Badge variant="default" size="sm">
                          {pred.boxes.length} detections
                        </Badge>
                        {pred.status !== "pending" && (
                          <Badge
                            variant={pred.status === "accepted" ? "success" : "error"}
                            size="sm"
                            dot
                          >
                            {pred.status}
                          </Badge>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {pred.boxes.map((box) => (
                          <span
                            key={box.id}
                            className="inline-flex items-center gap-1 rounded-badge bg-surface-2 px-1.5 py-0.5 text-2xs"
                          >
                            <span className="font-medium text-text-secondary">
                              {box.classLabel}
                            </span>
                            <span
                              className={cn(
                                "font-mono",
                                (box.confidence ?? 0) >= 0.8
                                  ? "text-success"
                                  : (box.confidence ?? 0) >= 0.6
                                    ? "text-warning"
                                    : "text-error",
                              )}
                            >
                              {((box.confidence ?? 0) * 100).toFixed(0)}%
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  {pred.status === "pending" && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="success"
                        size="sm"
                        leftIcon={<Check size={14} />}
                        onClick={() => handleAction(pred.id, "accepted")}
                      >
                        Accept
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        leftIcon={<X size={14} />}
                        onClick={() => handleAction(pred.id, "rejected")}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
