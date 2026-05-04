import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  GitBranch,
  Monitor,
  Camera,
  Wifi,
  WifiOff,
  ArrowLeft,
  Clock,
  MapPin,
} from "lucide-react";
import { PageHeader, Card, CardBody, Button } from "@vision/ui";
import { cn } from "@/lib/cn";
import { SearchBar } from "@/components/shared/SearchBar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { StatCard } from "@/components/shared/StatCard";
import { mockClients } from "@/data/mock/clients.mock";
import { mockBranches, type Branch } from "@/data/mock/branches.mock";
import { relativeTime } from "@/utils/formatters";

/* ── BranchCard ── */
function BranchCard({
  branch,
  onClick,
}: {
  branch: Branch;
  onClick: () => void;
}) {
  return (
    <Card variant="interactive" className="group" onClick={onClick}>
      <CardBody className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-text-primary group-hover:text-accent transition-colors">
              {branch.name}
            </p>
            <div className="mt-1 flex items-center gap-1.5 text-2xs text-text-muted">
              <MapPin size={10} />
              {branch.city}
            </div>
          </div>
          <StatusBadge status={branch.status} />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="flex items-center gap-2 rounded-md bg-surface-2 px-3 py-2">
            <Monitor size={14} className="text-text-muted" />
            <div>
              <p className="text-sm font-bold text-text-primary">{branch.macMiniCount}</p>
              <p className="text-2xs text-text-muted">Mac Minis</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-md bg-surface-2 px-3 py-2">
            <Camera size={14} className="text-text-muted" />
            <div>
              <p className="text-sm font-bold text-text-primary">{branch.cameraCount}</p>
              <p className="text-2xs text-text-muted">Cameras</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-md bg-surface-2 px-3 py-2">
            <Wifi size={14} className="text-success" />
            <div>
              <p className="text-sm font-bold text-success">{branch.activeCameras}</p>
              <p className="text-2xs text-text-muted">Active</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="inline-flex items-center gap-1 text-2xs text-text-muted">
            <Clock size={10} />
            {relativeTime(branch.lastHeartbeat)}
          </span>
          <span className="text-2xs font-medium text-accent opacity-0 transition-opacity group-hover:opacity-100">
            View devices &rarr;
          </span>
        </div>
      </CardBody>
    </Card>
  );
}

/* ── BranchListPage ── */
export default function BranchListPage() {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const client = useMemo(
    () => mockClients.find((c) => c.id === clientId),
    [clientId],
  );

  const branches = useMemo(
    () => mockBranches.filter((b) => b.clientId === clientId),
    [clientId],
  );

  const filteredBranches = useMemo(() => {
    if (!search) return branches;
    const q = search.toLowerCase();
    return branches.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q),
    );
  }, [branches, search]);

  /* Stats */
  const totalBranches = branches.length;
  const onlineBranches = branches.filter((b) => b.status === "online").length;
  const offlineBranches = branches.filter((b) => b.status === "offline").length;
  const totalActiveCameras = branches.reduce((sum, b) => sum + b.activeCameras, 0);

  return (
    <div className="space-y-6">
      {/* Back + Header */}
      <div>
        <button
          onClick={() => navigate("/client-deployments")}
          className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-accent transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Clients
        </button>
        <PageHeader
          title={client?.name ?? "Client"}
          description={`${totalBranches} Branches`}
          icon={
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-muted">
              <GitBranch size={20} className="text-accent" />
            </div>
          }
        />
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Branches"
          value={totalBranches}
          icon={GitBranch}
        />
        <StatCard
          label="Online"
          value={onlineBranches}
          icon={Wifi}
        />
        <StatCard
          label="Offline"
          value={offlineBranches}
          icon={WifiOff}
        />
        <StatCard
          label="Active Cameras"
          value={totalActiveCameras}
          icon={Camera}
        />
      </div>

      {/* Search */}
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search branches by name or city..."
        className="max-w-sm"
      />

      {/* Branch grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredBranches.map((branch) => (
          <BranchCard
            key={branch.id}
            branch={branch}
            onClick={() =>
              navigate(
                `/client-deployments/clients/${clientId}/branches/${branch.id}`,
              )
            }
          />
        ))}
      </div>

      {filteredBranches.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <GitBranch size={40} className="text-text-muted/40" />
          <p className="mt-3 text-sm font-medium text-text-muted">
            No branches found
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Try adjusting your search criteria
          </p>
        </div>
      )}
    </div>
  );
}
