import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Monitor,
  Camera,
  ArrowLeft,
  Clock,
  Cpu,
  HardDrive,
  MemoryStick,
  Boxes,
} from "lucide-react";
import { PageHeader, Card, CardHeader, CardTitle, CardBody, Button } from "@vision/ui";
import { cn } from "@/lib/cn";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { mockBranches } from "@/data/mock/branches.mock";
import { generateMacMinis, type MacMini } from "@/data/mock/mac-minis.mock";
import { relativeTime } from "@/utils/formatters";

/* ── HealthBar ── */
function HealthBar({ label, value }: { label: string; value: number }) {
  const color =
    value < 60 ? "bg-success" : value < 80 ? "bg-warning" : "bg-error";
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-2xs">
        <span className="text-text-muted">{label}</span>
        <span className="font-medium text-text-primary">{value}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-surface-3">
        <div
          className={cn("h-full rounded-full transition-all", color)}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

/* ── MacMiniCard ── */
function MacMiniCard({
  macMini,
  onViewDetails,
}: {
  macMini: MacMini;
  onViewDetails: () => void;
}) {
  const offlineCameras = macMini.cameraCount - macMini.liveCameras;
  return (
    <Card variant="elevated">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-accent-muted">
            <Monitor size={16} className="text-accent" />
          </div>
          <CardTitle>{macMini.serial}</CardTitle>
        </div>
        <StatusBadge status={macMini.status} />
      </CardHeader>
      <CardBody className="space-y-5">
        {/* Info row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-2xs text-text-muted">OS Version</p>
            <p className="text-xs font-medium text-text-primary">{macMini.os}</p>
          </div>
          <div>
            <p className="text-2xs text-text-muted">Last Heartbeat</p>
            <p className="text-xs font-medium text-text-primary">
              {relativeTime(macMini.lastHeartbeat)}
            </p>
          </div>
          <div>
            <p className="text-2xs text-text-muted">IP Address</p>
            <p className="text-xs font-medium text-text-primary font-mono">{macMini.ip}</p>
          </div>
          <div>
            <p className="text-2xs text-text-muted">App Version</p>
            <p className="text-xs font-medium text-text-primary">v{macMini.appVersion}</p>
          </div>
        </div>

        {/* Health bars */}
        <div className="space-y-3 rounded-md border border-border bg-surface-0 p-3">
          <p className="text-xs font-semibold text-text-secondary">System Health</p>
          <HealthBar label="CPU" value={macMini.cpu} />
          <HealthBar label="RAM" value={macMini.ram} />
          <HealthBar label="Disk" value={macMini.disk} />
        </div>

        {/* Camera count */}
        <div className="flex items-center gap-2 rounded-md bg-surface-2 px-3 py-2.5">
          <Camera size={14} className="text-text-muted" />
          <span className="text-xs text-text-primary">
            <span className="font-bold">{macMini.cameraCount}</span> cameras
            &mdash;{" "}
            <span className="text-success font-medium">{macMini.liveCameras} live</span>
            {offlineCameras > 0 && (
              <>
                ,{" "}
                <span className="text-error font-medium">
                  {offlineCameras} offline
                </span>
              </>
            )}
          </span>
        </div>

        {/* Action */}
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={onViewDetails}
        >
          View Details
        </Button>
      </CardBody>
    </Card>
  );
}

/* ── MacMiniListPage ── */
export default function MacMiniListPage() {
  const { clientId, branchId } = useParams<{
    clientId: string;
    branchId: string;
  }>();
  const navigate = useNavigate();

  const branch = useMemo(
    () => mockBranches.find((b) => b.id === branchId),
    [branchId],
  );

  const macMinis = useMemo(
    () => generateMacMinis(branchId ?? "", clientId ?? ""),
    [branchId, clientId],
  );

  return (
    <div className="space-y-6">
      {/* Back + Header */}
      <div>
        <button
          onClick={() =>
            navigate(`/client-deployments/clients/${clientId}/branches`)
          }
          className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-accent transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Branches
        </button>
        <PageHeader
          title={branch?.name ?? "Branch"}
          description={`${macMinis.length} edge devices deployed`}
          icon={
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-muted">
              <Boxes size={20} className="text-accent" />
            </div>
          }
        />
      </div>

      {/* Mac Mini cards grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {macMinis.map((mm) => (
          <MacMiniCard
            key={mm.id}
            macMini={mm}
            onViewDetails={() =>
              navigate(`/client-deployments/mac-minis/${mm.id}`)
            }
          />
        ))}
      </div>
    </div>
  );
}
