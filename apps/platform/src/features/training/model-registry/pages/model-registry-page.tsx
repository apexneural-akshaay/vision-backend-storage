import { useNavigate } from "react-router-dom";
import {
  Box,
  Layers,
  Server,
  Archive,
  ArrowUpCircle,
} from "lucide-react";
import { InfoCard } from "@vision/ui";
import { PageHeader } from "@vision/ui";
import { MetricCard } from "@vision/ui";
import { Button } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Tabs } from "@vision/ui";
import {
  Table,
  TableHead,
  TableTh,
  TableBody,
  TableRow,
  TableCell,
} from "@vision/ui";
import { cn } from "@/lib/cn";

const versions = [
  {
    version: "v2.4",
    baseModel: "YOLOv8-Small",
    modelHubId: "ppe-detection",
    trainingRun: "run-0040",
    dataset: "ppe-construction-v6.1",
    mAP: 0.938,
    status: "deployed" as const,
    promotedBy: "Sarah Chen",
    promotedAt: "2026-04-01 14:22",
  },
  {
    version: "v2.3",
    baseModel: "YOLOv8-Small",
    modelHubId: "ppe-detection",
    trainingRun: "run-0036",
    dataset: "ppe-construction-v5.9",
    mAP: 0.929,
    status: "archived" as const,
    promotedBy: "Sarah Chen",
    promotedAt: "2026-03-22 09:15",
  },
  {
    version: "v2.2",
    baseModel: "YOLOv8-Small",
    modelHubId: "ppe-detection",
    trainingRun: "run-0033",
    dataset: "ppe-construction-v5.8",
    mAP: 0.924,
    status: "archived" as const,
    promotedBy: "James Wu",
    promotedAt: "2026-03-14 16:41",
  },
  {
    version: "v1.1-fire",
    baseModel: "EfficientDet-D2",
    modelHubId: "fire-smoke",
    trainingRun: "run-0039",
    dataset: "fire-smoke-v3.8",
    mAP: 0.921,
    status: "approved" as const,
    promotedBy: "Maria Lopez",
    promotedAt: "2026-04-02 11:08",
  },
  {
    version: "v1.0-defect",
    baseModel: "ResNet-50",
    modelHubId: "defect-surface",
    trainingRun: "run-0037",
    dataset: "surface-defect-v1.5",
    mAP: 0.907,
    status: "draft" as const,
    promotedBy: null,
    promotedAt: null,
  },
  {
    version: "v3.0-vehicle",
    baseModel: "YOLOv8-Small",
    modelHubId: "vehicle-counting",
    trainingRun: "run-0035",
    dataset: "vehicle-count-v2.1",
    mAP: 0.951,
    status: "deployed" as const,
    promotedBy: "James Wu",
    promotedAt: "2026-03-28 08:30",
  },
  {
    version: "v2.5-ppe",
    baseModel: "YOLOv8-Small",
    modelHubId: "ppe-detection",
    trainingRun: "run-0041",
    dataset: "ppe-construction-v6.2",
    mAP: 0.912,
    status: "trained" as const,
    promotedBy: null,
    promotedAt: null,
  },
  {
    version: "v1.2-fire",
    baseModel: "EfficientDet-D2",
    modelHubId: "fire-smoke",
    trainingRun: "run-0042",
    dataset: "fire-smoke-v4.1",
    mAP: 0.784,
    status: "evaluated" as const,
    promotedBy: null,
    promotedAt: null,
  },
];

const statusVariant: Record<string, "success" | "warning" | "accent" | "info" | "error" | "default"> = {
  deployed: "success",
  approved: "warning",
  evaluated: "info",
  trained: "accent",
  draft: "default",
  archived: "default",
};

const inProduction = versions.filter((v) => v.status === "deployed").length;
const inStaging = versions.filter((v) => v.status === "approved").length;
const archived = versions.filter((v) => v.status === "archived").length;

const lineageData = [
  {
    base: "YOLOv8-Small",
    children: [
      { name: "PPE-v2.4", status: "deployed" },
      { name: "PPE-v2.3", status: "archived" },
      { name: "PPE-v2.2", status: "archived" },
      { name: "Vehicle-v3.0", status: "deployed" },
      { name: "PPE-v2.5", status: "trained" },
    ],
  },
  {
    base: "EfficientDet-D2",
    children: [
      { name: "Fire-v1.1", status: "approved" },
      { name: "Fire-v1.2", status: "evaluated" },
    ],
  },
  {
    base: "ResNet-50",
    children: [
      { name: "Defect-v1.0", status: "draft" },
    ],
  },
];

export function ModelRegistryPage() {
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader
        title="Model Registry"
        description="Manage model versions, promote to staging and production"
        icon={<Box size={20} className="text-stage-promotion" />}
      />

      <div className="mb-6 grid grid-cols-4 gap-4">
        <MetricCard label="Total Versions" value={versions.length} icon={Layers} />
        <MetricCard label="Deployed" value={inProduction} icon={Server} iconColor="var(--color-success)" />
        <MetricCard label="Approved" value={inStaging} icon={ArrowUpCircle} iconColor="var(--color-warning)" />
        <MetricCard label="Archived" value={archived} icon={Archive} iconColor="var(--color-text-muted)" />
      </div>

      <InfoCard variant="info" title="Promotion Workflow" compact className="mb-4">
        Model lifecycle: <strong>Draft → Trained → Evaluated → Approved → Deployed → Archived</strong>. Models must pass evaluation thresholds before promotion. All transitions are audited.
      </InfoCard>

      <Tabs
        items={[
          {
            label: "Versions",
            content: (
              <div className="rounded-card border border-border bg-surface-1">
                <Table>
                  <TableHead>
                    <TableTh>Version</TableTh>
                    <TableTh>Base Model</TableTh>
                    <TableTh>Training Run</TableTh>
                    <TableTh>Dataset</TableTh>
                    <TableTh>mAP@0.5</TableTh>
                    <TableTh>Status</TableTh>
                    <TableTh>Promoted By</TableTh>
                    <TableTh>Promoted At</TableTh>
                    <TableTh>Actions</TableTh>
                  </TableHead>
                  <TableBody>
                    {versions.map((v) => (
                      <TableRow key={v.version}>
                        <TableCell className="font-mono text-sm font-semibold">
                          <button className="cursor-pointer underline decoration-transparent transition-colors hover:text-accent hover:decoration-accent" onClick={() => navigate(`/training/models/${v.modelHubId}`)}>{v.version}</button>
                        </TableCell>
                        <TableCell className="text-xs text-text-secondary">
                          <button className="cursor-pointer transition-colors hover:text-accent" onClick={() => navigate(`/training/models/${v.modelHubId}`)}>{v.baseModel}</button>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-text-muted">{v.trainingRun}</TableCell>
                        <TableCell className="text-xs text-text-muted">{v.dataset}</TableCell>
                        <TableCell className="font-mono text-xs font-semibold">{(v.mAP * 100).toFixed(1)}%</TableCell>
                        <TableCell>
                          <Badge variant={statusVariant[v.status]} dot>{v.status}</Badge>
                        </TableCell>
                        <TableCell className="text-xs">{v.promotedBy ?? "-"}</TableCell>
                        <TableCell className="text-xs text-text-muted">{v.promotedAt ?? "-"}</TableCell>
                        <TableCell>
                          {v.status === "draft" && (
                            <Button size="sm" variant="primary" leftIcon={<ArrowUpCircle size={14} />}>
                              Promote
                            </Button>
                          )}
                          {v.status === "trained" && (
                            <Button size="sm" variant="secondary" leftIcon={<ArrowUpCircle size={14} />}>
                              Evaluate
                            </Button>
                          )}
                          {v.status === "evaluated" && (
                            <Button size="sm" variant="primary" leftIcon={<ArrowUpCircle size={14} />}>
                              Approve
                            </Button>
                          )}
                          {v.status === "approved" && (
                            <Button size="sm" variant="success" leftIcon={<ArrowUpCircle size={14} />}>
                              Deploy
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ),
          },
          {
            label: "Lineage",
            content: (
              <div className="rounded-card border border-border bg-surface-1 p-6">
                <div className="space-y-6">
                  {lineageData.map((tree) => (
                    <div key={tree.base}>
                      <div className="mb-2 flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-text-primary">{tree.base}</span>
                        <Badge variant="default" size="sm">base</Badge>
                      </div>
                      <div className="ml-4 border-l-2 border-border pl-4">
                        {tree.children.map((child, idx) => (
                          <div
                            key={child.name}
                            className={cn(
                              "relative flex items-center gap-3 py-1.5",
                            )}
                          >
                            <span className="absolute -left-[1.125rem] top-1/2 h-px w-3 bg-border" />
                            {idx === tree.children.length - 1 && (
                              <span className="absolute -left-[1.125rem] top-1/2 bottom-0 w-0.5 bg-surface-1" />
                            )}
                            <span className="font-mono text-sm text-text-secondary">{child.name}</span>
                            <Badge variant={statusVariant[child.status]} size="sm" dot>
                              {child.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
