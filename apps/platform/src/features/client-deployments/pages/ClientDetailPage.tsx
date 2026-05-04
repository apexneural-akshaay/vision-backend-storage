import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Mail,
  Calendar,
  GitBranch,
  Monitor,
  Camera,
  Wifi,
  AlertTriangle,
  AlertOctagon,
  Info,
} from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  Badge,
  Tabs,
  type TabItem,
} from "@vision/ui";
import { cn } from "@/lib/cn";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { SearchBar } from "@/components/shared/SearchBar";
import { mockClients } from "@/data/mock/clients.mock";
import { mockBranches, type Branch } from "@/data/mock/branches.mock";
import { generateFeedEvents, type FeedEvent } from "@/data/mock/feed-events.mock";
import { generateMacMinis } from "@/data/mock/mac-minis.mock";
import { generateCameras } from "@/data/mock/cameras.mock";
import { relativeTime, formatDate } from "@/utils/formatters";
import { createBranchMarkerIcon } from "../utils/map-helpers";
import "leaflet/dist/leaflet.css";

/* ── Initials helpers (same as ClientListPage) ── */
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
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

function getAvatarColor(name: string): string {
  const letter = name[0]?.toUpperCase() ?? "A";
  return avatarColors[letter] ?? "bg-accent-muted text-accent";
}

const planBadge: Record<string, string> = {
  starter: "bg-surface-3 text-text-secondary",
  professional: "bg-accent-muted text-accent",
  enterprise: "bg-success-muted text-success",
};

const severityIcon: Record<string, typeof Info> = { info: Info, warning: AlertTriangle, critical: AlertOctagon };
const severityColor: Record<string, string> = { info: "text-info", warning: "text-warning", critical: "text-error" };

/* ── Overview Tab ── */
function OverviewTab({ branches, client }: { branches: Branch[]; client: (typeof mockClients)[0] }) {
  const online = branches.filter((b) => b.status === "online").length;
  const degraded = branches.filter((b) => b.status === "degraded").length;
  const offline = branches.filter((b) => b.status === "offline").length;

  const center = client.coordinates;

  return (
    <div className="space-y-6">
      {/* Branch status summary */}
      <div className="flex flex-wrap items-center gap-6 rounded-card border border-border bg-surface-1 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-success" />
          <span className="text-sm text-text-muted">Online</span>
          <span className="text-sm font-bold text-success">{online}</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-warning" />
          <span className="text-sm text-text-muted">Degraded</span>
          <span className="text-sm font-bold text-warning">{degraded}</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-error" />
          <span className="text-sm text-text-muted">Offline</span>
          <span className="text-sm font-bold text-error">{offline}</span>
        </div>
      </div>

      {/* Mini map */}
      <Card variant="elevated">
        <CardHeader>
          <CardTitle>Branch Locations</CardTitle>
          <Badge>{branches.length} branches</Badge>
        </CardHeader>
        <CardBody className="p-0">
          <div className="h-[380px] w-full rounded-b-card overflow-hidden">
            <MapContainer
              center={[center.lat, center.lng]}
              zoom={4}
              scrollWheelZoom={true}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {branches.map((branch) => (
                <Marker
                  key={branch.id}
                  position={[branch.coordinates.lat, branch.coordinates.lng]}
                  icon={createBranchMarkerIcon(branch.status)}
                >
                  <Popup>
                    <div className="min-w-[160px] space-y-1 p-1">
                      <p className="text-sm font-bold">{branch.name}</p>
                      <p className="text-xs text-gray-600">{branch.city}</p>
                      <p className="text-xs">{branch.activeCameras}/{branch.cameraCount} cameras active</p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

/* ── Branches Tab ── */
function BranchesTab({ branches, clientId }: { branches: Branch[]; clientId: string }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search) return branches;
    const q = search.toLowerCase();
    return branches.filter((b) => b.name.toLowerCase().includes(q) || b.city.toLowerCase().includes(q));
  }, [branches, search]);

  return (
    <div className="space-y-4">
      <SearchBar value={search} onChange={setSearch} placeholder="Search branches..." className="w-64" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((branch) => (
          <Card
            key={branch.id}
            variant="interactive"
            className="group"
            onClick={() => navigate(`/client-deployments/clients/${clientId}/branches/${branch.id}`)}
          >
            <CardBody className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-text-primary group-hover:text-accent transition-colors">
                    {branch.name}
                  </p>
                  <p className="text-2xs text-text-muted flex items-center gap-1 mt-0.5">
                    <MapPin size={10} /> {branch.city}
                  </p>
                </div>
                <StatusBadge status={branch.status} />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-sm font-bold text-text-primary">{branch.macMiniCount}</p>
                  <p className="text-2xs text-text-muted">MACs</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-text-primary">{branch.cameraCount}</p>
                  <p className="text-2xs text-text-muted">Cameras</p>
                </div>
                <div>
                  <p className={cn("text-sm font-bold", branch.activeCameras / branch.cameraCount >= 0.9 ? "text-success" : "text-warning")}>
                    {branch.activeCameras}
                  </p>
                  <p className="text-2xs text-text-muted">Active</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2">
                <span className="text-2xs text-text-muted">{relativeTime(branch.lastHeartbeat)}</span>
                <span className="text-2xs font-medium text-accent opacity-0 transition-opacity group-hover:opacity-100">
                  View details &rarr;
                </span>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ── Recent Events Tab ── */
function RecentEventsTab({ clientId }: { clientId: string }) {
  const events = useMemo(() => {
    const clientBranches = mockBranches.filter((b) => b.clientId === clientId);
    const allEvents: FeedEvent[] = [];
    for (const branch of clientBranches.slice(0, 3)) {
      const macs = generateMacMinis(branch.id, branch.clientId);
      for (const mac of macs) {
        const cameras = generateCameras(mac.id);
        for (const cam of cameras.slice(0, 2)) {
          allEvents.push(...generateFeedEvents(cam.id));
        }
      }
    }
    return allEvents.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 20);
  }, [clientId]);

  return (
    <Card variant="elevated">
      <CardHeader>
        <CardTitle>Recent Events</CardTitle>
        <Badge>{events.length} events</Badge>
      </CardHeader>
      <CardBody className="space-y-2">
        {events.map((event) => {
          const Icon = severityIcon[event.severity] ?? Info;
          return (
            <div key={event.id} className="flex items-center gap-3 rounded-md border border-border bg-surface-0 px-3 py-2">
              <Icon size={14} className={cn(severityColor[event.severity])} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-text-primary">{event.label}</p>
                <p className="text-2xs text-text-muted">{event.cameraId}</p>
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
  );
}

/* ── Main Page ── */
export default function ClientDetailPage() {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();

  const client = useMemo(() => mockClients.find((c) => c.id === clientId) ?? mockClients[0], [clientId]);
  const branches = useMemo(() => mockBranches.filter((b) => b.clientId === clientId), [clientId]);

  const tabItems: TabItem[] = [
    {
      label: "Overview",
      icon: <MapPin size={14} />,
      content: <OverviewTab branches={branches} client={client} />,
    },
    {
      label: "Branches",
      icon: <GitBranch size={14} />,
      content: <BranchesTab branches={branches} clientId={client.id} />,
    },
    {
      label: "Recent Events",
      icon: <AlertTriangle size={14} />,
      content: <RecentEventsTab clientId={client.id} />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Back */}
      <button
        onClick={() => navigate("/client-deployments/clients")}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-accent transition-colors"
      >
        <ArrowLeft size={14} />
        Back to Clients
      </button>

      {/* Header card */}
      <Card variant="elevated">
        <CardBody>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div className={cn("flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-lg font-bold", getAvatarColor(client.name))}>
                {getInitials(client.name)}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-text-primary">{client.name}</h2>
                  <StatusBadge status={client.status} />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Building2 size={12} />
                    {client.industry}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} />
                    {client.region}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mail size={12} />
                    {client.contactEmail}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={12} />
                    Since {formatDate(client.contractStartDate)}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={cn("rounded-md px-3 py-1.5 text-xs font-semibold capitalize", planBadge[client.subscriptionPlan])}>
                {client.subscriptionPlan}
              </span>
              <span className="rounded-md bg-surface-2 px-2.5 py-1.5 font-mono text-xs text-text-secondary">
                {client.id}
              </span>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Branches" value={client.branchCount} icon={GitBranch} />
        <StatCard label="Mac Minis" value={client.macMiniCount} icon={Monitor} />
        <StatCard label="Cameras" value={client.cameraCount.toLocaleString()} icon={Camera} />
        <StatCard
          label="Online"
          value={`${client.onlinePercent}%`}
          icon={Wifi}
        />
      </div>

      {/* Tabs */}
      <Tabs items={tabItems} />
    </div>
  );
}
