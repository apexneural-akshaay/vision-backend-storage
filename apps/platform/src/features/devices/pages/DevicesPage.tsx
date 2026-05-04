import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Monitor, Server, Network, Wifi, WifiOff, AlertTriangle, Camera,
} from "lucide-react";
import {
  PageHeader, Card, CardBody, Badge,
} from "@vision/ui";
import { cn } from "@/lib/cn";
import { SearchBar } from "@/components/shared/SearchBar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { StatCard } from "@/components/shared/StatCard";
import { FilterBar } from "@/components/shared/FilterBar";
import { mockDevices, type Device } from "@/data/mock/devices.mock";
import { relativeTime } from "@/utils/formatters";

/* ── Filters ── */
const statusOptions = [
  { label: "Online", value: "online" },
  { label: "Offline", value: "offline" },
  { label: "Degraded", value: "degraded" },
];

const typeOptions = [
  { label: "Mac Mini", value: "mac-mini" },
  { label: "DVR", value: "dvr" },
  { label: "NVR", value: "nvr" },
];

/* ── Fleet Health Bar ── */
function FleetHealthBar({ devices }: { devices: Device[] }) {
  const total = devices.length;
  if (total === 0) return null;
  const online = devices.filter((d) => d.status === "online").length;
  const degraded = devices.filter((d) => d.status === "degraded").length;
  const offline = devices.filter((d) => d.status === "offline").length;

  return (
    <div className="flex items-center gap-4">
      <div className="flex-1 flex h-2.5 overflow-hidden rounded-full bg-surface-3">
        {online > 0 && <div className="bg-success transition-all" style={{ width: `${(online / total) * 100}%` }} />}
        {degraded > 0 && <div className="bg-warning transition-all" style={{ width: `${(degraded / total) * 100}%` }} />}
        {offline > 0 && <div className="bg-error transition-all" style={{ width: `${(offline / total) * 100}%` }} />}
      </div>
      <div className="flex items-center gap-3 text-2xs text-text-muted shrink-0">
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-success" />{online} online</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-warning" />{degraded} degraded</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-error" />{offline} offline</span>
      </div>
    </div>
  );
}

/* ── DevicesPage ── */
export default function DevicesPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  // Summary counts (Mac Minis from mockDevices, DVR/NVR counts estimated)
  const macMiniTotal = mockDevices.length;
  const macMiniOnline = mockDevices.filter((d) => d.status === "online").length;
  const dvrTotal = macMiniTotal * 1.5; // ~1.5 DVRs per Mac Mini
  const nvrTotal = Math.floor(macMiniTotal * 0.8); // ~80% have NVR (1–2 per site)
  const channelTotal = Math.floor(dvrTotal * 16 + nvrTotal * 16);
  const channelLive = Math.floor(channelTotal * 0.88);

  const filteredDevices = useMemo(() => {
    let result = mockDevices;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((d) => d.serial.toLowerCase().includes(q) || d.id.toLowerCase().includes(q) || d.clientName.toLowerCase().includes(q));
    }
    if (statusFilter) result = result.filter((d) => d.status === statusFilter);
    // typeFilter: all are mac-minis in current mock, but we show them all when no filter
    return result;
  }, [search, statusFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Devices"
        description="All edge hardware across all client deployments"
        icon={<div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-muted"><Monitor size={20} className="text-accent" /></div>}
      />

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Mac Minis" value={`${macMiniOnline} / ${macMiniTotal}`} icon={Monitor} />
        <StatCard label="DVRs" value={`${Math.floor(dvrTotal * 0.92)} / ${Math.floor(dvrTotal)}`} icon={Server} />
        <StatCard label="NVRs" value={`${Math.floor(nvrTotal * 0.85)} / ${nvrTotal}`} icon={Network} />
        <StatCard label="Channels" value={`${channelLive} / ${channelTotal}`} icon={Camera} />
      </div>

      <FleetHealthBar devices={mockDevices} />

      {/* Filters */}
      <div className="flex items-center gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search serial, client..." className="w-72" />
        <FilterBar filters={[
          { label: "All Statuses", options: statusOptions, value: statusFilter, onChange: setStatusFilter },
        ]} />
        <span className="ml-auto text-xs text-text-muted">{filteredDevices.length} devices</span>
      </div>

      {/* Clean device grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {filteredDevices.map((device) => (
          <Card key={device.id} variant="interactive" className="group" onClick={() => navigate(`/devices/devices/${device.id}`)}>
            <CardBody className="flex flex-col items-center text-center py-5 px-3 gap-2.5">
              <div className="relative">
                <div className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-xl",
                  device.status === "online" ? "bg-success/10" : device.status === "degraded" ? "bg-warning/10" : "bg-error/10",
                )}>
                  <Monitor size={20} className={cn(device.status === "online" ? "text-success" : device.status === "degraded" ? "text-warning" : "text-error")} />
                </div>
                <span className={cn("absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-surface-1", device.status === "online" ? "bg-success" : device.status === "degraded" ? "bg-warning" : "bg-error")} />
              </div>
              <p className="text-xs font-bold text-text-primary group-hover:text-accent transition-colors font-mono">{device.serial}</p>
              <StatusBadge status={device.status} />
              <p className="text-2xs text-text-muted">{relativeTime(device.lastHeartbeat)}</p>
            </CardBody>
          </Card>
        ))}
      </div>

      {filteredDevices.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Monitor size={40} className="text-text-muted/40" />
          <p className="mt-3 text-sm font-medium text-text-muted">No devices found</p>
        </div>
      )}
    </div>
  );
}
