import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Workflow,
  Copy,
  Trash2,
  Pencil,
  Boxes,
  Rocket,
  User,
  Clock,
  ChevronDown,
  ChevronRight,
  Flag,
  FlagOff,
  Play,
  Pause,
  GraduationCap,
  Settings2,
  Search,
  MoreHorizontal,
} from "lucide-react";
import { Button, Card, CardBody, Badge } from "@vision/ui";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { cn } from "@/lib/cn";
import { relativeTime } from "@/utils/formatters";
import { mockPipelines } from "@/data/mock/pipelines.mock";
import type { Pipeline } from "@/data/mock/pipelines.mock";

/* Category colors — matches the editor */
const CAT_COLORS: Record<string, string> = {
  Triggers: "#7c3aed", Detection: "#3b82f6", Recognition: "#6366f1",
  Tracking: "#06b6d4", Filters: "#f59e0b", Conditions: "#f97316",
  Visualization: "#14b8a6", Actions: "#f43f5e", Utilities: "#64748b",
};

/* ── Pipeline Row ── */
function PipelineRow({
  pipeline,
  isExpanded,
  onToggle,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleFlag,
  onDeploy,
  onMoveToTraining,
}: {
  pipeline: Pipeline;
  isExpanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onToggleFlag: () => void;
  onDeploy: () => void;
  onMoveToTraining: () => void;
}) {
  const [showActions, setShowActions] = useState(false);

  return (
    <Card className={cn("transition-all", isExpanded && "ring-1 ring-accent/20")}>
      <CardBody className="p-0">
        {/* Main row */}
        <div className="flex items-center gap-3 px-4 py-3">
          {/* Expand toggle */}
          <button onClick={onToggle} className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors">
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>

          {/* Status dot */}
          <div className={cn("h-2.5 w-2.5 shrink-0 rounded-full",
            pipeline.status === "active" ? "bg-success" :
            pipeline.status === "paused" ? "bg-warning" :
            pipeline.status === "error" ? "bg-error" : "bg-text-disabled"
          )} />

          {/* Name + desc */}
          <div className="flex-1 min-w-0 cursor-pointer" onClick={onEdit}>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-text-primary truncate">{pipeline.name}</h3>
              {pipeline.flagged && <Flag size={12} className="text-warning shrink-0" />}
            </div>
            <p className="text-xs text-text-muted truncate">{pipeline.description}</p>
          </div>

          {/* Model badge */}
          <div className="hidden lg:flex items-center gap-1.5 shrink-0">
            <Badge variant="default" size="sm" className="font-mono text-[10px]">
              {pipeline.model}
            </Badge>
            <span className="text-[10px] text-text-disabled">{pipeline.modelVersion}</span>
          </div>

          {/* Meta chips */}
          <div className="hidden md:flex items-center gap-3 text-xs text-text-muted shrink-0">
            <span className="inline-flex items-center gap-1"><Boxes size={12} /> {pipeline.nodeCount}</span>
            <span className="inline-flex items-center gap-1"><Rocket size={12} /> {pipeline.deployTargets}</span>
            <span className="inline-flex items-center gap-1"><Clock size={12} /> {relativeTime(pipeline.lastModified)}</span>
          </div>

          {/* Status */}
          <StatusBadge status={pipeline.status} />

          {/* Actions menu */}
          <div className="relative shrink-0">
            <button
              onClick={() => setShowActions(!showActions)}
              className="flex h-7 w-7 items-center justify-center rounded-md text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors"
            >
              <MoreHorizontal size={15} />
            </button>

            {showActions && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowActions(false)} />
                <div className="absolute right-0 top-8 z-50 w-48 rounded-lg border border-border-default bg-surface-1 shadow-dropdown py-1">
                  <button onClick={() => { onEdit(); setShowActions(false); }} className="flex w-full items-center gap-2.5 px-3 py-2 text-xs text-text-secondary hover:bg-surface-2 transition-colors">
                    <Pencil size={13} /> Edit Pipeline
                  </button>
                  <button onClick={() => { onDeploy(); setShowActions(false); }} className="flex w-full items-center gap-2.5 px-3 py-2 text-xs text-text-secondary hover:bg-surface-2 transition-colors">
                    <Rocket size={13} /> Deploy to Devices
                  </button>
                  <button onClick={() => { onMoveToTraining(); setShowActions(false); }} className="flex w-full items-center gap-2.5 px-3 py-2 text-xs text-text-secondary hover:bg-surface-2 transition-colors">
                    <GraduationCap size={13} /> Move to Training
                  </button>
                  <button onClick={() => { onToggleFlag(); setShowActions(false); }} className="flex w-full items-center gap-2.5 px-3 py-2 text-xs text-text-secondary hover:bg-surface-2 transition-colors">
                    {pipeline.flagged ? <><FlagOff size={13} /> Unflag Model</> : <><Flag size={13} /> Flag for Review</>}
                  </button>
                  <button onClick={() => { onDuplicate(); setShowActions(false); }} className="flex w-full items-center gap-2.5 px-3 py-2 text-xs text-text-secondary hover:bg-surface-2 transition-colors">
                    <Copy size={13} /> Duplicate
                  </button>
                  <div className="my-1 border-t border-border-default" />
                  <button onClick={() => { onDelete(); setShowActions(false); }} className="flex w-full items-center gap-2.5 px-3 py-2 text-xs text-error hover:bg-error-muted transition-colors">
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Expanded details */}
        {isExpanded && (
          <div className="border-t border-border-default px-4 py-3 space-y-4">
            {/* Quick actions bar */}
            <div className="flex items-center gap-2 flex-wrap">
              <Button size="sm" leftIcon={<Pencil size={12} />} variant="ghost" onClick={onEdit}>Edit</Button>
              <Button size="sm" leftIcon={<Rocket size={12} />} variant="ghost" onClick={onDeploy}>Deploy</Button>
              <Button size="sm" leftIcon={<GraduationCap size={12} />} variant="ghost" onClick={onMoveToTraining}>Move to Training</Button>
              <Button size="sm" leftIcon={pipeline.flagged ? <FlagOff size={12} /> : <Flag size={12} />} variant="ghost" onClick={onToggleFlag}>
                {pipeline.flagged ? "Unflag" : "Flag Model"}
              </Button>
              {pipeline.status === "active" ? (
                <Button size="sm" leftIcon={<Pause size={12} />} variant="ghost">Pause</Button>
              ) : pipeline.status !== "error" ? (
                <Button size="sm" leftIcon={<Play size={12} />} variant="ghost">Activate</Button>
              ) : null}
            </div>

            {/* Info grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Model info */}
              <div className="space-y-2">
                <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">Model</p>
                <div className="rounded-lg border border-border-default bg-surface-2 p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-text-primary">{pipeline.model}</span>
                    <Badge variant="default" size="sm">{pipeline.modelVersion}</Badge>
                  </div>
                  <p className="text-[11px] text-text-muted">Created by {pipeline.createdBy}</p>
                  {pipeline.flagged && (
                    <div className="flex items-center gap-1.5 text-[11px] text-warning">
                      <Flag size={11} /> Flagged for review
                    </div>
                  )}
                </div>
              </div>

              {/* Deploy info */}
              <div className="space-y-2">
                <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">Deployed To</p>
                <div className="rounded-lg border border-border-default bg-surface-2 p-3 space-y-1.5">
                  {pipeline.deployedTo.length > 0 ? pipeline.deployedTo.map((target) => (
                    <div key={target} className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-success" />
                      <span className="text-xs text-text-secondary">{target}</span>
                    </div>
                  )) : (
                    <p className="text-xs text-text-disabled">Not deployed yet</p>
                  )}
                  <p className="text-[10px] text-text-muted mt-1">{pipeline.deployTargets} total targets</p>
                </div>
              </div>

              {/* Stats */}
              <div className="space-y-2">
                <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">Stats</p>
                <div className="rounded-lg border border-border-default bg-surface-2 p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-muted">Nodes</span>
                    <span className="text-text-primary font-medium">{pipeline.nodeCount}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-muted">Deploy targets</span>
                    <span className="text-text-primary font-medium">{pipeline.deployTargets}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-muted">Last modified</span>
                    <span className="text-text-primary font-medium">{relativeTime(pipeline.lastModified)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Pipeline node flow */}
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">Pipeline Flow</p>
              <div className="flex items-center gap-1 flex-wrap">
                {pipeline.nodes.map((node, i) => {
                  const color = CAT_COLORS[node.category] ?? "#64748b";
                  return (
                    <div key={i} className="flex items-center gap-1">
                      <div
                        className="flex items-center gap-1.5 rounded-md px-2 py-1 border text-xs"
                        style={{ borderColor: `${color}30`, backgroundColor: `${color}10` }}
                      >
                        <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
                        <span className="text-text-primary font-medium">{node.label}</span>
                        <span className="text-text-disabled text-[10px]">{node.category}</span>
                      </div>
                      {i < pipeline.nodes.length - 1 && (
                        <span className="text-text-disabled text-xs">&rarr;</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
}

/* ── Main Page ── */
export default function PipelineListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [pipelines, setPipelines] = useState(mockPipelines);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [flaggedOnly, setFlaggedOnly] = useState(false);

  const flaggedCount = pipelines.filter((p) => p.flagged).length;

  const filtered = pipelines.filter((p) => {
    if (search) {
      const q = search.toLowerCase();
      if (!p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q) && !p.model.toLowerCase().includes(q)) return false;
    }
    if (statusFilter && p.status !== statusFilter) return false;
    if (flaggedOnly && !p.flagged) return false;
    return true;
  });

  const handleDuplicate = (id: string) => {
    const source = pipelines.find((p) => p.id === id);
    if (!source) return;
    const dup: Pipeline = {
      ...source,
      id: `pipe-dup-${Date.now()}`,
      name: `${source.name} (Copy)`,
      status: "draft",
      deployTargets: 0,
      deployedTo: [],
      flagged: false,
      lastModified: new Date().toISOString(),
    };
    setPipelines((prev) => [dup, ...prev]);
  };

  const handleDelete = (id: string) => {
    setPipelines((prev) => prev.filter((p) => p.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const handleToggleFlag = (id: string) => {
    setPipelines((prev) => prev.map((p) => p.id === id ? { ...p, flagged: !p.flagged } : p));
  };

  return (
    <div className="space-y-4">
      {/* Compact header: search + create */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 flex-1 max-w-md rounded-lg border border-border-default bg-surface-1 px-3 py-2">
          <Search size={14} className="text-text-muted shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pipelines, models..."
            className="flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
          />
        </div>

        {/* Status filter pills */}
        <div className="flex items-center gap-1 rounded-button border border-border bg-surface-1 p-0.5">
          {[
            { label: "All", value: "" },
            { label: "Active", value: "active" },
            { label: "Draft", value: "draft" },
            { label: "Paused", value: "paused" },
            { label: "Error", value: "error" },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setStatusFilter(opt.value)}
              className={cn(
                "rounded-badge px-2.5 py-1 text-2xs font-medium transition-colors",
                statusFilter === opt.value ? "bg-accent text-white" : "text-text-muted hover:text-text-primary",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Flagged filter */}
        <button
          onClick={() => setFlaggedOnly(!flaggedOnly)}
          className={cn(
            "flex items-center gap-1.5 rounded-button border px-2.5 py-1.5 text-2xs font-medium transition-colors",
            flaggedOnly
              ? "border-warning bg-warning-muted text-warning"
              : "border-border bg-surface-1 text-text-muted hover:text-text-primary",
          )}
        >
          <Flag size={11} />
          Flagged
          {flaggedCount > 0 && (
            <span className={cn(
              "flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold",
              flaggedOnly ? "bg-warning text-white" : "bg-surface-3 text-text-muted",
            )}>
              {flaggedCount}
            </span>
          )}
        </button>

        <div className="flex-1" />
        <span className="text-xs text-text-muted">{filtered.length} pipeline{filtered.length !== 1 ? "s" : ""}</span>
        <button
          onClick={() => navigate("/pipeline-builder/pipelines/new")}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-white hover:bg-accent-hover transition-colors shadow-card"
          title="Create new pipeline"
        >
          <Plus size={18} />
        </button>
      </div>

      {/* Pipeline list */}
      {filtered.length > 0 ? (
        <div className="space-y-2">
          {filtered.map((pipeline) => (
            <PipelineRow
              key={pipeline.id}
              pipeline={pipeline}
              isExpanded={expandedId === pipeline.id}
              onToggle={() => setExpandedId(expandedId === pipeline.id ? null : pipeline.id)}
              onEdit={() => navigate(`/pipeline-builder/pipelines/${pipeline.id}`)}
              onDuplicate={() => handleDuplicate(pipeline.id)}
              onDelete={() => handleDelete(pipeline.id)}
              onToggleFlag={() => handleToggleFlag(pipeline.id)}
              onDeploy={() => navigate(`/pipeline-builder/deploy?pipeline=${pipeline.id}`)}
              onMoveToTraining={() => navigate(`/pipeline-builder/training?pipeline=${pipeline.id}`)}
            />
          ))}
        </div>
      ) : pipelines.length === 0 ? (
        <Card className="border-dashed">
          <CardBody className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-surface-2">
              <Workflow size={24} className="text-text-muted" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary">No pipelines yet</h3>
            <p className="mt-1 max-w-xs text-xs text-text-muted">
              Create your first pipeline to start building visual processing workflows.
            </p>
            <Button
              className="mt-4"
              leftIcon={<Plus size={14} />}
              onClick={() => navigate("/pipeline-builder/pipelines/new")}
            >
              New Pipeline
            </Button>
          </CardBody>
        </Card>
      ) : (
        <Card className="border-dashed">
          <CardBody className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm text-text-muted">No pipelines match &ldquo;{search}&rdquo;</p>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
