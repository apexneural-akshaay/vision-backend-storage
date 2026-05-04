import { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Rocket,
  Server,
  Monitor,
  Building2,
  Users,
  CheckCircle2,
  Brain,
  AlertTriangle,
  XCircle,
  Camera,
  Clock,
  FileText,
  RotateCcw,
  HardDrive,
  Plus,
  AlertOctagon,
} from "lucide-react";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  Badge,
  Progress,
} from "@vision/ui";
import { SearchBar } from "@/components/shared/SearchBar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { HealthRing } from "@/components/shared/HealthRing";
import { cn } from "@/lib/cn";
import { mockModels, type ZooModel } from "@/data/mock/models.mock";
import { mockClients, type Client } from "@/data/mock/clients.mock";
import { mockBranches, type Branch } from "@/data/mock/branches.mock";
import { generateMacMinis, type MacMini } from "@/data/mock/mac-minis.mock";
import { relativeTime } from "@/utils/formatters";

/* ══════════════════════════════════
   Constants
   ══════════════════════════════════ */

const MAX_MODELS = 30;
const MAX_CAMERAS_PER_MAC = 16;
const DISK_FULL_THRESHOLD = 85;

const STEPS = [
  { label: "Select Models", number: 1 },
  { label: "Select Client", number: 2 },
  { label: "Select Branch", number: 3 },
  { label: "Select Mac Mini", number: 4 },
  { label: "Deploy", number: 5 },
] as const;

type DeployStatus = "pending" | "deploying" | "success" | "failed" | "skipped";

interface DeployLogEntry {
  timestamp: string;
  targetName: string;
  modelName: string;
  status: DeployStatus;
  message: string;
  duration?: number;
}

/* ══════════════════════════════════
   Stepper
   ══════════════════════════════════ */

function Stepper({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center justify-center gap-0 px-6 py-4">
      {STEPS.map((step, i) => {
        const isCompleted = currentStep > step.number;
        const isCurrent = currentStep === step.number;
        const isLast = i === STEPS.length - 1;
        return (
          <div key={step.number} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-semibold transition-all duration-300",
                isCompleted && "border-accent bg-accent text-white",
                isCurrent && "border-accent bg-accent-muted text-accent shadow-[0_0_0_3px] shadow-accent/10",
                !isCompleted && !isCurrent && "border-border bg-surface-1 text-text-muted",
              )}>
                {isCompleted ? <Check size={14} /> : step.number}
              </div>
              <span className={cn("text-2xs font-medium whitespace-nowrap", isCurrent ? "text-accent" : isCompleted ? "text-text-primary" : "text-text-muted")}>
                {step.label}
              </span>
            </div>
            {!isLast && <div className={cn("mx-2 mt-[-16px] h-0.5 w-10 rounded-full transition-colors sm:w-16", isCompleted ? "bg-accent" : "bg-border")} />}
          </div>
        );
      })}
    </div>
  );
}

/* ══════════════════════════════════
   Step 1: Select Models
   ══════════════════════════════════ */

function StepSelectModels({ selectedIds, onToggle, onNext }: { selectedIds: Set<string>; onToggle: (id: string) => void; onNext: () => void }) {
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    if (!search.trim()) return mockModels;
    const q = search.toLowerCase();
    return mockModels.filter((m) => m.name.toLowerCase().includes(q) || m.subcategory.toLowerCase().includes(q) || m.backbone.toLowerCase().includes(q));
  }, [search]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-6 pb-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search models..." className="flex-1" />
        <span className="text-xs text-text-muted">{selectedIds.size} selected</span>
      </div>

      <div className="flex-1 overflow-y-auto px-6">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 pb-4">
          {filtered.map((m) => {
            const isSelected = selectedIds.has(m.id);
            return (
              <button key={m.id} onClick={() => onToggle(m.id)} className={cn(
                "group relative rounded-card border p-4 text-left transition-all duration-150",
                isSelected ? "border-accent bg-accent/5 shadow-sm" : "border-border bg-surface-1 hover:border-accent/30",
              )}>
                <div className={cn("absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full border-2", isSelected ? "border-accent bg-accent text-white" : "border-border group-hover:border-accent/40")}>
                  {isSelected && <Check size={12} />}
                </div>
                <h4 className="pr-6 text-sm font-semibold text-text-primary">{m.name}</h4>
                <div className="mt-1 flex items-center gap-1.5">
                  <Badge variant="accent" size="sm">{m.subcategory.includes(" > ") ? m.subcategory.split(" > ").pop() : m.subcategory}</Badge>
                  <Badge size="sm">{m.taskType}</Badge>
                </div>
                <p className="mt-2 text-xs text-text-muted line-clamp-1">{m.description}</p>
                <div className="mt-2 flex items-center gap-3 text-2xs text-text-muted">
                  <span className="tabular-nums">{m.accuracy}%</span>
                  <span className="tabular-nums">{m.latency}ms</span>
                  <span className="tabular-nums">{m.size}MB</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-border bg-surface-1 px-6 py-3 flex justify-end">
        <Button rightIcon={<ChevronRight size={14} />} onClick={onNext} disabled={selectedIds.size === 0}>
          Next — Select Client
        </Button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════
   Step 2: Select Client
   ══════════════════════════════════ */

function StepSelectClient({ selectedClientId, onSelect, onBack, onNext }: {
  selectedClientId: string | null;
  onSelect: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const [search, setSearch] = useState("");
  const clients = useMemo(() => {
    const active = mockClients.filter((c) => c.status === "active");
    if (!search.trim()) return active;
    const q = search.toLowerCase();
    return active.filter((c) => c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q) || c.region.toLowerCase().includes(q));
  }, [search]);

  return (
    <div className="flex h-full flex-col">
      <div className="px-6 pb-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search clients..." className="w-full" />
      </div>

      <div className="flex-1 overflow-y-auto px-6">
        <div className="flex flex-col gap-2 pb-4">
          {clients.map((c) => {
            const isSelected = selectedClientId === c.id;
            return (
              <button key={c.id} onClick={() => onSelect(c.id)} className={cn(
                "flex items-center gap-4 rounded-card border p-4 text-left transition-all",
                isSelected ? "border-accent bg-accent/5" : "border-border bg-surface-1 hover:border-accent/30",
              )}>
                <div className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2", isSelected ? "border-accent bg-accent text-white" : "border-border")}>
                  {isSelected && <Check size={12} />}
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-card bg-surface-3"><Users size={16} className="text-text-muted" /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-primary">{c.name}</p>
                  <p className="text-2xs text-text-muted">{c.region} &middot; {c.industry}</p>
                </div>
                <div className="hidden sm:flex items-center gap-4 text-2xs text-text-muted">
                  <span>{c.branchCount} branches</span>
                  <span>{c.macMiniCount} MACs</span>
                  <span>{c.cameraCount} cams</span>
                </div>
                <Badge size="sm" className="capitalize">{c.subscriptionPlan}</Badge>
                <StatusBadge status={c.status} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-border bg-surface-1 px-6 py-3 flex justify-between">
        <Button variant="ghost" leftIcon={<ChevronLeft size={14} />} onClick={onBack}>Back</Button>
        <Button rightIcon={<ChevronRight size={14} />} onClick={onNext} disabled={!selectedClientId}>Next — Select Branch</Button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════
   Step 3: Select Branch
   ══════════════════════════════════ */

function StepSelectBranch({ clientId, selectedBranchId, onSelect, onBack, onNext }: {
  clientId: string;
  selectedBranchId: string | null;
  onSelect: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const [search, setSearch] = useState("");
  const branches = useMemo(() => {
    let result = mockBranches.filter((b) => b.clientId === clientId);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((b) => b.name.toLowerCase().includes(q) || b.city.toLowerCase().includes(q));
    }
    return result;
  }, [clientId, search]);

  const client = mockClients.find((c) => c.id === clientId);

  return (
    <div className="flex h-full flex-col">
      <div className="px-6 pb-3 space-y-2">
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <Users size={12} /> <span className="font-medium text-text-secondary">{client?.name}</span> <ChevronRight size={10} /> <span>Select Branch</span>
        </div>
        <SearchBar value={search} onChange={setSearch} placeholder="Search branches..." className="w-full" />
      </div>

      <div className="flex-1 overflow-y-auto px-6">
        <div className="flex flex-col gap-2 pb-4">
          {branches.map((b) => {
            const isSelected = selectedBranchId === b.id;
            return (
              <button key={b.id} onClick={() => onSelect(b.id)} className={cn(
                "flex items-center gap-4 rounded-card border p-4 text-left transition-all",
                isSelected ? "border-accent bg-accent/5" : "border-border bg-surface-1 hover:border-accent/30",
              )}>
                <div className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2", isSelected ? "border-accent bg-accent text-white" : "border-border")}>
                  {isSelected && <Check size={12} />}
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-card bg-surface-3"><Building2 size={16} className="text-text-muted" /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-primary">{b.name}</p>
                  <p className="text-2xs text-text-muted">{b.city}</p>
                </div>
                <div className="hidden sm:flex items-center gap-4 text-2xs text-text-muted">
                  <span>{b.macMiniCount} MACs</span>
                  <span className="flex items-center gap-1"><Camera size={10} /> {b.activeCameras}/{b.cameraCount}</span>
                </div>
                <StatusBadge status={b.status} />
              </button>
            );
          })}
          {branches.length === 0 && (
            <div className="py-12 text-center text-xs text-text-muted">No branches found</div>
          )}
        </div>
      </div>

      <div className="border-t border-border bg-surface-1 px-6 py-3 flex justify-between">
        <Button variant="ghost" leftIcon={<ChevronLeft size={14} />} onClick={onBack}>Back</Button>
        <Button rightIcon={<ChevronRight size={14} />} onClick={onNext} disabled={!selectedBranchId}>Next — Select Mac Mini</Button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════
   Step 4: Select Mac Mini (with capacity alerts)
   ══════════════════════════════════ */

function StepSelectMac({ branchId, clientId, selectedMacIds, onToggle, onBack, onNext, totalModelSize }: {
  branchId: string;
  clientId: string;
  selectedMacIds: Set<string>;
  onToggle: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
  totalModelSize: number;
}) {
  const macs = useMemo(() => generateMacMinis(branchId, clientId), [branchId, clientId]);
  const branch = mockBranches.find((b) => b.id === branchId);
  const client = mockClients.find((c) => c.id === clientId);

  return (
    <div className="flex h-full flex-col">
      <div className="px-6 pb-3 space-y-2">
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <Users size={12} /> <span className="font-medium text-text-secondary">{client?.name}</span>
          <ChevronRight size={10} /> <span className="font-medium text-text-secondary">{branch?.name}</span>
          <ChevronRight size={10} /> <span>Select Mac Mini</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6">
        <div className="flex flex-col gap-4 pb-4">
          {macs.map((mac) => {
            const isSelected = selectedMacIds.has(mac.id);
            const camerasFull = mac.liveCameras >= MAX_CAMERAS_PER_MAC;
            const diskFull = mac.disk >= DISK_FULL_THRESHOLD;
            const isOffline = mac.status === "offline";
            const hasWarning = camerasFull || diskFull || isOffline;

            return (
              <div key={mac.id} className={cn(
                "rounded-card border transition-all",
                isSelected ? "border-accent bg-accent/5" : "border-border bg-surface-1 hover:border-accent/30",
              )}>
                {/* Main row */}
                <button onClick={() => onToggle(mac.id)} className="flex items-center gap-4 p-4 w-full text-left">
                  <div className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2", isSelected ? "border-accent bg-accent text-white" : "border-border")}>
                    {isSelected && <Check size={12} />}
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-surface-3"><Monitor size={18} className="text-text-muted" /></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text-primary">{mac.serial}</p>
                    <p className="text-2xs text-text-muted">{mac.os} &middot; {mac.ip} &middot; v{mac.appVersion}</p>
                  </div>
                  <StatusBadge status={mac.status} />
                </button>

                {/* Device metrics */}
                <div className="flex items-center justify-center gap-8 border-t border-border px-4 py-3">
                  <HealthRing value={mac.cpu} label="CPU" size={52} />
                  <HealthRing value={mac.ram} label="RAM" size={52} />
                  <HealthRing value={mac.gpu} label="GPU" size={52} />
                  <HealthRing value={mac.disk} label="Disk" size={52} />
                  <div className="text-center">
                    <p className={cn("text-lg font-bold tabular-nums", mac.liveCameras >= MAX_CAMERAS_PER_MAC ? "text-error" : "text-text-primary")}>{mac.liveCameras}/{mac.cameraCount}</p>
                    <p className="text-2xs text-text-muted">Cameras</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-text-secondary">{mac.uptime}</p>
                    <p className="text-2xs text-text-muted">Uptime</p>
                  </div>
                </div>

                {/* Warning alerts */}
                {hasWarning && (
                  <div className="border-t border-border px-4 py-2.5 space-y-1.5">
                    {camerasFull && (
                      <div className="flex items-center gap-2 rounded-md bg-error-muted px-3 py-1.5">
                        <AlertOctagon size={12} className="text-error shrink-0" />
                        <span className="text-2xs text-error">All {MAX_CAMERAS_PER_MAC} camera slots occupied — add a new Mac Mini to this branch for additional capacity</span>
                      </div>
                    )}
                    {diskFull && (
                      <div className="flex items-center gap-2 rounded-md bg-warning-muted px-3 py-1.5">
                        <HardDrive size={12} className="text-warning shrink-0" />
                        <span className="text-2xs text-warning">Disk usage at {mac.disk}% — deploying {totalModelSize}MB of models may fail. Free up storage or use a different device</span>
                      </div>
                    )}
                    {isOffline && (
                      <div className="flex items-center gap-2 rounded-md bg-error-muted px-3 py-1.5">
                        <AlertTriangle size={12} className="text-error shrink-0" />
                        <span className="text-2xs text-error">Device offline — deployment will be queued until it reconnects</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Add new Mac Mini prompt */}
          <div className="flex items-center gap-3 rounded-card border border-dashed border-border bg-surface-0 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-accent-muted">
              <Plus size={18} className="text-accent" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-text-primary">Need more capacity?</p>
              <p className="text-2xs text-text-muted">If existing Mac Minis are full, request a new device to be provisioned for this branch</p>
            </div>
            <Button size="sm" variant="secondary" leftIcon={<Plus size={12} />}>Request Mac Mini</Button>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-surface-1 px-6 py-3 flex justify-between">
        <Button variant="ghost" leftIcon={<ChevronLeft size={14} />} onClick={onBack}>Back</Button>
        <Button leftIcon={<Rocket size={14} />} onClick={onNext} disabled={selectedMacIds.size === 0}>
          Deploy to {selectedMacIds.size} Mac Mini{selectedMacIds.size !== 1 ? "s" : ""}
        </Button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════
   Step 5: Deploy & Logs
   ══════════════════════════════════ */

function StepDeployLogs({ selectedModelIds, selectedMacIds, branchId, clientId }: {
  selectedModelIds: Set<string>;
  selectedMacIds: Set<string>;
  branchId: string;
  clientId: string;
}) {
  const models = useMemo(() => mockModels.filter((m) => selectedModelIds.has(m.id)), [selectedModelIds]);
  const macs = useMemo(() => {
    const all = generateMacMinis(branchId, clientId);
    return all.filter((m) => selectedMacIds.has(m.id));
  }, [branchId, clientId, selectedMacIds]);
  const total = models.length * macs.length;
  const client = mockClients.find((c) => c.id === clientId);
  const branch = mockBranches.find((b) => b.id === branchId);

  const [logs, setLogs] = useState<DeployLogEntry[]>([]);
  const [progress, setProgress] = useState(0);
  const [finished, setFinished] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const processedRef = useRef(0);

  useEffect(() => {
    const pairs: { model: ZooModel; mac: MacMini }[] = [];
    for (const model of models) {
      for (const mac of macs) {
        pairs.push({ model, mac });
      }
    }

    let idx = 0;
    const interval = setInterval(() => {
      if (idx >= pairs.length) { setFinished(true); clearInterval(interval); return; }

      const { model, mac } = pairs[idx];
      const isOffline = mac.status === "offline";

      setLogs((prev) => [...prev, {
        timestamp: new Date().toISOString(),
        targetName: mac.serial,
        modelName: model.name,
        status: isOffline ? "skipped" : "deploying",
        message: isOffline
          ? `[${mac.serial}] Skipped ${model.name} — device offline`
          : `[${mac.serial}] Deploying ${model.name} (${model.size}MB)...`,
      }]);

      if (!isOffline) {
        setTimeout(() => {
          const failed = Math.random() < 0.08;
          const dur = 1.2 + Math.random() * 3.5;
          setLogs((prev) => [...prev, {
            timestamp: new Date().toISOString(),
            targetName: mac.serial,
            modelName: model.name,
            status: failed ? "failed" : "success",
            message: failed
              ? `[${mac.serial}] Failed: ${model.name} — timeout after ${dur.toFixed(1)}s, retry queued`
              : `[${mac.serial}] ${model.name} deployed successfully in ${dur.toFixed(1)}s`,
            duration: parseFloat(dur.toFixed(1)),
          }]);
          processedRef.current += 1;
          setProgress(Math.round((processedRef.current / total) * 100));
        }, 600 + Math.random() * 800);
      } else {
        processedRef.current += 1;
        setProgress(Math.round((processedRef.current / total) * 100));
      }

      idx++;
    }, 900);

    return () => clearInterval(interval);
  }, [models, macs, total]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  const successCount = logs.filter((l) => l.status === "success").length;
  const failedCount = logs.filter((l) => l.status === "failed").length;
  const skippedCount = logs.filter((l) => l.status === "skipped").length;

  const statusIcon: Record<DeployStatus, typeof CheckCircle2> = { pending: Clock, deploying: Rocket, success: CheckCircle2, failed: XCircle, skipped: AlertTriangle };
  const statusColor: Record<DeployStatus, string> = { pending: "text-text-muted", deploying: "text-accent", success: "text-success", failed: "text-error", skipped: "text-warning" };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-5">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <Users size={12} /> <span className="font-medium text-text-secondary">{client?.name}</span>
          <ChevronRight size={10} /> <span className="font-medium text-text-secondary">{branch?.name}</span>
          <ChevronRight size={10} /> <span className="font-medium text-text-secondary">{macs.map((m) => m.serial).join(", ")}</span>
        </div>

        {/* Progress */}
        <Card variant="elevated">
          <CardBody className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {finished ? (
                  failedCount === 0 ? <CheckCircle2 size={22} className="text-success" /> : <AlertTriangle size={22} className="text-warning" />
                ) : (
                  <Rocket size={22} className="text-accent animate-pulse" />
                )}
                <div>
                  <p className="text-sm font-bold text-text-primary">{finished ? (failedCount === 0 ? "Deployment Complete" : "Finished with Errors") : "Deploying..."}</p>
                  <p className="text-2xs text-text-muted">{progress}% — {processedRef.current}/{total} processed</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1 text-success"><CheckCircle2 size={12} /> {successCount}</span>
                <span className="flex items-center gap-1 text-error"><XCircle size={12} /> {failedCount}</span>
                <span className="flex items-center gap-1 text-warning"><AlertTriangle size={12} /> {skippedCount}</span>
              </div>
            </div>
            <Progress value={progress} max={100} />
          </CardBody>
        </Card>

        {/* Summary cards */}
        <div className="grid grid-cols-4 gap-3">
          <Card variant="elevated"><CardBody className="p-3 text-center"><p className="text-xl font-bold text-text-primary tabular-nums">{total}</p><p className="text-2xs text-text-muted">Total</p></CardBody></Card>
          <Card variant="elevated"><CardBody className="p-3 text-center"><p className="text-xl font-bold text-success tabular-nums">{successCount}</p><p className="text-2xs text-text-muted">Success</p></CardBody></Card>
          <Card variant="elevated"><CardBody className="p-3 text-center"><p className="text-xl font-bold text-error tabular-nums">{failedCount}</p><p className="text-2xs text-text-muted">Failed</p></CardBody></Card>
          <Card variant="elevated"><CardBody className="p-3 text-center"><p className="text-xl font-bold text-warning tabular-nums">{skippedCount}</p><p className="text-2xs text-text-muted">Skipped</p></CardBody></Card>
        </div>

        {/* Logs */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2"><FileText size={14} /> Deployment Logs</CardTitle>
            <Badge>{logs.length}</Badge>
          </CardHeader>
          <div ref={logRef} className="max-h-[350px] overflow-y-auto divide-y divide-border">
            {logs.map((log, i) => {
              const Icon = statusIcon[log.status];
              return (
                <div key={i} className="flex items-start gap-3 px-4 py-2.5">
                  <Icon size={14} className={cn("shrink-0 mt-0.5", statusColor[log.status])} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-text-primary font-mono">{log.message}</p>
                    <span className="text-2xs text-text-muted">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <Badge size="sm" color={log.status === "success" ? "success" : log.status === "failed" ? "error" : log.status === "skipped" ? "warning" : "default"}>
                    {log.status}
                  </Badge>
                </div>
              );
            })}
            {logs.length === 0 && <div className="py-8 text-center text-xs text-text-muted">Initializing deployment...</div>}
          </div>
        </Card>

        {finished && failedCount > 0 && (
          <div className="flex justify-center">
            <Button variant="secondary" leftIcon={<RotateCcw size={14} />}>Retry {failedCount} Failed</Button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════
   Main Page
   ══════════════════════════════════ */

export default function ModelDeployPage() {
  const [searchParams] = useSearchParams();
  const preselected = searchParams.get("models");

  const [step, setStep] = useState(() => preselected ? 2 : 1);
  const [selectedModelIds, setSelectedModelIds] = useState<Set<string>>(() => {
    if (preselected) {
      const ids = preselected.split(",").filter((id) => mockModels.some((m) => m.id === id));
      return new Set(ids);
    }
    return new Set();
  });
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);
  const [selectedMacIds, setSelectedMacIds] = useState<Set<string>>(new Set());

  const toggleModel = (id: string) => {
    setSelectedModelIds((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };
  const toggleMac = (id: string) => {
    setSelectedMacIds((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const totalModelSize = useMemo(() => {
    return mockModels.filter((m) => selectedModelIds.has(m.id)).reduce((s, m) => s + m.size, 0);
  }, [selectedModelIds]);

  return (
    <div className="flex h-full flex-col bg-surface-0">
      {/* Header */}
      <div className="shrink-0 border-b border-border bg-surface-1 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-card bg-accent-muted"><Rocket size={20} className="text-accent" /></div>
          <div>
            <h1 className="text-lg font-bold text-text-primary">Deploy Models</h1>
            <p className="text-xs text-text-muted">Select models, choose targets, and deploy</p>
          </div>
        </div>
      </div>

      {/* Stepper */}
      <div className="shrink-0"><Stepper currentStep={step} /></div>

      {/* Step content — takes remaining height, each step handles its own scrolling */}
      <div className="flex-1 min-h-0">
        {step === 1 && <StepSelectModels selectedIds={selectedModelIds} onToggle={toggleModel} onNext={() => setStep(2)} />}
        {step === 2 && <StepSelectClient selectedClientId={selectedClientId} onSelect={setSelectedClientId} onBack={() => setStep(1)} onNext={() => { setSelectedBranchId(null); setSelectedMacIds(new Set()); setStep(3); }} />}
        {step === 3 && selectedClientId && <StepSelectBranch clientId={selectedClientId} selectedBranchId={selectedBranchId} onSelect={setSelectedBranchId} onBack={() => setStep(2)} onNext={() => { setSelectedMacIds(new Set()); setStep(4); }} />}
        {step === 4 && selectedClientId && selectedBranchId && <StepSelectMac branchId={selectedBranchId} clientId={selectedClientId} selectedMacIds={selectedMacIds} onToggle={toggleMac} onBack={() => setStep(3)} onNext={() => setStep(5)} totalModelSize={totalModelSize} />}
        {step === 5 && selectedClientId && selectedBranchId && <StepDeployLogs selectedModelIds={selectedModelIds} selectedMacIds={selectedMacIds} branchId={selectedBranchId} clientId={selectedClientId} />}
      </div>
    </div>
  );
}
