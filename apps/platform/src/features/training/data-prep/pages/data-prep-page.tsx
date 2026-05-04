import { useState } from "react";
import {
  PenTool,
  Sparkles,
  Upload,
  FolderOpen,
  Tags,
  ImageIcon,
  Video,
  Package,
  Rocket,
  ArrowRight,
  Eraser,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { PageHeader } from "@vision/ui";
import { MetricCard } from "@vision/ui";
import { Tabs } from "@vision/ui";
import { Button } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Card, CardBody } from "@vision/ui";
import { Progress } from "@vision/ui";
import {
  AnnotationCanvas,
  type AnnotationFrame,
  type BoundingBox,
} from "../components/annotation-canvas";
import { AiLabelingPanel } from "../components/ai-labeling-panel";
import {
  StreamFrameSelector,
  type ExtractedFrame,
} from "../components/stream-frame-selector";
import { DataCleaning } from "../components/data-cleaning";
import { BatchBuilder } from "../components/batch-builder";

/* ── Mock frames for manual labeling ── */
const initialFrames: AnnotationFrame[] = [
  {
    id: "f1",
    filename: "warehouse_entrance_a_01000.jpg",
    width: 1920,
    height: 1080,
    boxes: [
      { id: "b1", x: 320, y: 180, w: 180, h: 350, classLabel: "person", confidence: 0.96, source: "ai" },
      { id: "b2", x: 345, y: 185, w: 75, h: 55, classLabel: "hardhat", confidence: 0.91, source: "ai" },
      { id: "b3", x: 330, y: 290, w: 110, h: 160, classLabel: "vest", confidence: 0.87, source: "ai" },
    ],
  },
  {
    id: "f2",
    filename: "warehouse_entrance_a_01005.jpg",
    width: 1920,
    height: 1080,
    boxes: [
      { id: "b6", x: 600, y: 400, w: 500, h: 300, classLabel: "vehicle", confidence: 0.98, source: "ai" },
    ],
  },
  {
    id: "f3",
    filename: "loading_dock_north_01010.jpg",
    width: 1920,
    height: 1080,
    boxes: [],
  },
];

/* ── Labeling job stats ── */
const jobs = [
  { name: "PPE Batch 42 — Warehouse Entrance", frames: 520, labeled: 312, status: "in-progress" as const },
  { name: "Fire/Smoke Batch 18 — Exit Corridor", frames: 180, labeled: 180, status: "completed" as const },
  { name: "Defect Batch 7 — Assembly Line", frames: 340, labeled: 48, status: "in-progress" as const },
  { name: "Vehicle Batch 21 — Parking Lot", frames: 200, labeled: 0, status: "queued" as const },
];

export function DataPrepPage() {
  const [frameIndex, setFrameIndex] = useState(0);
  const [frames, setFrames] = useState<AnnotationFrame[]>(initialFrames);
  const [ingestedFromStream, setIngestedFromStream] = useState(0);

  const currentFrame = frames[frameIndex];

  const handleBoxesChange = (boxes: BoundingBox[]) => {
    setFrames((prev) =>
      prev.map((f, i) => (i === frameIndex ? { ...f, boxes } : f)),
    );
  };

  const handleFramesFromStream = (extracted: ExtractedFrame[]) => {
    // Convert extracted frames to annotation frames
    const newFrames: AnnotationFrame[] = extracted.map((ef) => ({
      id: ef.id,
      filename: ef.filename,
      width: 1920,
      height: 1080,
      boxes: [],
    }));
    setFrames((prev) => [...prev, ...newFrames]);
    setIngestedFromStream((prev) => prev + extracted.length);
  };

  const totalBoxes = frames.reduce((s, f) => s + f.boxes.length, 0);
  const aiBoxes = frames.reduce(
    (s, f) => s + f.boxes.filter((b) => b.source === "ai").length,
    0,
  );
  const manualBoxes = totalBoxes - aiBoxes;
  const labeledFrames = frames.filter((f) => f.boxes.length > 0).length;

  return (
    <div>
      <PageHeader
        title="Data Preparation"
        description="Stream → Select → Label → Batch → Train"
        icon={<PenTool size={22} className="text-accent" />}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" leftIcon={<Upload size={14} />}>
              Import Frames
            </Button>
            <Button variant="secondary" size="sm" leftIcon={<FolderOpen size={14} />}>
              Open Dataset
            </Button>
          </div>
        }
      />

      {/* Flow indicator */}
      <div className="mb-6 flex items-center gap-2 rounded-card border border-border bg-surface-1 px-5 py-3">
        {[
          { icon: Video, label: "Select from Stream", active: true },
          { icon: PenTool, label: "Label (Manual + AI)", active: true },
          { icon: Package, label: "Create Batch", active: true },
          { icon: Rocket, label: "Push to Training", active: true },
        ].map((step, i) => (
          <div key={step.label} className="flex items-center gap-2">
            {i > 0 && <ArrowRight size={14} className="text-text-disabled" />}
            <div
              className={cn(
                "flex items-center gap-1.5 rounded-badge px-2.5 py-1 text-xs font-medium",
                step.active
                  ? "bg-accent-muted text-accent"
                  : "bg-surface-2 text-text-muted",
              )}
            >
              <step.icon size={12} />
              {step.label}
            </div>
          </div>
        ))}
      </div>

      {/* Metrics */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-6">
        <MetricCard label="Total Frames" value={frames.length} icon={ImageIcon} />
        <MetricCard label="Labeled" value={labeledFrames} icon={Tags} />
        <MetricCard label="Annotations" value={totalBoxes} />
        <MetricCard label="AI Labels" value={aiBoxes} icon={Sparkles} iconColor="var(--accent)" />
        <MetricCard label="Manual Labels" value={manualBoxes} icon={PenTool} />
        <MetricCard label="From Streams" value={ingestedFromStream} icon={Video} />
      </div>

      <Tabs
        items={[
          /* ── 1. Select from Stream ── */
          {
            label: "1. Select from Stream",
            icon: <Video size={14} />,
            content: (
              <StreamFrameSelector onFramesSelected={handleFramesFromStream} />
            ),
          },

          /* ── 2. Manual Labeling ── */
          {
            label: "2. Manual Labeling",
            icon: <PenTool size={14} />,
            content: frames.length > 0 ? (
              <AnnotationCanvas
                frame={currentFrame}
                currentIndex={frameIndex}
                totalFrames={frames.length}
                onPrev={() => setFrameIndex((i) => Math.max(0, i - 1))}
                onNext={() =>
                  setFrameIndex((i) => Math.min(frames.length - 1, i + 1))
                }
                onBoxesChange={handleBoxesChange}
              />
            ) : (
              <div className="py-16 text-center text-sm text-text-muted">
                No frames loaded. Select frames from a stream first or import manually.
              </div>
            ),
          },

          /* ── 3. AI Labeling ── */
          {
            label: "3. AI Labeling",
            icon: <Sparkles size={14} />,
            content: <AiLabelingPanel />,
          },

          /* ── 4. Data Cleaning ── */
          {
            label: "4. Data Cleaning",
            icon: <Eraser size={14} />,
            content: <DataCleaning />,
          },

          /* ── 5. Batch & Push ── */
          {
            label: "5. Batch & Push to Training",
            icon: <Rocket size={14} />,
            content: <BatchBuilder />,
          },

          /* ── Labeling Jobs ── */
          {
            label: "Jobs",
            icon: <Tags size={14} />,
            content: (
              <div className="space-y-3">
                {jobs.map((job) => (
                  <Card key={job.name}>
                    <CardBody>
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-text-primary">
                              {job.name}
                            </span>
                            <Badge
                              variant={
                                job.status === "completed"
                                  ? "success"
                                  : job.status === "in-progress"
                                    ? "info"
                                    : "default"
                              }
                              size="sm"
                              dot
                            >
                              {job.status}
                            </Badge>
                          </div>
                          <p className="mt-1 text-xs text-text-muted">
                            {job.labeled} / {job.frames} frames labeled
                          </p>
                        </div>
                        <div className="w-48">
                          <Progress
                            value={job.labeled}
                            max={job.frames}
                            showValue
                            size="md"
                            color={
                              job.status === "completed"
                                ? "var(--success)"
                                : undefined
                            }
                          />
                        </div>
                        <Button variant="secondary" size="sm">
                          {job.status === "queued"
                            ? "Start"
                            : job.status === "completed"
                              ? "Review"
                              : "Continue"}
                        </Button>
                      </div>
                    </CardBody>
                  </Card>
                ))}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
