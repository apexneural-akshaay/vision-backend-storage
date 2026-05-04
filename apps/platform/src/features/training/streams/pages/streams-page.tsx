import { Video, Wifi, WifiOff, AlertTriangle } from "lucide-react";
import { PageHeader } from "@vision/ui";
import { MetricCard } from "@vision/ui";
import { StatusDot } from "@vision/ui";
import { Badge } from "@vision/ui";
import {
  Table,
  TableHead,
  TableTh,
  TableBody,
  TableRow,
  TableCell,
} from "@vision/ui";

const streams = [
  { name: "Warehouse Entrance A", source: "rtsp://10.0.1.20:554/cam01", resolution: "1920x1080", fps: 30, status: "healthy" as const, model: "YOLOv8-PPE-v2", frames: "2.4M" },
  { name: "Assembly Line B2", source: "rtsp://10.0.1.21:554/cam02", resolution: "1920x1080", fps: 30, status: "healthy" as const, model: "ResNet50-Defect-v1", frames: "1.8M" },
  { name: "Loading Dock North", source: "rtsp://10.0.1.22:554/cam03", resolution: "2560x1440", fps: 25, status: "healthy" as const, model: "YOLOv8-PPE-v2", frames: "3.1M" },
  { name: "Parking Lot West", source: "rtsp://10.0.1.23:554/cam04", resolution: "1920x1080", fps: 15, status: "needs-review" as const, model: "SSD-Vehicle-v3", frames: "987K" },
  { name: "Server Room Cam", source: "rtsp://10.0.1.24:554/cam05", resolution: "1280x720", fps: 10, status: "healthy" as const, model: "EfficientDet-Fire-v1", frames: "412K" },
  { name: "Fire Exit Corridor", source: "rtsp://10.0.1.25:554/cam06", resolution: "1920x1080", fps: 30, status: "needs-review" as const, model: "EfficientDet-Fire-v1", frames: "1.5M" },
  { name: "Roof Solar Array", source: "rtsp://10.0.2.10:554/cam07", resolution: "3840x2160", fps: 5, status: "blocked" as const, model: "ResNet50-Defect-v1", frames: "89K" },
  { name: "Main Gate Security", source: "rtsp://10.0.1.26:554/cam08", resolution: "1920x1080", fps: 30, status: "healthy" as const, model: "YOLOv8-PPE-v2", frames: "4.2M" },
];

const activeCount = streams.filter((s) => s.status === "healthy").length;
const degradedCount = streams.filter((s) => s.status === "needs-review").length;
const offlineCount = streams.filter((s) => s.status === "blocked").length;

export function StreamsPage() {
  return (
    <div>
      <PageHeader
        title="Video Streams"
        description="Manage stream connections, health, and model mapping"
        icon={<Video size={20} className="text-stage-inference" />}
      />

      <div className="mb-6 grid grid-cols-4 gap-4">
        <MetricCard label="Total Streams" value={streams.length} icon={Video} />
        <MetricCard label="Active" value={activeCount} change={0} icon={Wifi} iconColor="var(--color-success)" />
        <MetricCard label="Degraded" value={degradedCount} icon={AlertTriangle} iconColor="var(--color-warning)" />
        <MetricCard label="Offline" value={offlineCount} icon={WifiOff} iconColor="var(--color-error)" />
      </div>

      <div className="rounded-card border border-border bg-surface-1">
        <Table>
          <TableHead>
            <TableTh>Stream Name</TableTh>
            <TableTh>Source</TableTh>
            <TableTh>Resolution</TableTh>
            <TableTh>FPS</TableTh>
            <TableTh>Status</TableTh>
            <TableTh>Model Mapped</TableTh>
            <TableTh>Frames Ingested</TableTh>
          </TableHead>
          <TableBody>
            {streams.map((s) => (
              <TableRow key={s.name}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell className="font-mono text-xs text-text-muted">{s.source}</TableCell>
                <TableCell className="text-xs">{s.resolution}</TableCell>
                <TableCell className="font-mono text-xs">{s.fps}</TableCell>
                <TableCell>
                  <StatusDot
                    status={s.status}
                    label={s.status === "healthy" ? "Active" : s.status === "needs-review" ? "Degraded" : "Offline"}
                  />
                </TableCell>
                <TableCell>
                  <Badge variant="accent" size="sm">{s.model}</Badge>
                </TableCell>
                <TableCell className="font-mono text-xs">{s.frames}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
