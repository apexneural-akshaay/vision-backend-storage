import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Rocket,
  AlertOctagon,
  WifiOff,
  XCircle,
  Info,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  X,
  FileText,
  Activity,
} from "lucide-react";
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  Button,
  Badge,
  Progress,
  Table,
  TableHead,
  TableTh,
  TableBody,
  TableRow,
  TableCell,
  TableEmpty,
  Tooltip,
} from "@vision/ui";
import { cn } from "@/lib/cn";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { mockIncidents, mockJobs, type Incident, type DeploymentJob } from "@/data/mock/ops.mock";
import { mockDevices } from "@/data/mock/devices.mock";
import { relativeTime, formatDate } from "@/utils/formatters";

/* ── Severity icons ── */
function SeverityIcon({ severity }: { severity: Incident["severity"] }) {
  if (severity === "critical") {
    return (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-error-muted">
        <AlertOctagon size={14} className="text-error" />
      </div>
    );
  }
  if (severity === "warning") {
    return (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-warning-muted">
        <AlertTriangle size={14} className="text-warning" />
      </div>
    );
  }
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-info-muted">
      <Info size={14} className="text-info" />
    </div>
  );
}

/* ── Job progress color ── */
function jobProgressColor(status: DeploymentJob["status"]): string | undefined {
  if (status === "complete") return "var(--success)";
  if (status === "failed") return "var(--error)";
  if (status === "cancelled") return "var(--text-muted)";
  if (status === "running") return "var(--accent)";
  return undefined;
}

/* ── Health tile color ── */
function healthTileColor(device: (typeof mockDevices)[0]): "green" | "amber" | "red" {
  if (device.status === "offline") return "red";
  if (device.cpu > 80 || device.ram > 80 || device.gpu > 80) return "red";
  if (device.cpu >= 60 || device.ram >= 60 || device.gpu >= 60) return "amber";
  return "green";
}

const tileColorMap = {
  green: "bg-success",
  amber: "bg-warning",
  red: "bg-error",
} as const;

/* ── OpsPage ── */
export default function OpsPage() {
  const navigate = useNavigate();
  const [incidentTab, setIncidentTab] = useState<"all" | "open" | "resolved">("all");
  const [severityFilter, setSeverityFilter] = useState<"all" | "info" | "warning" | "critical">("all");
  const [expandedIncident, setExpandedIncident] = useState<string | null>(null);

  /* ── KPI stats ── */
  const activeDeployments = mockJobs.filter((j) => j.status === "running").length;
  const failedJobs = mockJobs.filter((j) => j.status === "failed").length;
  const criticalAlerts = mockIncidents.filter((i) => i.severity === "critical").length;
  const offlineDevices = mockDevices.filter((d) => d.status === "offline").length;

  /* ── Filtered incidents ── */
  const filteredIncidents = useMemo(() => {
    let result = mockIncidents;
    if (incidentTab === "open") result = result.filter((i) => i.status === "open");
    if (incidentTab === "resolved") result = result.filter((i) => i.status === "resolved");
    if (severityFilter !== "all") result = result.filter((i) => i.severity === severityFilter);
    return result;
  }, [incidentTab, severityFilter]);

  /* ── Health tiles (first 20 devices) ── */
  const healthDevices = mockDevices.slice(0, 20);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations"
        description="Deployment jobs, incident management, and system health overview"
        icon={
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-muted">
            <Activity size={20} className="text-accent" />
          </div>
        }
      />

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Active Deployments"
          value={activeDeployments}
          icon={Rocket}
          className="border-l-2 border-l-accent"
        />
        <StatCard
          label="Failed Jobs"
          value={failedJobs}
          icon={XCircle}
          className="border-l-2 border-l-error"
        />
        <StatCard
          label="Critical Alerts"
          value={criticalAlerts}
          icon={AlertOctagon}
          className="border-l-2 border-l-error"
        />
        <StatCard
          label="Offline Devices"
          value={offlineDevices}
          icon={WifiOff}
          className="border-l-2 border-l-warning"
        />
      </div>

      {/* Section 1: Deployment Job Queue */}
      <Card variant="elevated">
        <CardHeader>
          <CardTitle>Deployment Job Queue</CardTitle>
          <div className="flex items-center gap-2">
            <Badge>{mockJobs.length} jobs</Badge>
            <Badge>{activeDeployments} running</Badge>
          </div>
        </CardHeader>
        <Table>
          <TableHead>
            <tr>
              <TableTh>Job ID</TableTh>
              <TableTh>Type</TableTh>
              <TableTh>Target</TableTh>
              <TableTh>Status</TableTh>
              <TableTh className="w-40">Progress</TableTh>
              <TableTh>Started</TableTh>
              <TableTh>ETA</TableTh>
              <TableTh>Actions</TableTh>
            </tr>
          </TableHead>
          <TableBody>
            {mockJobs.map((job) => (
              <TableRow key={job.id}>
                <TableCell>
                  <span className="font-mono text-xs font-semibold text-accent">{job.id}</span>
                </TableCell>
                <TableCell>
                  <span className="text-sm font-medium text-text-primary">{job.type}</span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-text-secondary">{job.target}</span>
                </TableCell>
                <TableCell>
                  <StatusBadge status={job.status === "complete" ? "completed" : job.status} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Progress
                      value={job.progress}
                      size="sm"
                      color={jobProgressColor(job.status)}
                      className="flex-1"
                    />
                    <span className="w-8 text-right font-mono text-2xs text-text-muted">
                      {job.progress}%
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-2xs text-text-muted">{relativeTime(job.startedAt)}</span>
                </TableCell>
                <TableCell>
                  <span className="text-2xs text-text-muted">{job.eta ?? "---"}</span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm">
                      <FileText size={12} />
                      Logs
                    </Button>
                    {(job.status === "running" || job.status === "queued") && (
                      <Button variant="ghost" size="sm" className="text-error hover:text-error">
                        <X size={12} />
                        Cancel
                      </Button>
                    )}
                    {job.status === "failed" && (
                      <Button variant="ghost" size="sm" className="text-warning hover:text-warning">
                        <RotateCcw size={12} />
                        Retry
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Section 2: Incident Log */}
      <Card variant="elevated">
        <CardHeader>
          <CardTitle>Incident Log</CardTitle>
          <div className="flex items-center gap-2">
            {/* Status tabs */}
            <div className="flex items-center gap-0 rounded-button border border-border bg-surface-0 p-0.5">
              {(["all", "open", "resolved"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setIncidentTab(tab)}
                  className={cn(
                    "rounded px-3 py-1 text-xs font-medium capitalize transition-colors",
                    incidentTab === tab
                      ? "bg-accent text-white"
                      : "text-text-muted hover:text-text-primary",
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
            {/* Severity filter */}
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as typeof severityFilter)}
              className="rounded-input border border-border bg-surface-1 px-3 py-1.5 text-xs text-text-primary focus:border-accent focus:outline-none"
            >
              <option value="all">All Severities</option>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </CardHeader>
        <CardBody className="space-y-0 p-0">
          {filteredIncidents.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Info size={32} className="text-text-muted/30" />
              <p className="mt-2 text-sm text-text-muted">No incidents match your filters</p>
            </div>
          )}
          {filteredIncidents.map((incident, idx) => {
            const isExpanded = expandedIncident === incident.id;
            return (
              <div
                key={incident.id}
                className={cn(
                  "border-b border-border last:border-b-0 transition-colors",
                  isExpanded ? "bg-surface-2/30" : "hover:bg-surface-2/20",
                )}
              >
                <button
                  onClick={() => setExpandedIncident(isExpanded ? null : incident.id)}
                  className="flex w-full items-start gap-3 px-5 py-3.5 text-left"
                >
                  <SeverityIcon severity={incident.severity} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-text-primary">{incident.title}</p>
                      <StatusBadge status={incident.status} />
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-2xs text-text-muted">
                      <span className="font-mono">{incident.deviceSerial}</span>
                      <span>&middot;</span>
                      <span>{incident.clientName}</span>
                      <span>&middot;</span>
                      <span>{relativeTime(incident.timestamp)}</span>
                    </div>
                  </div>
                  <div className="shrink-0 pt-1">
                    {isExpanded ? (
                      <ChevronDown size={14} className="text-text-muted" />
                    ) : (
                      <ChevronRight size={14} className="text-text-muted" />
                    )}
                  </div>
                </button>
                {isExpanded && (
                  <div className="border-t border-border bg-surface-2/20 px-5 py-3 pl-16">
                    <p className="text-sm text-text-secondary">{incident.message}</p>
                    <p className="mt-2 text-2xs text-text-muted">{formatDate(incident.timestamp)}</p>
                  </div>
                )}
              </div>
            );
          })}
        </CardBody>
      </Card>

      {/* Section 3: System Health Overview */}
      <Card variant="elevated">
        <CardHeader>
          <CardTitle>System Health Overview</CardTitle>
          <div className="flex items-center gap-4 text-2xs text-text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-success" />
              Healthy
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-warning" />
              Attention
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-error" />
              Critical / Offline
            </span>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {healthDevices.map((device) => {
              const color = healthTileColor(device);
              return (
                <Tooltip
                  key={device.id}
                  content={
                    <div className="space-y-1">
                      <p className="font-semibold">{device.serial}</p>
                      <p>{device.clientName}</p>
                      <p>CPU: {device.cpu}% / RAM: {device.ram}% / GPU: {device.gpu}%</p>
                      <p className="capitalize">Status: {device.status}</p>
                    </div>
                  }
                  side="top"
                  className="whitespace-normal max-w-48"
                >
                  <button
                    onClick={() => navigate(`/devices/devices/${device.id}`)}
                    className={cn(
                      "aspect-square w-full rounded-lg transition-all hover:scale-110 hover:ring-2 hover:ring-offset-2 hover:ring-offset-surface-1",
                      tileColorMap[color],
                      color === "green" && "hover:ring-success",
                      color === "amber" && "hover:ring-warning",
                      color === "red" && "hover:ring-error",
                    )}
                    title={`${device.serial} - ${device.clientName}`}
                  />
                </Tooltip>
              );
            })}
          </div>
          <p className="mt-3 text-2xs text-text-muted">
            Showing {healthDevices.length} of {mockDevices.length} devices. Click a tile to view device details.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
