import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Video,
  Camera,
  CameraOff,
  AlertTriangle,
  AlertOctagon,
  Shield,
  Eye,
  Info,
} from "lucide-react";
import { PageHeader, Card, CardBody, Badge } from "@vision/ui";
import { cn } from "@/lib/cn";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { FilterBar } from "@/components/shared/FilterBar";
import { mockClients } from "@/data/mock/clients.mock";
import { mockBranches } from "@/data/mock/branches.mock";
import { generateMacMinis } from "@/data/mock/mac-minis.mock";
import { generateCameras, type Camera as CameraType } from "@/data/mock/cameras.mock";
import { generateFeedEvents, type FeedEvent } from "@/data/mock/feed-events.mock";
import { relativeTime } from "@/utils/formatters";

interface CameraWithMeta extends CameraType {
  clientName: string;
  clientId: string;
  branchName: string;
  events: FeedEvent[];
}

const severityIcon: Record<string, typeof Info> = { info: Info, warning: AlertTriangle, critical: AlertOctagon };
const severityColor: Record<string, string> = { info: "text-info", warning: "text-warning", critical: "text-error" };

const detectionOptions = [
  { label: "Person", value: "person" },
  { label: "Vehicle", value: "vehicle" },
  { label: "Intrusion", value: "intrusion" },
  { label: "PPE Violation", value: "ppe_violation" },
  { label: "Missing Bag", value: "missing_bag" },
  { label: "Fire / Smoke", value: "fire" },
  { label: "Loitering", value: "loitering" },
];

const severityOptions = [
  { label: "Critical", value: "critical" },
  { label: "Warning", value: "warning" },
  { label: "Info", value: "info" },
];

export default function LiveFeedReviewPage() {
  const navigate = useNavigate();
  const [clientFilter, setClientFilter] = useState("");
  const [detectionFilter, setDetectionFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");

  /* Build camera list with metadata (limited subset for performance) */
  const allCameras = useMemo(() => {
    const cameras: CameraWithMeta[] = [];
    const clients = mockClients.filter((c) => c.status === "active").slice(0, 5);

    for (const client of clients) {
      const branches = mockBranches.filter((b) => b.clientId === client.id).slice(0, 2);
      for (const branch of branches) {
        const macs = generateMacMinis(branch.id, branch.clientId);
        for (const mac of macs.slice(0, 1)) {
          const cams = generateCameras(mac.id);
          for (const cam of cams.slice(0, 4)) {
            cameras.push({
              ...cam,
              clientName: client.name,
              clientId: client.id,
              branchName: branch.name,
              events: generateFeedEvents(cam.id),
            });
          }
        }
      }
    }
    return cameras;
  }, []);

  const filteredCameras = useMemo(() => {
    let result = allCameras;
    if (clientFilter) result = result.filter((c) => c.clientId === clientFilter);
    if (detectionFilter) result = result.filter((c) => c.detectionTypes.includes(detectionFilter));
    if (severityFilter) result = result.filter((c) => c.events.some((e) => e.severity === severityFilter));
    return result;
  }, [allCameras, clientFilter, detectionFilter, severityFilter]);

  const stats = useMemo(() => {
    const live = allCameras.filter((c) => c.status === "live").length;
    const totalEvents = allCameras.reduce((s, c) => s + c.events.length, 0);
    const critical = allCameras.reduce((s, c) => s + c.events.filter((e) => e.severity === "critical").length, 0);
    const pending = allCameras.reduce((s, c) => s + c.events.filter((e) => !e.acknowledged).length, 0);
    return { live, totalEvents, critical, pending };
  }, [allCameras]);

  const clientOptions = mockClients.filter((c) => c.status === "active").slice(0, 5).map((c) => ({ label: c.name, value: c.id }));

  const recentEvents = useMemo(() => {
    return allCameras
      .flatMap((c) => c.events.map((e) => ({ ...e, cameraLabel: c.label, zone: c.zone, clientName: c.clientName })))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 15);
  }, [allCameras]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Feed Review"
        description="Monitor camera feeds and detection events across all deployments"
        icon={
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-muted">
            <Video size={20} className="text-accent" />
          </div>
        }
      />

      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Live Cameras" value={stats.live} icon={Camera} />
        <StatCard label="Today's Events" value={stats.totalEvents} icon={Eye} />
        <StatCard label="Critical Alerts" value={stats.critical} icon={AlertOctagon} />
        <StatCard label="Pending Review" value={stats.pending} icon={Shield} />
      </div>

      {/* Filters */}
      <FilterBar
        filters={[
          { label: "All Clients", options: clientOptions, value: clientFilter, onChange: setClientFilter },
          { label: "All Detections", options: detectionOptions, value: detectionFilter, onChange: setDetectionFilter },
          { label: "All Severities", options: severityOptions, value: severityFilter, onChange: setSeverityFilter },
        ]}
      />

      {/* Camera grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredCameras.map((camera) => {
          const criticalCount = camera.events.filter((e) => e.severity === "critical").length;
          const latestEvent = camera.events[0];
          return (
            <Card
              key={camera.id}
              variant="interactive"
              className="group overflow-hidden"
              onClick={() => navigate(`/client-deployments/live-feed/${camera.id}`)}
            >
              {/* Feed placeholder */}
              <div className={cn(
                "relative flex h-36 items-center justify-center",
                camera.status === "live" ? "bg-surface-3" : "bg-surface-2",
              )}>
                {camera.status === "live" ? (
                  <>
                    <Camera size={28} className="text-text-muted/20" />
                    <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-error px-1.5 py-0.5">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                      <span className="text-[9px] font-bold text-white">LIVE</span>
                    </div>
                  </>
                ) : (
                  <CameraOff size={28} className="text-text-muted/20" />
                )}

                {/* Event count overlay */}
                {camera.events.length > 0 && (
                  <div className="absolute right-2 top-2 flex items-center gap-1">
                    {criticalCount > 0 && (
                      <span className="rounded-full bg-error/90 px-1.5 py-0.5 text-[9px] font-bold text-white">
                        {criticalCount} critical
                      </span>
                    )}
                    <span className="rounded-full bg-surface-1/80 px-1.5 py-0.5 text-[9px] font-medium text-text-primary">
                      {camera.events.length} events
                    </span>
                  </div>
                )}

                {/* Latest detection pill */}
                {latestEvent && (
                  <div className="absolute bottom-2 left-2">
                    <span className={cn(
                      "rounded-full px-2 py-0.5 text-[9px] font-medium",
                      latestEvent.severity === "critical" ? "bg-error/90 text-white" :
                        latestEvent.severity === "warning" ? "bg-warning/90 text-white" :
                          "bg-info/90 text-white",
                    )}>
                      {latestEvent.label} {latestEvent.confidence}%
                    </span>
                  </div>
                )}

                <div className="absolute bottom-2 right-2">
                  <StatusBadge status={camera.status} />
                </div>
              </div>

              <CardBody className="space-y-1.5 py-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-text-primary">{camera.label}</p>
                  <span className="text-2xs text-text-muted">{camera.zone}</span>
                </div>
                <p className="text-2xs text-text-muted">{camera.clientName} &middot; {camera.branchName.split(" - ")[0]}</p>
                <div className="flex items-center justify-between border-t border-border pt-1.5">
                  <span className="text-2xs text-text-muted">
                    {camera.resolution} &middot; {camera.fps} FPS
                  </span>
                  <span className="text-2xs font-medium text-accent opacity-0 transition-opacity group-hover:opacity-100">
                    View feed &rarr;
                  </span>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      {filteredCameras.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Camera size={40} className="text-text-muted/40" />
          <p className="mt-3 text-sm font-medium text-text-muted">No cameras match filters</p>
        </div>
      )}

      {/* Event timeline */}
      <Card variant="elevated">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h3 className="text-sm font-semibold text-text-primary">Event Timeline</h3>
          <Badge>{recentEvents.length} recent</Badge>
        </div>
        <CardBody className="space-y-2">
          {recentEvents.map((event, i) => {
            const Icon = severityIcon[event.severity] ?? Info;
            return (
              <div key={`${event.id}-${i}`} className="flex items-center gap-3 rounded-md border border-border bg-surface-0 px-3 py-2">
                <Icon size={14} className={cn(severityColor[event.severity])} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-text-primary">{event.label}</p>
                  <p className="text-2xs text-text-muted">{event.cameraLabel} &middot; {event.zone} &middot; {event.clientName}</p>
                </div>
                <Badge color={event.severity === "critical" ? "error" : event.severity === "warning" ? "warning" : "default"} size="sm">
                  {event.confidence}%
                </Badge>
                <span className="text-2xs text-text-muted whitespace-nowrap">{relativeTime(event.timestamp)}</span>
              </div>
            );
          })}
        </CardBody>
      </Card>
    </div>
  );
}
