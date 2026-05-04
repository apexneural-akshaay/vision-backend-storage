import { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, Check, ChevronRight, Rocket, Server, Monitor, Building2, Users,
  CheckCircle2, XCircle, AlertTriangle, Clock, FileText, RotateCcw,
} from "lucide-react";
import { Button, Card, CardHeader, CardTitle, CardBody, Badge, Progress } from "@vision/ui";
import { SearchBar } from "@/components/shared/SearchBar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { cn } from "@/lib/cn";
import { mockPipelines } from "@/data/mock/pipelines.mock";
import { mockClients } from "@/data/mock/clients.mock";
import { mockBranches } from "@/data/mock/branches.mock";
import { generateMacMinis } from "@/data/mock/mac-minis.mock";
import { relativeTime } from "@/utils/formatters";

type DeployStatus = "deploying" | "success" | "failed" | "skipped";

interface DeployLog {
  id: string;
  time: string;
  target: string;
  status: DeployStatus;
  message: string;
}

function makeLogId() {
  return `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function PipelineDeployPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const pipelineId = searchParams.get("pipeline");
  const pipeline = mockPipelines.find((p) => p.id === pipelineId) ?? mockPipelines[0];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);
  const [selectedMacIds, setSelectedMacIds] = useState<Set<string>>(new Set());
  const [logs, setLogs] = useState<DeployLog[]>([]);
  const [deploying, setDeploying] = useState(false);
  const [finished, setFinished] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutsRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const clients = mockClients.filter((c) => c.status === "active").slice(0, 10);
  const branches = useMemo(() => selectedClientId ? mockBranches.filter((b) => b.clientId === selectedClientId) : [], [selectedClientId]);
  const macs = useMemo(() => selectedBranchId ? generateMacMinis(selectedBranchId, selectedClientId ?? "") : [], [selectedBranchId, selectedClientId]);

  const toggleMac = (id: string) => setSelectedMacIds((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const stopDeploy = () => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    timeoutsRef.current.forEach((t) => clearTimeout(t));
    timeoutsRef.current.clear();
  };

  const startDeploy = () => {
    stopDeploy(); // guard against re-entry
    setStep(3);
    setDeploying(true);
    const targets = macs.filter((m) => selectedMacIds.has(m.id));
    let idx = 0;
    intervalRef.current = setInterval(() => {
      if (idx >= targets.length) {
        setDeploying(false);
        setFinished(true);
        if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
        return;
      }
      const t = targets[idx];
      setLogs((p) => [...p, { id: makeLogId(), time: new Date().toLocaleTimeString(), target: t.serial, status: "deploying", message: `Deploying ${pipeline.name} to ${t.serial}...` }]);
      const to = setTimeout(() => {
        timeoutsRef.current.delete(to);
        const fail = Math.random() < 0.1;
        setLogs((p) => [...p, { id: makeLogId(), time: new Date().toLocaleTimeString(), target: t.serial, status: fail ? "failed" : "success", message: fail ? `Failed: ${t.serial} — timeout` : `${pipeline.name} deployed to ${t.serial} in ${(1 + Math.random() * 3).toFixed(1)}s` }]);
      }, 600);
      timeoutsRef.current.add(to);
      idx++;
    }, 900);
  };

  useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [logs]);

  // Clean up any in-flight timers on unmount so we don't set state on an unmounted component.
  useEffect(() => () => stopDeploy(), []);

  const successCount = logs.filter((l) => l.status === "success").length;
  const failedCount = logs.filter((l) => l.status === "failed").length;

  return (
    <div className="space-y-6">
      <button onClick={() => navigate("/pipeline-builder/pipelines")} className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-accent"><ArrowLeft size={14} /> Back to Pipelines</button>

      {/* Pipeline info */}
      <Card variant="elevated">
        <CardBody className="flex items-center gap-4 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-muted"><Rocket size={18} className="text-accent" /></div>
          <div className="flex-1">
            <p className="text-sm font-bold text-text-primary">Deploy: {pipeline.name}</p>
            <p className="text-xs text-text-muted">{pipeline.description} &middot; {pipeline.nodeCount} nodes &middot; {pipeline.model}</p>
          </div>
          <StatusBadge status={pipeline.status} />
        </CardBody>
      </Card>

      {/* Steps indicator */}
      <div className="flex items-center justify-center gap-4 text-xs">
        {[["1", "Select Client"], ["2", "Select Branch & Macs"], ["3", "Deploy"]].map(([num, label], i) => (
          <div key={num} className="flex items-center gap-2">
            <div className={cn("flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold", step > Number(num) ? "border-accent bg-accent text-white" : step === Number(num) ? "border-accent text-accent" : "border-border text-text-muted")}>
              {step > Number(num) ? <Check size={12} /> : num}
            </div>
            <span className={cn(step === Number(num) ? "text-accent font-medium" : "text-text-muted")}>{label}</span>
            {i < 2 && <div className={cn("w-8 h-0.5 rounded", step > Number(num) ? "bg-accent" : "bg-border")} />}
          </div>
        ))}
      </div>

      {/* Step 1: Client */}
      {step === 1 && (
        <div className="space-y-3">
          {clients.map((c) => (
            <button key={c.id} onClick={() => { setSelectedClientId(c.id); setSelectedBranchId(null); setSelectedMacIds(new Set()); setStep(2); }} className={cn("flex w-full items-center gap-4 rounded-card border p-4 text-left transition-all hover:border-accent/30", selectedClientId === c.id ? "border-accent bg-accent/5" : "border-border bg-surface-1")}>
              <Users size={16} className="text-text-muted" />
              <div className="flex-1"><p className="text-sm font-semibold text-text-primary">{c.name}</p><p className="text-2xs text-text-muted">{c.region} &middot; {c.industry}</p></div>
              <span className="text-2xs text-text-muted">{c.branchCount} branches</span>
              <ChevronRight size={14} className="text-text-muted" />
            </button>
          ))}
        </div>
      )}

      {/* Step 2: Branch + Macs */}
      {step === 2 && selectedClientId && (
        <div className="space-y-4">
          <p className="text-xs text-text-muted">Select branch, then choose Mac Minis:</p>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {/* Branches */}
            <Card variant="elevated">
              <CardHeader><CardTitle className="text-sm">Branches</CardTitle></CardHeader>
              <CardBody className="p-2 max-h-[300px] overflow-y-auto space-y-1">
                {branches.map((b) => (
                  <button key={b.id} onClick={() => { setSelectedBranchId(b.id); setSelectedMacIds(new Set()); }} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors", selectedBranchId === b.id ? "bg-accent/10 text-accent" : "hover:bg-surface-2 text-text-secondary")}>
                    <Building2 size={14} />
                    <span className="text-xs font-medium flex-1">{b.name}</span>
                    <StatusBadge status={b.status} />
                  </button>
                ))}
              </CardBody>
            </Card>

            {/* Mac Minis */}
            <Card variant="elevated">
              <CardHeader><CardTitle className="text-sm">Mac Minis {selectedBranchId ? `(${macs.length})` : ""}</CardTitle></CardHeader>
              <CardBody className="p-2 space-y-1">
                {!selectedBranchId ? (
                  <p className="py-6 text-center text-xs text-text-muted">Select a branch first</p>
                ) : macs.map((m) => (
                  <button key={m.id} onClick={() => toggleMac(m.id)} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors", selectedMacIds.has(m.id) ? "bg-accent/10" : "hover:bg-surface-2")}>
                    <div className={cn("flex h-4 w-4 items-center justify-center rounded border-2", selectedMacIds.has(m.id) ? "border-accent bg-accent text-white" : "border-border")}>{selectedMacIds.has(m.id) && <Check size={10} />}</div>
                    <Monitor size={14} className="text-text-muted" />
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-text-primary">{m.serial}</p>
                      <p className="text-2xs text-text-muted">CPU {m.cpu}% &middot; GPU {m.gpu}% &middot; {m.cameraCount} cams</p>
                    </div>
                    <StatusBadge status={m.status} />
                  </button>
                ))}
              </CardBody>
            </Card>
          </div>

          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
            <Button leftIcon={<Rocket size={14} />} disabled={selectedMacIds.size === 0} onClick={startDeploy}>
              Deploy to {selectedMacIds.size} Mac Mini{selectedMacIds.size !== 1 ? "s" : ""}
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Deploy logs */}
      {step === 3 && (
        <div className="space-y-4">
          <Card variant="elevated">
            <CardBody className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {finished ? (failedCount === 0 ? <CheckCircle2 size={20} className="text-success" /> : <AlertTriangle size={20} className="text-warning" />) : <Rocket size={20} className="text-accent animate-pulse" />}
                  <p className="text-sm font-bold text-text-primary">{finished ? "Deploy Complete" : "Deploying..."}</p>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-success flex items-center gap-1"><CheckCircle2 size={12} /> {successCount}</span>
                  <span className="text-error flex items-center gap-1"><XCircle size={12} /> {failedCount}</span>
                </div>
              </div>
              <Progress value={finished ? 100 : Math.round(((successCount + failedCount) / selectedMacIds.size) * 100)} max={100} />
            </CardBody>
          </Card>

          <Card variant="elevated">
            <CardHeader><CardTitle className="text-sm flex items-center gap-2"><FileText size={14} /> Deploy Logs</CardTitle></CardHeader>
            <div ref={logRef} className="max-h-[300px] overflow-y-auto divide-y divide-border">
              {logs.map((l) => (
                <div key={l.id} className="flex items-start gap-3 px-4 py-2.5">
                  {l.status === "success" ? <CheckCircle2 size={13} className="text-success mt-0.5" /> : l.status === "failed" ? <XCircle size={13} className="text-error mt-0.5" /> : <Rocket size={13} className="text-accent mt-0.5 animate-pulse" />}
                  <div className="flex-1"><p className="text-xs font-mono text-text-primary">{l.message}</p><span className="text-2xs text-text-muted">{l.time}</span></div>
                  <Badge size="sm" color={l.status === "success" ? "success" : l.status === "failed" ? "error" : "default"}>{l.status}</Badge>
                </div>
              ))}
            </div>
          </Card>

          {finished && (
            <div className="flex justify-center gap-3">
              {failedCount > 0 && <Button variant="secondary" leftIcon={<RotateCcw size={14} />}>Retry Failed</Button>}
              <Button onClick={() => navigate("/pipeline-builder/pipelines")}>Back to Pipelines</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
