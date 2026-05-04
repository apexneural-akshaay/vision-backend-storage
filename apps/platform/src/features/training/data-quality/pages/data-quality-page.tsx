import { useState } from "react";
import { ShieldCheck, AlertTriangle, Copy, ImageOff, Tag, Check, X, SkipForward } from "lucide-react";
import { cn } from "@/lib/cn";
import { PageHeader } from "@vision/ui";
import { MetricCard } from "@vision/ui";
import { Card, CardBody } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Button } from "@vision/ui";
import { Progress } from "@vision/ui";

interface FlagItem {
  id: string;
  type: "duplicate" | "low-quality" | "conflict" | "edge-case";
  thumbnail: string;
  filename: string;
  confidence: number;
  reason: string;
}

const flagQueue: FlagItem[] = [
  { id: "f1", type: "duplicate", thumbnail: "🖼", filename: "frame_04821.jpg", confidence: 0.97, reason: "Near-duplicate of frame_04819 (SSIM: 0.98)" },
  { id: "f2", type: "low-quality", thumbnail: "🖼", filename: "frame_12044.jpg", confidence: 0.23, reason: "Motion blur — object boundaries unresolvable" },
  { id: "f3", type: "conflict", thumbnail: "🖼", filename: "frame_07332.jpg", confidence: 0.51, reason: "Annotator A: 'hardhat', Annotator B: 'no_hardhat'" },
  { id: "f4", type: "edge-case", thumbnail: "🖼", filename: "frame_19001.jpg", confidence: 0.41, reason: "Partially occluded vest — ambiguous classification" },
  { id: "f5", type: "low-quality", thumbnail: "🖼", filename: "frame_02198.jpg", confidence: 0.18, reason: "Overexposed — nighttime IR artifact" },
  { id: "f6", type: "duplicate", thumbnail: "🖼", filename: "frame_11503.jpg", confidence: 0.95, reason: "Exact duplicate from overlapping camera feeds" },
  { id: "f7", type: "conflict", thumbnail: "🖼", filename: "frame_08841.jpg", confidence: 0.48, reason: "3 annotators disagree on 'scaffolding' vs 'structure'" },
  { id: "f8", type: "edge-case", thumbnail: "🖼", filename: "frame_15672.jpg", confidence: 0.35, reason: "Person at extreme distance — 8px bounding box" },
];

const typeBadge = {
  duplicate: "warning" as const,
  "low-quality": "error" as const,
  conflict: "info" as const,
  "edge-case": "accent" as const,
};

export function DataQualityPage() {
  const [queue, setQueue] = useState(flagQueue);
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const filtered = activeFilter === "all" ? queue : queue.filter((f) => f.type === activeFilter);
  const healthScore = Math.round(((flagQueue.length - queue.length) / flagQueue.length) * 100) || 87;

  const handleAction = (id: string) => {
    setQueue((q) => q.filter((f) => f.id !== id));
  };

  const counts = {
    duplicate: queue.filter((f) => f.type === "duplicate").length,
    "low-quality": queue.filter((f) => f.type === "low-quality").length,
    conflict: queue.filter((f) => f.type === "conflict").length,
    "edge-case": queue.filter((f) => f.type === "edge-case").length,
  };

  return (
    <div>
      {/* Persistent health bar */}
      <div className="mb-4 flex items-center gap-4 rounded-card border border-border bg-surface-1 px-5 py-3">
        <ShieldCheck size={18} className="text-accent" />
        <span className="text-sm font-medium text-text-primary">Dataset Health Score</span>
        <Progress value={healthScore} size="md" className="flex-1 max-w-xs" />
        <span className="font-mono text-lg font-bold text-accent">{healthScore}%</span>
        <Badge variant={healthScore > 90 ? "success" : healthScore > 70 ? "warning" : "error"} dot>
          {healthScore > 90 ? "Good" : healthScore > 70 ? "Needs Work" : "Critical"}
        </Badge>
      </div>

      <PageHeader
        title="Data Quality Review"
        description="Flag queue — review and resolve data issues"
        icon={<ShieldCheck size={22} className="text-accent" />}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard label="Queue Size" value={queue.length} icon={Tag} />
        <MetricCard label="Duplicates" value={counts.duplicate} icon={Copy} />
        <MetricCard label="Low Quality" value={counts["low-quality"]} icon={ImageOff} />
        <MetricCard label="Conflicts" value={counts.conflict} icon={AlertTriangle} />
      </div>

      {/* Filter chips */}
      <div className="mb-4 flex gap-2">
        {[
          { key: "all", label: "All" },
          { key: "duplicate", label: "Duplicates" },
          { key: "low-quality", label: "Low Quality" },
          { key: "conflict", label: "Conflicts" },
          { key: "edge-case", label: "Edge Cases" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setActiveFilter(f.key)}
            className={cn(
              "rounded-badge px-3 py-1.5 text-xs font-medium transition-colors",
              activeFilter === f.key
                ? "bg-accent-muted text-accent"
                : "bg-surface-2 text-text-muted hover:text-text-secondary",
            )}
          >
            {f.label}
            {f.key !== "all" && (
              <span className="ml-1 text-text-disabled">
                {counts[f.key as keyof typeof counts]}
              </span>
            )}
          </button>
        ))}
        <div className="ml-auto text-xs text-text-muted">
          Keyboard: <kbd className="rounded bg-surface-3 px-1 py-0.5 text-2xs">A</kbd> Accept{" "}
          <kbd className="rounded bg-surface-3 px-1 py-0.5 text-2xs">R</kbd> Reject{" "}
          <kbd className="rounded bg-surface-3 px-1 py-0.5 text-2xs">S</kbd> Skip
        </div>
      </div>

      {/* Flag queue */}
      <div className="space-y-3">
        {filtered.map((item) => {
          return (
            <Card key={item.id}>
              <CardBody>
                <div className="flex items-center gap-4">
                  {/* Thumbnail placeholder */}
                  <div className="flex h-20 w-28 shrink-0 items-center justify-center rounded-input border border-border bg-surface-0 text-2xl">
                    <ImageOff size={24} className="text-text-disabled" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-medium text-text-primary">
                        {item.filename}
                      </span>
                      <Badge variant={typeBadge[item.type]} size="sm" dot>
                        {item.type}
                      </Badge>
                    </div>
                    <p className="text-xs text-text-secondary">{item.reason}</p>
                    <p className="text-2xs text-text-muted">
                      Confidence: <span className="font-mono">{(item.confidence * 100).toFixed(0)}%</span>
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="success"
                      size="sm"
                      leftIcon={<Check size={14} />}
                      onClick={() => handleAction(item.id)}
                    >
                      Accept
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      leftIcon={<X size={14} />}
                      onClick={() => handleAction(item.id)}
                    >
                      Reject
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<SkipForward size={14} />}
                      onClick={() => handleAction(item.id)}
                    >
                      Skip
                    </Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          );
        })}

        {filtered.length === 0 && (
          <div className="py-16 text-center text-sm text-text-muted">
            Queue empty — all items reviewed
          </div>
        )}
      </div>
    </div>
  );
}
