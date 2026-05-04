import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2, GitBranch, Camera, Monitor, ShieldAlert, Activity,
  AlertTriangle, AlertOctagon, Info, ArrowRight, RefreshCw,
  Cpu, HardDrive, Radio, TrendingUp, CheckCircle2, XCircle,
  ChevronRight, Zap, Globe, HardHat, Flame, Wrench, Car, Filter,
} from "lucide-react";
import { Badge, Button, Card, CardBody, CardHeader, CardTitle } from "@vision/ui";
import { cn } from "@/lib/cn";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { mockClients } from "@/data/mock/clients.mock";
import { mockAlerts } from "@/data/mock/alerts.mock";
import { mockRecentEvents, type PipelineType } from "@/data/mock/feed-events.mock";
import { mockIncidents } from "@/data/mock/ops.mock";
import { relativeTime } from "@/utils/formatters";

/* ─── derived per-client compute ──────────────────────────────── */
function clientLoad(i: number) {
  const loads = [78, 22, 94, 52, 61, 43, 88, 35, 71, 48, 65, 29, 82, 57, 39, 76, 54, 67, 41, 83];
  return loads[i % loads.length];
}
function clientLatency(i: number) {
  const lat = [14, 142, 8, 22, 18, 31, 9, 44, 27, 16, 55, 12, 38, 19, 67, 11, 24, 48, 33, 7];
  return lat[i % lat.length];
}
function clientPipelines(i: number) {
  return [4, 2, 6, 3, 5, 2, 4, 3, 6, 2, 4, 3, 5, 2, 4, 6, 3, 5, 2, 4][i % 20];
}

const planVariant: Record<string, "accent" | "info" | "default"> = {
  enterprise: "accent",
  professional: "info",
  starter: "default",
};

const regionShort: Record<string, string> = {
  "North America": "NA",
  "Europe": "EU",
  "Asia Pacific": "APAC",
  "Middle East": "ME",
  "South America": "SA",
};

/* ─── triage severity ──────────────────────────────────────────── */
const triageColor: Record<string, string> = {
  critical: "border-l-error bg-error/5",
  warning:  "border-l-warning bg-warning/5",
  info:     "border-l-info bg-info/5",
};
const triageLabel: Record<string, string> = {
  critical: "text-error",
  warning:  "text-warning",
  info:     "text-info",
};
const triageDot: Record<string, string> = {
  critical: "bg-error animate-pulse",
  warning:  "bg-warning",
  info:     "bg-info",
};

/* ─── pipeline metadata ────────────────────────────────────────── */
const PIPELINE_META: Record<PipelineType, { label: string; icon: typeof HardHat; pill: string; text: string }> = {
  ppe:     { label: "PPE",          icon: HardHat,    pill: "bg-warning/15 border-warning/30",   text: "text-warning" },
  fire:    { label: "Fire & Smoke", icon: Flame,      pill: "bg-error/15 border-error/30",       text: "text-error"   },
  defect:  { label: "Defect",       icon: Wrench,     pill: "bg-purple-500/15 border-purple-500/30", text: "text-purple-400" },
  vehicle: { label: "Vehicle",      icon: Car,        pill: "bg-info/15 border-info/30",         text: "text-info"    },
  access:  { label: "Access Ctrl",  icon: ShieldAlert, pill: "bg-accent/15 border-accent/30",   text: "text-accent"  },
};

/* ═══════════════════════════════════
   KPI Card
   ═══════════════════════════════════ */
function KpiCard({
  label, value, sub, icon: Icon, accent = false, critical = false,
}: {
  label: string; value: string | number; sub?: string;
  icon: typeof Building2; accent?: boolean; critical?: boolean;
}) {
  return (
    <div className={cn(
      "flex flex-col gap-2 rounded-xl border p-5 transition-colors",
      critical ? "border-error/40 bg-error/5" : accent ? "border-accent/30 bg-accent-muted/30" : "border-border bg-surface-1",
    )}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-text-muted">{label}</span>
        <div className={cn(
          "flex h-8 w-8 items-center justify-center rounded-lg",
          critical ? "bg-error/15" : accent ? "bg-accent-muted" : "bg-surface-3",
        )}>
          <Icon size={15} className={critical ? "text-error" : accent ? "text-accent" : "text-text-muted"} />
        </div>
      </div>
      <p className={cn(
        "text-3xl font-bold tabular-nums leading-none tracking-tight",
        critical ? "text-error" : "text-text-primary",
      )}>{value}</p>
      {sub && <p className="text-2xs text-text-muted">{sub}</p>}
    </div>
  );
}

/* ═══════════════════════════════════
   Load Bar
   ═══════════════════════════════════ */
function LoadBar({ value }: { value: number }) {
  const color = value >= 90 ? "bg-error" : value >= 70 ? "bg-warning" : "bg-success";
  const label = value >= 90 ? "CRITICAL" : value >= 70 ? "HIGH LOAD" : value >= 40 ? "STANDARD" : "LOW LOAD";
  const labelColor = value >= 90 ? "text-error" : value >= 70 ? "text-warning" : value >= 40 ? "text-text-muted" : "text-success";
  return (
    <div className="flex items-center gap-2 min-w-[120px]">
      <div className="flex-1 h-1.5 rounded-full bg-surface-3 overflow-hidden">
        <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${value}%` }} />
      </div>
      <div className="flex items-center gap-1.5 min-w-[80px]">
        <span className="text-xs font-semibold tabular-nums text-text-primary">{value}%</span>
        <span className={cn("text-[9px] font-bold uppercase tracking-wide", labelColor)}>{label}</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════
   Triage Card
   ═══════════════════════════════════ */
function TriageCard({ alert }: { alert: typeof mockAlerts[0] }) {
  return (
    <div className={cn("border-l-2 rounded-r-lg px-3 py-2.5 space-y-1", triageColor[alert.severity])}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className={cn("h-1.5 w-1.5 rounded-full shrink-0 mt-0.5", triageDot[alert.severity])} />
          <span className={cn("text-[10px] font-bold uppercase tracking-widest", triageLabel[alert.severity])}>
            {alert.severity}
          </span>
        </div>
        <span className="text-[10px] text-text-muted tabular-nums shrink-0">{relativeTime(alert.timestamp)}</span>
      </div>
      <p className="text-xs font-semibold text-text-primary leading-snug">{alert.title}</p>
      <p className="text-[11px] leading-relaxed text-text-muted line-clamp-2">{alert.message}</p>
      <div className="flex items-center justify-between pt-0.5">
        <span className="text-[10px] font-mono text-text-muted">{alert.deviceSerial}</span>
        <span className="text-[10px] text-text-muted truncate max-w-[100px]">{alert.clientName.split(" ")[0]}</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════
   Main Page
   ═══════════════════════════════════ */
export default function DeploymentDashboardPage() {
  const navigate = useNavigate();
  const [tick, setTick] = useState(0);
  const [pipelineFilter, setPipelineFilter] = useState<PipelineType | "all">("all");

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 4000);
    return () => clearInterval(id);
  }, []);

  const stats = useMemo(() => {
    const totalClients   = mockClients.length;
    const activeClients  = mockClients.filter((c) => c.status === "active").length;
    const totalMacs      = mockClients.reduce((s, c) => s + c.macMiniCount, 0);
    const totalCameras   = mockClients.reduce((s, c) => s + c.cameraCount, 0);
    const totalBranches  = mockClients.reduce((s, c) => s + c.branchCount, 0);
    const criticalAlerts = mockAlerts.filter((a) => a.severity === "critical" && !a.resolved).length;
    const openIncidents  = mockIncidents.filter((i) => i.status === "open").length;
    return { totalClients, activeClients, totalMacs, totalCameras, totalBranches, criticalAlerts, openIncidents };
  }, []);

  const triageAlerts = useMemo(() =>
    [...mockAlerts]
      .filter((a) => !a.resolved)
      .sort((a, b) => {
        const order = { critical: 0, warning: 1, info: 2 };
        return order[a.severity] - order[b.severity];
      })
      .slice(0, 8)
  , []);

  const detectionStream = useMemo(() => {
    const base = pipelineFilter === "all"
      ? mockRecentEvents
      : mockRecentEvents.filter((e) => e.pipeline === pipelineFilter);
    return base.slice(0, 14);
  }, [pipelineFilter]);

  return (
    <div className="flex flex-col gap-6">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-success">Live</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">Deployment Mission Control</h1>
          <p className="text-xs text-text-muted mt-0.5">
            Real-time AI pipeline health across all client organizations and edge nodes
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" leftIcon={<RefreshCw size={13} />}>Refresh</Button>
          <Button size="sm" leftIcon={<Globe size={13} />} onClick={() => navigate("/client-deployments/clients")}>
            All Clients
          </Button>
        </div>
      </div>

      {/* ── KPI Strip ──────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <KpiCard label="Total Clients"    value={stats.totalClients}              icon={Building2}   />
        <KpiCard label="Active MAC Units" value={stats.totalMacs.toLocaleString()} sub={`${stats.activeClients} active orgs`} icon={Monitor} accent />
        <KpiCard label="Active Cameras"   value={stats.totalCameras.toLocaleString()} sub="across all sites" icon={Camera} />
        <KpiCard label="Total Sites"      value={stats.totalBranches.toLocaleString()} icon={GitBranch} />
        <KpiCard label="Critical Alerts"  value={stats.criticalAlerts}            sub={`${stats.openIncidents} open incidents`} icon={ShieldAlert} critical={stats.criticalAlerts > 0} />
      </div>

      {/* ── Main two-column layout ─────────────────────────── */}
      <div className="flex gap-4 items-start">

        {/* LEFT — Client Organization Matrix */}
        <div className="flex-1 min-w-0 space-y-4">
          <Card variant="elevated">
            <CardHeader>
              <div className="flex items-center gap-2">
                <CardTitle>Client Organization Matrix</CardTitle>
                <span className="rounded-full bg-surface-3 px-2 py-0.5 text-2xs font-semibold tabular-nums">
                  {mockClients.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xs text-text-muted">Showing 1–{mockClients.length} of {mockClients.length} accounts</span>
                <Button variant="ghost" size="sm" rightIcon={<ChevronRight size={12} />}
                  onClick={() => navigate("/client-deployments/clients")}>
                  Full Registry
                </Button>
              </div>
            </CardHeader>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    {["Organization", "Region", "Sites / MACs", "MAC Unit Load", "Pipelines", "Plan", "Status", ""].map((h) => (
                      <th key={h} className="px-4 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wider text-text-muted first:pl-5 last:pr-5">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mockClients.map((client, i) => {
                    const load     = clientLoad(i);
                    const latency  = clientLatency(i);
                    const pipes    = clientPipelines(i);
                    const isCrit   = load >= 90;
                    const isDegraded = load >= 70 && load < 90;

                    return (
                      <tr
                        key={client.id}
                        className={cn(
                          "group border-b border-border/50 transition-colors last:border-0",
                          isCrit ? "bg-error/3 hover:bg-error/6" : "hover:bg-surface-1",
                        )}
                      >
                        {/* Org name */}
                        <td className="py-3 pl-5 pr-4">
                          <div className="flex items-center gap-2.5">
                            <div className={cn(
                              "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold",
                              isCrit ? "bg-error/15 text-error" : "bg-surface-3 text-text-secondary",
                            )}>
                              {client.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-text-primary leading-tight">{client.name}</p>
                              <p className="text-[10px] text-text-muted">{client.industry}</p>
                            </div>
                          </div>
                        </td>

                        {/* Region */}
                        <td className="px-4 py-3">
                          <span className="rounded bg-surface-3 px-1.5 py-0.5 text-[10px] font-bold text-text-muted">
                            {regionShort[client.region] ?? client.region}
                          </span>
                        </td>

                        {/* Sites / MACs */}
                        <td className="px-4 py-3">
                          <div className="text-xs text-text-primary">
                            <span className="font-semibold tabular-nums">{client.branchCount}</span>
                            <span className="text-text-muted"> sites</span>
                          </div>
                          <div className="text-[10px] text-text-muted tabular-nums">{client.macMiniCount} MACs</div>
                        </td>

                        {/* Load bar */}
                        <td className="px-4 py-3">
                          <LoadBar value={load} />
                        </td>

                        {/* Pipelines */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <Activity size={11} className="text-accent" />
                            <span className="text-xs font-semibold tabular-nums text-text-primary">{pipes}</span>
                            <span className="text-[10px] text-text-muted">active</span>
                          </div>
                          <div className="text-[10px] text-text-muted tabular-nums mt-0.5">{latency}ms avg</div>
                        </td>

                        {/* Plan */}
                        <td className="px-4 py-3">
                          <Badge variant={planVariant[client.subscriptionPlan]} size="sm">
                            {client.subscriptionPlan}
                          </Badge>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <span className={cn(
                              "h-2 w-2 rounded-full",
                              isCrit ? "bg-error animate-pulse" : isDegraded ? "bg-warning" : client.status === "active" ? "bg-success" : "bg-surface-3",
                            )} />
                            <span className={cn(
                              "text-[10px] font-bold uppercase tracking-wide",
                              isCrit ? "text-error" : isDegraded ? "text-warning" : client.status === "active" ? "text-success" : "text-text-muted",
                            )}>
                              {isCrit ? "CRITICAL" : isDegraded ? "DEGRADED" : client.status === "active" ? "ACTIVE" : "INACTIVE"}
                            </span>
                          </div>
                          <div className="text-[10px] text-text-muted mt-0.5">{client.onlinePercent}% online</div>
                        </td>

                        {/* Action */}
                        <td className="py-3 pl-2 pr-5">
                          <button
                            onClick={() => navigate(`/client-deployments/clients/${client.id}`)}
                            className="flex items-center gap-1 rounded-button px-2.5 py-1 text-[10px] font-semibold text-text-muted opacity-0 transition-all hover:bg-accent-muted hover:text-accent group-hover:opacity-100"
                          >
                            VIEW <ArrowRight size={10} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* ── Live Detection Stream ───────────────────────── */}
          <Card variant="elevated">
            <CardHeader>
              <div className="flex items-center gap-2">
                <CardTitle>Live Detection Stream</CardTitle>
                <div className="flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2 py-0.5">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
                  <span className="text-[10px] font-bold text-success">LIVE</span>
                </div>
              </div>
              <span className="text-2xs text-text-muted">Latest detections across all pipelines and client cameras</span>
            </CardHeader>

            {/* Pipeline filter pills */}
            <div className="flex items-center gap-2 px-5 pb-3 flex-wrap">
              <Filter size={11} className="text-text-muted shrink-0" />
              <button
                onClick={() => setPipelineFilter("all")}
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition-colors",
                  pipelineFilter === "all"
                    ? "border-accent bg-accent text-white"
                    : "border-border text-text-muted hover:border-accent/50 hover:text-accent",
                )}>
                All Pipelines
              </button>
              {(Object.entries(PIPELINE_META) as [PipelineType, typeof PIPELINE_META[PipelineType]][]).map(([key, meta]) => {
                const Icon = meta.icon;
                return (
                  <button
                    key={key}
                    onClick={() => setPipelineFilter(key)}
                    className={cn(
                      "flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition-colors",
                      pipelineFilter === key
                        ? cn(meta.pill, meta.text, "border-current")
                        : "border-border text-text-muted hover:border-accent/50 hover:text-accent",
                    )}>
                    <Icon size={10} />
                    {meta.label}
                  </button>
                );
              })}
            </div>

            <div className="overflow-x-auto border-t border-border">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    {["Timestamp", "Pipeline", "Camera", "Detection", "Confidence", "Ack", "Status"].map((h) => (
                      <th key={h} className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-text-muted first:pl-5 last:pr-5">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {detectionStream.map((evt) => {
                    const meta = PIPELINE_META[evt.pipeline];
                    const Icon = meta.icon;
                    return (
                      <tr key={evt.id} className="border-b border-border/50 last:border-0 hover:bg-surface-1 transition-colors">
                        <td className="py-2.5 pl-5 pr-3">
                          <span className="font-mono text-[11px] text-text-muted">
                            {new Date(evt.timestamp).toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className={cn("flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold w-fit", meta.pill, meta.text)}>
                            <Icon size={9} />
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="font-mono text-[11px] text-text-secondary truncate max-w-[100px] block">{evt.cameraId.split("-").slice(-3).join("-")}</span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className={cn("text-xs font-semibold", meta.text)}>
                            {evt.label.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2">
                            <div className="h-1 w-14 rounded-full bg-surface-3 overflow-hidden">
                              <div
                                className={cn("h-full rounded-full", evt.confidence >= 85 ? "bg-success" : "bg-warning")}
                                style={{ width: `${evt.confidence}%` }}
                              />
                            </div>
                            <span className="text-[11px] font-mono text-text-muted tabular-nums">{evt.confidence}%</span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          {evt.acknowledged
                            ? <span className="flex items-center gap-1 text-[11px] text-success"><CheckCircle2 size={11} />ACK</span>
                            : <span className="flex items-center gap-1 text-[11px] text-warning"><XCircle size={11} />PENDING</span>
                          }
                        </td>
                        <td className="py-2.5 pl-3 pr-5">
                          <span className={cn(
                            "rounded px-1.5 py-0.5 text-[10px] font-bold",
                            evt.severity === "critical" ? "bg-error/15 text-error"
                            : evt.severity === "warning" ? "bg-warning/15 text-warning"
                            : "bg-info/15 text-info",
                          )}>
                            {evt.severity === "critical" ? "CRIT" : evt.severity === "warning" ? "WARN" : "INFO"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* RIGHT — Global Health Triage */}
        <div className="w-72 shrink-0 space-y-3">

          {/* Triage Header */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-text-primary">Global Health Triage</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-error/30 bg-error/10 px-2 py-0.5">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-error" />
              <span className="text-[10px] font-bold text-error">LIVE</span>
            </div>
          </div>
          <p className="text-[11px] text-text-muted px-1">
            Cross-client incident prioritization across all AI pipelines. Auto-detected via telemetry anomalies.
          </p>

          {/* Incident count summary */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Critical", count: mockAlerts.filter(a => a.severity === "critical" && !a.resolved).length, color: "text-error", bg: "bg-error/10 border-error/20" },
              { label: "Warning",  count: mockAlerts.filter(a => a.severity === "warning"  && !a.resolved).length, color: "text-warning", bg: "bg-warning/10 border-warning/20" },
              { label: "Info",     count: mockAlerts.filter(a => a.severity === "info"     && !a.resolved).length, color: "text-info", bg: "bg-info/10 border-info/20" },
            ].map((s) => (
              <div key={s.label} className={cn("flex flex-col items-center gap-0.5 rounded-lg border py-2", s.bg)}>
                <span className={cn("text-xl font-bold tabular-nums", s.color)}>{s.count}</span>
                <span className={cn("text-[9px] font-bold uppercase tracking-wider", s.color)}>{s.label}</span>
              </div>
            ))}
          </div>

          {/* Triage cards */}
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-0.5">
            {triageAlerts.map((alert) => (
              <TriageCard key={alert.id} alert={alert} />
            ))}
          </div>

          {/* AI Analyst */}
          <div className="rounded-xl border border-accent/30 bg-accent-muted/30 p-3 space-y-2">
            <div className="flex items-center gap-1.5">
              <Zap size={13} className="text-accent" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-accent">AI Analyst</span>
            </div>
            <p className="text-[11px] leading-relaxed text-text-secondary">
              {mockAlerts.filter(a => a.category === "pipeline" && !a.resolved).length} pipeline failures detected in the last hour.
              Highest risk: <span className="font-semibold text-text-primary">
                {mockAlerts.find(a => a.severity === "critical" && !a.resolved)?.clientName?.split(" ")[0] ?? "—"}
              </span>. Recommend prioritizing OOM incidents — consider upgrading inference engine memory allocation.
            </p>
            <div className="flex items-center gap-1.5">
              <TrendingUp size={11} className="text-text-muted" />
              <span className="text-[10px] text-text-muted">
                System load is {Math.floor(10 + (tick % 5) * 2)}% higher than predicted for this time window.
              </span>
            </div>
          </div>

          {/* Ops incidents summary */}
          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Open Incidents</CardTitle>
              <Badge color={stats.openIncidents > 5 ? "error" : "warning"}>{stats.openIncidents}</Badge>
            </CardHeader>
            <CardBody className="space-y-2 pt-0">
              {mockIncidents.filter(i => i.status === "open").slice(0, 4).map((inc) => (
                <div key={inc.id} className="flex items-start gap-2">
                  <span className={cn(
                    "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
                    inc.severity === "critical" ? "bg-error" : inc.severity === "warning" ? "bg-warning" : "bg-info",
                  )} />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-text-primary leading-snug truncate">{inc.title}</p>
                    <p className="text-[10px] text-text-muted">{inc.deviceSerial} &middot; {relativeTime(inc.timestamp)}</p>
                  </div>
                </div>
              ))}
              <button
                onClick={() => navigate("/ops/overview")}
                className="flex w-full items-center justify-center gap-1 rounded-button border border-border py-1.5 text-[11px] font-medium text-text-muted transition-colors hover:border-accent/40 hover:text-accent"
              >
                View All Ops <ArrowRight size={11} />
              </button>
            </CardBody>
          </Card>

        </div>
      </div>
    </div>
  );
}
