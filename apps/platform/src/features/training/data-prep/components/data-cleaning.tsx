import { useState, useMemo } from "react";
import {
  Eraser,
  ImageOff,
  CheckCircle,
  Trash2,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Filter,
  ZoomIn,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody } from "@vision/ui";
import { Select } from "@vision/ui";
import { Input } from "@vision/ui";

/* ── Sample data items ── */

interface DataItem {
  id: string;
  filename: string;
  stream: string;
  timestamp: string;
  issues: Issue[];
  annotations: number;
  status: "clean" | "flagged" | "removed" | "fixed";
  blurScore: number;
  brightness: number;
  duplicateOf: string | null;
  classes: string[];
}

interface Issue {
  type: "duplicate" | "blur" | "exposure" | "tiny-box" | "missing-label" | "overlap" | "outlier" | "class-error";
  severity: "high" | "medium" | "low";
  detail: string;
  autoFixable: boolean;
}

const issueLabels: Record<string, string> = {
  duplicate: "Duplicate",
  blur: "Blurry",
  exposure: "Bad Exposure",
  "tiny-box": "Tiny BBox",
  "missing-label": "Missing Label",
  overlap: "Overlapping Boxes",
  outlier: "Outlier",
  "class-error": "Class Mismatch",
};

const issueBadge: Record<string, "error" | "warning" | "info"> = {
  high: "error",
  medium: "warning",
  low: "info",
};

function generateItems(): DataItem[] {
  const streams = ["Warehouse Entrance A", "Assembly Line B2", "Loading Dock North", "Parking Lot West", "Fire Exit Corridor"];
  const classes = ["person", "hardhat", "no_hardhat", "vest", "vehicle", "forklift", "fire", "smoke", "crack"];

  return Array.from({ length: 36 }, (_, i) => {
    const issues: Issue[] = [];
    const r = Math.random();

    if (r < 0.12) issues.push({ type: "duplicate", severity: "high", detail: `Near-duplicate of frame_${String(1000 + i - 1).padStart(5, "0")}.jpg (SSIM: ${(0.94 + Math.random() * 0.05).toFixed(2)})`, autoFixable: true });
    if (r > 0.15 && r < 0.28) issues.push({ type: "blur", severity: "medium", detail: `Laplacian variance: ${(20 + Math.random() * 60).toFixed(0)} (threshold: 100)`, autoFixable: false });
    if (r > 0.3 && r < 0.38) issues.push({ type: "exposure", severity: "medium", detail: `Brightness: ${r < 0.34 ? "0.08 (underexposed)" : "0.94 (overexposed)"}`, autoFixable: false });
    if (r > 0.4 && r < 0.48) issues.push({ type: "tiny-box", severity: "low", detail: "2 boxes smaller than 10×10px", autoFixable: true });
    if (r > 0.5 && r < 0.55) issues.push({ type: "missing-label", severity: "high", detail: "Frame has objects but 0 annotations", autoFixable: false });
    if (r > 0.6 && r < 0.66) issues.push({ type: "overlap", severity: "low", detail: "3 boxes with IoU > 0.85 — likely duplicates", autoFixable: true });
    if (r > 0.7 && r < 0.75) issues.push({ type: "outlier", severity: "medium", detail: "CLIP embedding distance > 3σ from cluster mean", autoFixable: false });
    if (r > 0.8 && r < 0.86) issues.push({ type: "class-error", severity: "high", detail: "Annotation says 'hardhat' but AI predicts 'no_hardhat' (conf: 0.92)", autoFixable: false });

    const itemClasses = classes.filter(() => Math.random() > 0.6);

    return {
      id: `item-${String(i + 1).padStart(4, "0")}`,
      filename: `frame_${String(1000 + i).padStart(5, "0")}.jpg`,
      stream: streams[i % streams.length],
      timestamp: `2026-04-03 ${String(8 + Math.floor(i / 6)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}:${String((i * 13) % 60).padStart(2, "0")}`,
      issues,
      annotations: Math.floor(Math.random() * 8) + 1,
      status: issues.length > 0 ? "flagged" as const : "clean" as const,
      blurScore: Math.round(50 + Math.random() * 200),
      brightness: parseFloat((0.1 + Math.random() * 0.8).toFixed(2)),
      duplicateOf: r < 0.12 ? `frame_${String(1000 + i - 1).padStart(5, "0")}.jpg` : null,
      classes: itemClasses.length > 0 ? itemClasses : ["person"],
    };
  });
}

const PAGE_SIZE = 12;

export function DataCleaning() {
  const [items, setItems] = useState<DataItem[]>(generateItems);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [filterIssue, setFilterIssue] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [inspectItem, setInspectItem] = useState<DataItem | null>(null);
  const [autoFixRunning, setAutoFixRunning] = useState(false);

  // Filtered items
  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (filterStatus !== "all" && item.status !== filterStatus) return false;
      if (filterIssue !== "all" && !item.issues.some((iss) => iss.type === filterIssue)) return false;
      if (search && !item.filename.includes(search) && !item.stream.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [items, filterIssue, filterStatus, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Stats
  const flaggedCount = items.filter((i) => i.status === "flagged").length;
  const cleanCount = items.filter((i) => i.status === "clean").length;
  const removedCount = items.filter((i) => i.status === "removed").length;
  const fixedCount = items.filter((i) => i.status === "fixed").length;

  // Actions
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectAllOnPage = () => {
    const ids = paginated.map((i) => i.id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return next;
    });
  };

  const clearSelection = () => setSelectedIds(new Set());

  const markStatus = (ids: string[], status: DataItem["status"]) => {
    setItems((prev) =>
      prev.map((item) => (ids.includes(item.id) ? { ...item, status } : item)),
    );
    setSelectedIds(new Set());
  };

  const removeSelected = () => markStatus([...selectedIds], "removed");
  const markClean = () => markStatus([...selectedIds], "clean");
  const markFixed = () => markStatus([...selectedIds], "fixed");

  const removeItem = (id: string) => markStatus([id], "removed");
  const fixItem = (id: string) => markStatus([id], "fixed");
  const restoreItem = (id: string) => markStatus([id], "flagged");

  const autoFixAll = () => {
    setAutoFixRunning(true);
    setTimeout(() => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.status !== "flagged") return item;
          const autoFixable = item.issues.every((iss) => iss.autoFixable);
          if (autoFixable && item.issues.length > 0) {
            return { ...item, status: "fixed" as const, issues: [] };
          }
          return item;
        }),
      );
      setAutoFixRunning(false);
    }, 1500);
  };

  return (
    <div className="space-y-4">
      {/* Stats bar */}
      <div className="flex items-center gap-3 rounded-card border border-border bg-surface-1 px-5 py-3">
        <Eraser size={16} className="text-accent" />
        <span className="text-sm font-medium text-text-primary">Data Cleaning</span>
        <div className="ml-2 flex gap-2">
          <Badge variant="success" size="sm" dot>{cleanCount} clean</Badge>
          <Badge variant="warning" size="sm" dot>{flaggedCount} flagged</Badge>
          <Badge variant="accent" size="sm" dot>{fixedCount} fixed</Badge>
          <Badge variant="error" size="sm" dot>{removedCount} removed</Badge>
        </div>
        <div className="ml-auto flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Sparkles size={14} />}
            onClick={autoFixAll}
            isLoading={autoFixRunning}
          >
            Auto-Fix Simple Issues
          </Button>
        </div>
      </div>

      {/* Filters + bulk actions */}
      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search filename or stream..."
          inputSize="sm"
          leftIcon={<Filter size={14} />}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-56"
        />
        <Select
          value={filterIssue}
          onChange={(v) => { setFilterIssue(v); setPage(1); }}
          options={[
            { value: "all", label: "All Issues" },
            { value: "duplicate", label: "Duplicates" },
            { value: "blur", label: "Blurry" },
            { value: "exposure", label: "Bad Exposure" },
            { value: "tiny-box", label: "Tiny BBoxes" },
            { value: "missing-label", label: "Missing Labels" },
            { value: "overlap", label: "Overlapping Boxes" },
            { value: "outlier", label: "Outliers" },
            { value: "class-error", label: "Class Mismatch" },
          ]}
          className="w-48"
        />
        <Select
          value={filterStatus}
          onChange={(v) => { setFilterStatus(v); setPage(1); }}
          options={[
            { value: "all", label: "All Status" },
            { value: "flagged", label: "Flagged" },
            { value: "clean", label: "Clean" },
            { value: "fixed", label: "Fixed" },
            { value: "removed", label: "Removed" },
          ]}
          className="w-36"
        />

        {/* Bulk actions */}
        {selectedIds.size > 0 && (
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-text-muted">{selectedIds.size} selected</span>
            <Button variant="danger" size="sm" leftIcon={<Trash2 size={13} />} onClick={removeSelected}>
              Remove
            </Button>
            <Button variant="success" size="sm" leftIcon={<Check size={13} />} onClick={markClean}>
              Mark Clean
            </Button>
            <Button variant="secondary" size="sm" leftIcon={<CheckCircle size={13} />} onClick={markFixed}>
              Mark Fixed
            </Button>
            <Button variant="ghost" size="sm" onClick={clearSelection}>Clear</Button>
          </div>
        )}
        {selectedIds.size === 0 && (
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={selectAllOnPage}>Select Page</Button>
            <span className="text-xs text-text-muted">{filtered.length} items</span>
          </div>
        )}
      </div>

      {/* Two-panel layout: grid + inspector */}
      <div className="flex gap-4">
        {/* Data grid */}
        <div className="flex-1">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {paginated.map((item) => {
              const isSelected = selectedIds.has(item.id);
              const hasIssues = item.issues.length > 0;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "group relative rounded-card border transition-all",
                    item.status === "removed" && "opacity-40",
                    item.status === "fixed" && "border-success-border",
                    item.status === "flagged" && hasIssues && "border-warning-border",
                    item.status === "clean" && "border-border",
                    isSelected && "ring-2 ring-accent/40",
                    !isSelected && item.status !== "removed" && "hover:shadow-card-hover",
                  )}
                >
                  {/* Thumbnail */}
                  <button
                    onClick={() => setInspectItem(item)}
                    className="flex aspect-video w-full cursor-pointer items-center justify-center rounded-t-card bg-surface-2"
                  >
                    <ImageOff size={20} className="text-text-disabled" />
                    {/* Issue overlay badges */}
                    {hasIssues && item.status === "flagged" && (
                      <div className="absolute left-1.5 top-1.5 flex flex-col gap-0.5">
                        {item.issues.slice(0, 2).map((iss, j) => (
                          <span
                            key={j}
                            className={cn(
                              "rounded-badge px-1 py-0.5 text-2xs font-semibold",
                              iss.severity === "high" && "bg-error text-white",
                              iss.severity === "medium" && "bg-warning text-black",
                              iss.severity === "low" && "bg-info text-white",
                            )}
                          >
                            {issueLabels[iss.type]}
                          </span>
                        ))}
                      </div>
                    )}
                    {/* Status overlay */}
                    {item.status === "fixed" && (
                      <div className="absolute right-1.5 top-1.5">
                        <CheckCircle size={16} className="text-success" />
                      </div>
                    )}
                    {item.status === "removed" && (
                      <div className="absolute right-1.5 top-1.5">
                        <Trash2 size={16} className="text-error" />
                      </div>
                    )}
                  </button>

                  {/* Checkbox */}
                  <button
                    onClick={() => toggleSelect(item.id)}
                    className={cn(
                      "absolute left-1.5 bottom-[52px] flex h-5 w-5 items-center justify-center rounded border-2 transition-colors",
                      isSelected
                        ? "border-accent bg-accent text-white"
                        : "border-border bg-surface-0/80 opacity-0 group-hover:opacity-100",
                    )}
                  >
                    {isSelected && <Check size={10} />}
                  </button>

                  {/* Info */}
                  <div className="p-2">
                    <p className="truncate text-2xs font-medium text-text-primary">
                      {item.filename}
                    </p>
                    <div className="mt-0.5 flex items-center justify-between">
                      <span className="text-2xs text-text-muted">{item.annotations} ann</span>
                      <div className="flex gap-1">
                        {item.status !== "removed" && (
                          <>
                            <button
                              onClick={() => removeItem(item.id)}
                              title="Remove"
                              className="rounded p-0.5 text-text-disabled hover:bg-error-muted hover:text-error"
                            >
                              <Trash2 size={11} />
                            </button>
                            <button
                              onClick={() => fixItem(item.id)}
                              title="Mark as fixed"
                              className="rounded p-0.5 text-text-disabled hover:bg-success-muted hover:text-success"
                            >
                              <Check size={11} />
                            </button>
                          </>
                        )}
                        {item.status === "removed" && (
                          <button
                            onClick={() => restoreItem(item.id)}
                            title="Restore"
                            className="rounded p-0.5 text-text-disabled hover:bg-accent-muted hover:text-accent"
                          >
                            <RotateCcw size={11} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-text-muted">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex h-7 w-7 items-center justify-center rounded-button border border-border text-text-muted hover:bg-surface-2 disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex h-7 w-7 items-center justify-center rounded-button border border-border text-text-muted hover:bg-surface-2 disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Inspector panel */}
        <div className="w-80 shrink-0">
          {inspectItem ? (
            <Card className="sticky top-32">
              <CardHeader>
                <CardTitle>Inspector</CardTitle>
                <button
                  onClick={() => setInspectItem(null)}
                  className="text-text-muted hover:text-text-primary"
                >
                  <X size={14} />
                </button>
              </CardHeader>
              <CardBody className="space-y-3">
                {/* Preview */}
                <div className="flex aspect-video items-center justify-center rounded-input bg-surface-0 border border-border">
                  <div className="text-center">
                    <ImageOff size={24} className="mx-auto text-text-disabled" />
                    <p className="mt-1 text-2xs text-text-disabled">{inspectItem.filename}</p>
                  </div>
                </div>

                {/* Metadata */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Stream</span>
                    <span className="text-text-primary">{inspectItem.stream}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Timestamp</span>
                    <span className="font-mono text-text-primary">{inspectItem.timestamp}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Annotations</span>
                    <span className="text-text-primary">{inspectItem.annotations}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Blur Score</span>
                    <span className={cn("font-mono", inspectItem.blurScore < 100 ? "text-error" : "text-text-primary")}>
                      {inspectItem.blurScore}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Brightness</span>
                    <span className={cn(
                      "font-mono",
                      inspectItem.brightness < 0.15 || inspectItem.brightness > 0.85 ? "text-warning" : "text-text-primary",
                    )}>
                      {inspectItem.brightness}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Status</span>
                    <Badge
                      variant={
                        inspectItem.status === "clean" ? "success"
                          : inspectItem.status === "flagged" ? "warning"
                            : inspectItem.status === "fixed" ? "accent"
                              : "error"
                      }
                      size="sm" dot
                    >
                      {inspectItem.status}
                    </Badge>
                  </div>
                </div>

                {/* Classes */}
                <div>
                  <p className="mb-1 text-2xs font-medium text-text-muted">Classes</p>
                  <div className="flex flex-wrap gap-1">
                    {inspectItem.classes.map((cls) => (
                      <Badge key={cls} variant="default" size="sm">{cls}</Badge>
                    ))}
                  </div>
                </div>

                {/* Issues */}
                {inspectItem.issues.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-2xs font-medium text-text-muted">
                      Issues ({inspectItem.issues.length})
                    </p>
                    <div className="space-y-2">
                      {inspectItem.issues.map((iss, j) => (
                        <div key={j} className="rounded-input border border-border bg-surface-0 p-2">
                          <div className="flex items-center gap-1.5">
                            <Badge variant={issueBadge[iss.severity]} size="sm">
                              {iss.severity}
                            </Badge>
                            <span className="text-xs font-medium text-text-primary">
                              {issueLabels[iss.type]}
                            </span>
                            {iss.autoFixable && (
                              <Badge variant="accent" size="sm">auto-fixable</Badge>
                            )}
                          </div>
                          <p className="mt-1 text-2xs text-text-muted">{iss.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {inspectItem.duplicateOf && (
                  <div className="rounded-input border border-warning-border bg-warning-muted p-2">
                    <p className="text-2xs text-warning">
                      Duplicate of: <span className="font-mono font-medium">{inspectItem.duplicateOf}</span>
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-2 border-t border-border">
                  {inspectItem.status !== "removed" ? (
                    <>
                      <Button
                        variant="danger"
                        size="sm"
                        leftIcon={<Trash2 size={13} />}
                        onClick={() => { removeItem(inspectItem.id); setInspectItem(null); }}
                        className="flex-1"
                      >
                        Remove
                      </Button>
                      <Button
                        variant="success"
                        size="sm"
                        leftIcon={<Check size={13} />}
                        onClick={() => { fixItem(inspectItem.id); setInspectItem(null); }}
                        className="flex-1"
                      >
                        {inspectItem.issues.length > 0 ? "Fix & Keep" : "Mark Clean"}
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<RotateCcw size={13} />}
                      onClick={() => { restoreItem(inspectItem.id); setInspectItem(null); }}
                      className="flex-1"
                    >
                      Restore
                    </Button>
                  )}
                </div>
              </CardBody>
            </Card>
          ) : (
            <Card className="sticky top-32">
              <CardBody className="py-12 text-center">
                <ZoomIn size={24} className="mx-auto mb-2 text-text-disabled" />
                <p className="text-sm text-text-muted">Click any frame to inspect</p>
                <p className="mt-1 text-2xs text-text-disabled">
                  View metadata, issues, blur score, brightness, and take manual actions
                </p>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
