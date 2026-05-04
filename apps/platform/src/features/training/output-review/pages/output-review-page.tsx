import { useState } from "react";
import {
  Eye,
  CheckCircle2,
  PenLine,
  AlertTriangle,
} from "lucide-react";
import { PageHeader } from "@vision/ui";
import { MetricCard } from "@vision/ui";
import { Button } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Select } from "@vision/ui";
import { cn } from "@/lib/cn";

const thresholdOptions = [
  { value: "0.90", label: "0.90 - Conservative" },
  { value: "0.95", label: "0.95 - Standard" },
  { value: "0.98", label: "0.98 - Strict" },
  { value: "1.00", label: "1.00 - Manual Only" },
];

const reviewItems = [
  {
    id: "rev-1201",
    stream: "Warehouse Entrance A",
    prediction: "Hardhat Missing",
    confidence: 0.72,
    timestamp: "11:42:18",
    frameId: "frm-88201",
    priority: "high" as const,
  },
  {
    id: "rev-1202",
    stream: "Loading Dock North",
    prediction: "Safety Vest Present",
    confidence: 0.84,
    timestamp: "11:41:55",
    frameId: "frm-88192",
    priority: "medium" as const,
  },
  {
    id: "rev-1203",
    stream: "Assembly Line B2",
    prediction: "Surface Crack (Class 3)",
    confidence: 0.67,
    timestamp: "11:41:32",
    frameId: "frm-88187",
    priority: "high" as const,
  },
  {
    id: "rev-1204",
    stream: "Main Gate Security",
    prediction: "Person Detected",
    confidence: 0.91,
    timestamp: "11:40:44",
    frameId: "frm-88170",
    priority: "low" as const,
  },
  {
    id: "rev-1205",
    stream: "Fire Exit Corridor",
    prediction: "Smoke Detected",
    confidence: 0.58,
    timestamp: "11:40:12",
    frameId: "frm-88163",
    priority: "high" as const,
  },
  {
    id: "rev-1206",
    stream: "Parking Lot West",
    prediction: "Vehicle Count: 14",
    confidence: 0.88,
    timestamp: "11:39:51",
    frameId: "frm-88155",
    priority: "low" as const,
  },
];

const priorityColors: Record<string, "error" | "warning" | "default"> = {
  high: "error",
  medium: "warning",
  low: "default",
};

export function OutputReviewPage() {
  const [threshold, setThreshold] = useState("0.95");

  return (
    <div>
      <PageHeader
        title="Output Review & Labeling"
        description="Review model predictions, confirm or correct labels for retraining"
        icon={<Eye size={20} className="text-stage-output-review" />}
      />

      <div className="mb-6 grid grid-cols-4 gap-4">
        <MetricCard label="Review Queue" value={142} change={18.3} icon={Eye} iconColor="var(--color-warning)" />
        <MetricCard label="Auto-Accepted" value="1,847" change={5.2} icon={CheckCircle2} iconColor="var(--color-success)" />
        <MetricCard label="Corrections Today" value={34} change={-12.1} icon={PenLine} iconColor="var(--color-info)" />
        <MetricCard label="Conflicts" value={7} change={40.0} icon={AlertTriangle} iconColor="var(--color-error)" />
      </div>

      <div className="mb-6 flex items-center gap-4 rounded-card border border-border bg-surface-1 p-4">
        <span className="text-sm font-medium text-text-secondary">Auto-accept threshold:</span>
        <Select
          value={threshold}
          onChange={setThreshold}
          options={thresholdOptions}
          className="w-56"
        />
        <span className="text-xs text-text-muted">
          Predictions above this confidence are auto-accepted without review.
        </span>
      </div>

      <div className="space-y-3">
        {reviewItems.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-4 rounded-card border border-border bg-surface-1 p-4"
          >
            <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-surface-3 text-xs text-text-muted">
              {item.frameId}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-text-primary">{item.prediction}</span>
                <Badge variant={priorityColors[item.priority]} size="sm">{item.priority}</Badge>
              </div>
              <div className="mt-1 flex gap-4 text-xs text-text-muted">
                <span>{item.stream}</span>
                <span>{item.timestamp}</span>
                <span className="font-mono">{item.id}</span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-2">
              <span
                className={cn(
                  "font-mono text-sm font-semibold",
                  item.confidence >= 0.85 ? "text-success" : item.confidence >= 0.7 ? "text-warning" : "text-error",
                )}
              >
                {(item.confidence * 100).toFixed(0)}%
              </span>
              <div className="flex gap-1.5">
                <Button variant="success" size="sm">Confirm</Button>
                <Button variant="secondary" size="sm">Correct</Button>
                <Button variant="danger" size="sm">Reject</Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
