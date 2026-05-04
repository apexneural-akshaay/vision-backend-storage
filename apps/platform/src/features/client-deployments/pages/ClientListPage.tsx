import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  List,
  Building2,
  MapPin,
  Monitor,
  Camera,
  GitBranch,
  Users,
} from "lucide-react";
import {
  PageHeader,
  Card,
  CardBody,
  Badge,
  Button,
  Table,
  TableHead,
  TableTh,
  TableBody,
  TableRow,
  TableCell,
} from "@vision/ui";
import { cn } from "@/lib/cn";
import { SearchBar } from "@/components/shared/SearchBar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { FilterBar } from "@/components/shared/FilterBar";
import { mockClients, type Client } from "@/data/mock/clients.mock";
import { relativeTime, formatPercent } from "@/utils/formatters";

/* ── Initials color map ── */
const avatarColors: Record<string, string> = {
  A: "bg-blue-500/15 text-blue-400",
  B: "bg-emerald-500/15 text-emerald-400",
  C: "bg-violet-500/15 text-violet-400",
  D: "bg-amber-500/15 text-amber-400",
  E: "bg-rose-500/15 text-rose-400",
  F: "bg-cyan-500/15 text-cyan-400",
  G: "bg-lime-500/15 text-lime-400",
  H: "bg-fuchsia-500/15 text-fuchsia-400",
  I: "bg-orange-500/15 text-orange-400",
  J: "bg-teal-500/15 text-teal-400",
  K: "bg-indigo-500/15 text-indigo-400",
  L: "bg-pink-500/15 text-pink-400",
  M: "bg-sky-500/15 text-sky-400",
  N: "bg-yellow-500/15 text-yellow-400",
  O: "bg-red-500/15 text-red-400",
  P: "bg-green-500/15 text-green-400",
  Q: "bg-purple-500/15 text-purple-400",
  R: "bg-blue-500/15 text-blue-400",
  S: "bg-emerald-500/15 text-emerald-400",
  T: "bg-violet-500/15 text-violet-400",
  U: "bg-amber-500/15 text-amber-400",
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getAvatarColor(name: string): string {
  const letter = name[0]?.toUpperCase() ?? "A";
  return avatarColors[letter] ?? "bg-accent-muted text-accent";
}

/* ── Region options ── */
const regions = ["North America", "Europe", "Asia Pacific", "Middle East", "South America"];
const regionOptions = regions.map((r) => ({ label: r, value: r }));
const statusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

/* ── Sort type ── */
type SortKey = "name" | "region" | "branchCount" | "macMiniCount" | "cameraCount" | "onlinePercent";
type SortDir = "asc" | "desc";

/* ── ClientCard ── */
function ClientCard({ client, onClick }: { client: Client; onClick: () => void }) {
  return (
    <Card
      variant="interactive"
      className="group"
      onClick={onClick}
    >
      <CardBody className="space-y-4">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold",
              getAvatarColor(client.name),
            )}
          >
            {getInitials(client.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-text-primary group-hover:text-accent transition-colors">
              {client.name}
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-2xs text-text-muted">
                <MapPin size={10} />
                {client.region}
              </span>
              <StatusBadge status={client.status} />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2">
          <div className="text-center">
            <p className="text-lg font-bold text-text-primary">{client.branchCount}</p>
            <p className="text-2xs text-text-muted">Branches</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-text-primary">{client.macMiniCount}</p>
            <p className="text-2xs text-text-muted">Mac Minis</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-text-primary">{client.cameraCount}</p>
            <p className="text-2xs text-text-muted">Cameras</p>
          </div>
          <div className="text-center">
            <p
              className={cn(
                "text-lg font-bold",
                client.onlinePercent >= 95
                  ? "text-success"
                  : client.onlinePercent >= 85
                    ? "text-warning"
                    : "text-error",
              )}
            >
              {client.onlinePercent}%
            </p>
            <p className="text-2xs text-text-muted">Online</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="text-2xs text-text-muted">
            Last seen {relativeTime(client.lastSeen)}
          </span>
          <span className="text-2xs font-medium text-accent opacity-0 transition-opacity group-hover:opacity-100">
            View details &rarr;
          </span>
        </div>
      </CardBody>
    </Card>
  );
}

/* ── ClientListPage ── */
export default function ClientListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const filteredClients = useMemo(() => {
    let result = mockClients;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter((c) => c.name.toLowerCase().includes(q));
    }
    if (regionFilter) {
      result = result.filter((c) => c.region === regionFilter);
    }
    if (statusFilter) {
      result = result.filter((c) => c.status === statusFilter);
    }

    result = [...result].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      const cmp = typeof aVal === "string" ? aVal.localeCompare(bVal as string) : (aVal as number) - (bVal as number);
      return sortDir === "asc" ? cmp : -cmp;
    });

    return result;
  }, [search, regionFilter, statusFilter, sortKey, sortDir]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  /* Summary stats */
  const totalClients = mockClients.length;
  const activeClients = mockClients.filter((c) => c.status === "active").length;
  const totalBranches = mockClients.reduce((sum, c) => sum + c.branchCount, 0);
  const totalCameras = mockClients.reduce((sum, c) => sum + c.cameraCount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Client Deployments"
        description={`${totalClients} clients across ${regions.length} regions`}
        icon={
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-muted">
            <Building2 size={20} className="text-accent" />
          </div>
        }
      />

      {/* Summary strip */}
      <div className="flex flex-wrap items-center gap-6 rounded-card border border-border bg-surface-1 px-5 py-3">
        <div className="flex items-center gap-2">
          <Users size={14} className="text-text-muted" />
          <span className="text-sm text-text-muted">Clients</span>
          <span className="text-sm font-bold text-text-primary">{totalClients}</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-success" />
          <span className="text-sm text-text-muted">Active</span>
          <span className="text-sm font-bold text-success">{activeClients}</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2">
          <GitBranch size={14} className="text-text-muted" />
          <span className="text-sm text-text-muted">Branches</span>
          <span className="text-sm font-bold text-text-primary">{totalBranches.toLocaleString()}</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2">
          <Camera size={14} className="text-text-muted" />
          <span className="text-sm text-text-muted">Cameras</span>
          <span className="text-sm font-bold text-text-primary">{totalCameras.toLocaleString()}</span>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search clients..."
          className="w-64"
        />
        <FilterBar
          filters={[
            {
              label: "All Regions",
              options: regionOptions,
              value: regionFilter,
              onChange: setRegionFilter,
            },
            {
              label: "All Statuses",
              options: statusOptions,
              value: statusFilter,
              onChange: setStatusFilter,
            },
          ]}
        />
        <div className="ml-auto flex items-center gap-1 rounded-button border border-border bg-surface-1 p-0.5">
          <button
            onClick={() => setViewMode("grid")}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded transition-colors",
              viewMode === "grid"
                ? "bg-accent text-white"
                : "text-text-muted hover:text-text-primary",
            )}
          >
            <LayoutGrid size={14} />
          </button>
          <button
            onClick={() => setViewMode("table")}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded transition-colors",
              viewMode === "table"
                ? "bg-accent text-white"
                : "text-text-muted hover:text-text-primary",
            )}
          >
            <List size={14} />
          </button>
        </div>
      </div>

      {/* Grid view */}
      {viewMode === "grid" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredClients.map((client) => (
            <ClientCard
              key={client.id}
              client={client}
              onClick={() =>
                navigate(`/client-deployments/clients/${client.id}`)
              }
            />
          ))}
        </div>
      )}

      {/* Table view */}
      {viewMode === "table" && (
        <Card variant="elevated">
          <Table>
            <TableHead>
              <tr>
                <TableTh
                  sortable
                  sortDir={sortKey === "name" ? sortDir : null}
                  onSort={() => handleSort("name")}
                >
                  Client
                </TableTh>
                <TableTh
                  sortable
                  sortDir={sortKey === "region" ? sortDir : null}
                  onSort={() => handleSort("region")}
                >
                  Region
                </TableTh>
                <TableTh>Status</TableTh>
                <TableTh
                  sortable
                  sortDir={sortKey === "branchCount" ? sortDir : null}
                  onSort={() => handleSort("branchCount")}
                >
                  Branches
                </TableTh>
                <TableTh
                  sortable
                  sortDir={sortKey === "macMiniCount" ? sortDir : null}
                  onSort={() => handleSort("macMiniCount")}
                >
                  Mac Minis
                </TableTh>
                <TableTh
                  sortable
                  sortDir={sortKey === "cameraCount" ? sortDir : null}
                  onSort={() => handleSort("cameraCount")}
                >
                  Cameras
                </TableTh>
                <TableTh
                  sortable
                  sortDir={sortKey === "onlinePercent" ? sortDir : null}
                  onSort={() => handleSort("onlinePercent")}
                >
                  Online
                </TableTh>
                <TableTh>Last Seen</TableTh>
              </tr>
            </TableHead>
            <TableBody>
              {filteredClients.map((client) => (
                <TableRow
                  key={client.id}
                  className="cursor-pointer"
                  onClick={() =>
                    navigate(`/client-deployments/clients/${client.id}`)
                  }
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-bold",
                          getAvatarColor(client.name),
                        )}
                      >
                        {getInitials(client.name)}
                      </div>
                      <span className="font-medium">{client.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 text-text-secondary">
                      <MapPin size={12} />
                      {client.region}
                    </span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={client.status} />
                  </TableCell>
                  <TableCell>{client.branchCount}</TableCell>
                  <TableCell>{client.macMiniCount}</TableCell>
                  <TableCell>{client.cameraCount.toLocaleString()}</TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "font-medium",
                        client.onlinePercent >= 95
                          ? "text-success"
                          : client.onlinePercent >= 85
                            ? "text-warning"
                            : "text-error",
                      )}
                    >
                      {formatPercent(client.onlinePercent)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-text-muted">
                      {relativeTime(client.lastSeen)}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {filteredClients.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Building2 size={40} className="text-text-muted/40" />
          <p className="mt-3 text-sm font-medium text-text-muted">
            No clients found
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Try adjusting your search or filters
          </p>
        </div>
      )}
    </div>
  );
}
