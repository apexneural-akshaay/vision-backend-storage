import { useState, useMemo } from "react";
import { Filter, ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@vision/ui";
import { Input } from "@vision/ui";
import { Select } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody } from "@vision/ui";

interface Prediction {
  id: string;
  frameId: string;
  prediction: string;
  classId: number;
  confidence: number;
  groundTruth: string;
  correct: boolean;
  epoch: number;
}

const classNames = [
  "Hardhat", "No Hardhat", "Vest", "No Vest", "Person",
  "Vehicle", "Forklift", "Fire", "Smoke", "Crack",
];

// Generate 120 mock predictions
const allPredictions: Prediction[] = Array.from({ length: 120 }, (_, i) => {
  const classId = i % classNames.length;
  const correct = Math.random() > 0.18;
  const confidence = correct
    ? 0.7 + Math.random() * 0.29
    : 0.2 + Math.random() * 0.45;
  return {
    id: `pred-${String(i + 1).padStart(4, "0")}`,
    frameId: `frm-${String(10000 + i).padStart(5, "0")}`,
    prediction: classNames[classId],
    classId,
    confidence: parseFloat(confidence.toFixed(3)),
    groundTruth: correct ? classNames[classId] : classNames[(classId + 1) % classNames.length],
    correct,
    epoch: Math.floor(i / 12) + 1,
  };
});

const PAGE_SIZE = 10;

export function PredictionsPanel() {
  const [filterClass, setFilterClass] = useState("all");
  const [filterCorrect, setFilterCorrect] = useState("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return allPredictions.filter((p) => {
      if (filterClass !== "all" && p.prediction !== filterClass) return false;
      if (filterCorrect === "correct" && !p.correct) return false;
      if (filterCorrect === "incorrect" && p.correct) return false;
      return true;
    });
  }, [filterClass, filterCorrect]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Predictions</CardTitle>
        <span className="text-xs text-text-muted">
          Showing {(page - 1) * PAGE_SIZE + 1}-{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
        </span>
      </CardHeader>
      <CardBody>
        {/* Filters */}
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-text-muted">
            <Filter size={12} />
            Filter by prediction:
          </div>
          <Select
            value={filterClass}
            onChange={(v) => { setFilterClass(v); setPage(1); }}
            options={[
              { value: "all", label: "All Classes" },
              ...classNames.map((c) => ({ value: c, label: c })),
            ]}
            className="w-44"
          />
          <Select
            value={filterCorrect}
            onChange={(v) => { setFilterCorrect(v); setPage(1); }}
            options={[
              { value: "all", label: "All Results" },
              { value: "correct", label: "Correct Only" },
              { value: "incorrect", label: "Incorrect Only" },
            ]}
            className="w-40"
          />
        </div>

        {/* Prediction thumbnails grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {paginated.map((pred) => (
            <div
              key={pred.id}
              className={cn(
                "group cursor-pointer rounded-card border p-2 transition-all hover:shadow-card-hover",
                pred.correct
                  ? "border-border bg-surface-0"
                  : "border-error-border bg-error-muted",
              )}
            >
              {/* Thumbnail placeholder */}
              <div className="mb-2 flex aspect-square items-center justify-center rounded-input bg-surface-2">
                <ImageIcon size={28} className="text-text-disabled" />
              </div>

              {/* Info */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <Badge
                    variant={pred.correct ? "success" : "error"}
                    size="sm"
                  >
                    {pred.prediction}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-2xs">
                  <span className="text-text-muted">{pred.frameId}</span>
                  <span
                    className={cn(
                      "font-mono font-semibold",
                      pred.confidence >= 0.85
                        ? "text-success"
                        : pred.confidence >= 0.6
                          ? "text-warning"
                          : "text-error",
                    )}
                  >
                    {(pred.confidence * 100).toFixed(0)}%
                  </span>
                </div>
                {!pred.correct && (
                  <p className="text-2xs text-error">
                    GT: {pred.groundTruth}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>
              {filtered.filter((p) => p.correct).length} correct,{" "}
              {filtered.filter((p) => !p.correct).length} incorrect
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="flex h-7 w-7 items-center justify-center rounded-button border border-border text-text-muted transition-colors hover:bg-surface-2 disabled:opacity-40"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="text-xs text-text-secondary">
              {page} / {totalPages}
            </span>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="flex h-7 w-7 items-center justify-center rounded-button border border-border text-text-muted transition-colors hover:bg-surface-2 disabled:opacity-40"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
