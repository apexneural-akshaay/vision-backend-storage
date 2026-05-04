import { useNavigate } from "react-router-dom";
import {
  Rocket,
  MapPin,
  Box,
  RotateCcw,
  Clock,
  BarChart3,
  FlaskConical,
} from "lucide-react";
import { InfoCard } from "@vision/ui";
import { PageHeader } from "@vision/ui";
import { MetricCard } from "@vision/ui";
import { Button } from "@vision/ui";
import { StatusDot } from "@vision/ui";
import {
  Table,
  TableHead,
  TableTh,
  TableBody,
  TableRow,
  TableCell,
} from "@vision/ui";

const deployments = [
  {
    site: "Warehouse District A",
    model: "YOLOv8-PPE-v2",
    modelHubId: "ppe-detection",
    version: "v2.4",
    status: "healthy" as const,
    deployedAt: "2026-04-01 14:35",
    uptime: "2d 3h 22m",
  },
  {
    site: "Assembly Plant B",
    model: "ResNet50-Defect-v1",
    modelHubId: "defect-surface",
    version: "v1.0-defect",
    status: "healthy" as const,
    deployedAt: "2026-03-30 16:00",
    uptime: "3d 19h 57m",
  },
  {
    site: "Main Campus Gate",
    model: "SSD-Vehicle-v3",
    modelHubId: "vehicle-counting",
    version: "v3.0-vehicle",
    status: "healthy" as const,
    deployedAt: "2026-03-28 08:45",
    uptime: "6d 3h 12m",
  },
  {
    site: "Solar Farm Perimeter",
    model: "EfficientDet-Fire-v1",
    modelHubId: "fire-smoke",
    version: "v1.1-fire",
    status: "needs-review" as const,
    deployedAt: "2026-04-02 11:20",
    uptime: "0d 23h 37m",
  },
  {
    site: "Parking Structure C",
    model: "SSD-Vehicle-v3",
    modelHubId: "vehicle-counting",
    version: "v3.0-vehicle",
    status: "blocked" as const,
    deployedAt: "2026-03-25 09:10",
    uptime: "0d 0h 0m",
  },
];

const activeDeploys = deployments.filter((d) => d.status !== "blocked").length;
const uniqueSites = new Set(deployments.map((d) => d.site)).size;
const uniqueModels = new Set(deployments.map((d) => d.model)).size;

export function DeploymentsPage() {
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader
        title="Deployments"
        description="Manage live model deployments across all sites"
        icon={<Rocket size={20} className="text-accent" />}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" leftIcon={<BarChart3 size={14} />} onClick={() => navigate("/training/evaluation")}>
              View Evaluation
            </Button>
            <Button variant="secondary" size="sm" leftIcon={<FlaskConical size={14} />} onClick={() => navigate("/training/playground")}>
              Test in Playground
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid grid-cols-4 gap-4">
        <MetricCard label="Active Deployments" value={activeDeploys} change={25.0} icon={Rocket} iconColor="var(--color-accent)" />
        <MetricCard label="Sites" value={uniqueSites} icon={MapPin} />
        <MetricCard label="Models Deployed" value={uniqueModels} icon={Box} />
        <MetricCard label="Last Rollout" value="23h ago" icon={Clock} />
      </div>

      <InfoCard variant="warning" title="Deployment Health" compact className="mb-4">
        <strong>Parking Structure C</strong> is offline. <strong>Solar Farm Perimeter</strong> (EfficientDet-Fire-v1.1) is degraded after 23h — monitor closely or consider rollback.
      </InfoCard>

      <div className="rounded-card border border-border bg-surface-1">
        <Table>
          <TableHead>
            <TableTh>Site</TableTh>
            <TableTh>Model</TableTh>
            <TableTh>Version</TableTh>
            <TableTh>Status</TableTh>
            <TableTh>Deployed At</TableTh>
            <TableTh>Uptime</TableTh>
            <TableTh>Actions</TableTh>
          </TableHead>
          <TableBody>
            {deployments.map((d) => (
              <TableRow key={d.site}>
                <TableCell className="font-medium">{d.site}</TableCell>
                <TableCell><button className="cursor-pointer text-xs text-text-muted underline decoration-transparent transition-colors hover:text-accent hover:decoration-accent" onClick={() => navigate(`/training/models/${d.modelHubId}`)}>{d.model}</button></TableCell>
                <TableCell className="font-mono text-xs font-semibold">{d.version}</TableCell>
                <TableCell>
                  <StatusDot
                    status={d.status}
                    label={d.status === "healthy" ? "Running" : d.status === "needs-review" ? "Degraded" : "Offline"}
                  />
                </TableCell>
                <TableCell className="text-xs text-text-muted">{d.deployedAt}</TableCell>
                <TableCell className="font-mono text-xs">{d.uptime}</TableCell>
                <TableCell>
                  <Button variant="secondary" size="sm" leftIcon={<RotateCcw size={14} />}>
                    Rollback
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
