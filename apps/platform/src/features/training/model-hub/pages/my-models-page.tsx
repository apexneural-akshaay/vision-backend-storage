import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Layers,
  Brain,
  Activity,
  Rocket,
  Server,
  Plus,
  Search,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { PageHeader } from "@vision/ui";
import { MetricCard } from "@vision/ui";
import { InfoCard } from "@vision/ui";
import { Card, CardBody } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Button } from "@vision/ui";
import { Input } from "@vision/ui";
import { Select } from "@vision/ui";
import { Progress } from "@vision/ui";

/* ── Model Family (aggregated view) ── */

interface ModelVersion {
  version: string;
  status: "deployed" | "approved" | "evaluated" | "trained" | "draft" | "archived";
  mAP: number;
}

interface ActiveRun {
  id: string;
  version: string;
  epoch: number;
  totalEpochs: number;
  loss: number;
  accuracy: number;
}

interface ModelFamily {
  id: string;
  name: string;
  description: string;
  baseArchitecture: string;
  category: string;
  versions: ModelVersion[];
  activeRun: ActiveRun | null;
  bestMAP: number;
  totalDeployments: number;
  classes: string[];
  lastActivity: string;
  lastActivityTime: string;
}

const modelFamilies: ModelFamily[] = [
  {
    id: "ppe-detection",
    name: "PPE Compliance Detection",
    description: "Detects hardhat, safety vest, gloves, boots, goggles. Multi-person real-time compliance scoring.",
    baseArchitecture: "YOLOv8-Small",
    category: "Safety & Compliance",
    versions: [
      { version: "v2.5", status: "trained", mAP: 91.2 },
      { version: "v2.4", status: "deployed", mAP: 93.8 },
      { version: "v2.3", status: "archived", mAP: 92.9 },
      { version: "v2.2", status: "archived", mAP: 92.4 },
    ],
    activeRun: { id: "run-0041", version: "v2.5", epoch: 34, totalEpochs: 80, loss: 0.0423, accuracy: 0.912 },
    bestMAP: 93.8,
    totalDeployments: 2156,
    classes: ["hardhat", "no-hardhat", "vest", "no-vest", "gloves", "goggles", "boots"],
    lastActivity: "Training run-0041 epoch 34/80",
    lastActivityTime: "2m ago",
  },
  {
    id: "fire-smoke",
    name: "Fire & Smoke Detection",
    description: "Early detection of fire and smoke from visual feeds. Optimized for indoor and outdoor environments.",
    baseArchitecture: "EfficientDet-D2",
    category: "Safety & Compliance",
    versions: [
      { version: "v1.2", status: "evaluated", mAP: 78.4 },
      { version: "v1.1", status: "approved", mAP: 92.1 },
    ],
    activeRun: { id: "run-0042", version: "v1.2", epoch: 12, totalEpochs: 50, loss: 0.1187, accuracy: 0.784 },
    bestMAP: 92.1,
    totalDeployments: 1890,
    classes: ["fire", "smoke", "spark"],
    lastActivity: "Training run-0042 epoch 12/50",
    lastActivityTime: "5m ago",
  },
  {
    id: "vehicle-counting",
    name: "Vehicle Counting & Classification",
    description: "Counts and classifies vehicles by type. Supports multi-lane counting with directional tracking.",
    baseArchitecture: "YOLOv8-Small + ByteTrack",
    category: "Traffic & Vehicles",
    versions: [
      { version: "v3.0", status: "deployed", mAP: 95.1 },
    ],
    activeRun: null,
    bestMAP: 95.1,
    totalDeployments: 967,
    classes: ["car", "truck", "bus", "motorcycle", "bicycle", "van"],
    lastActivity: "v3.0 promoted to production",
    lastActivityTime: "12d ago",
  },
  {
    id: "defect-surface",
    name: "Surface Defect Detection",
    description: "Detects cracks, corrosion, scratches, dents on surfaces. Works on metal, concrete, and composite materials.",
    baseArchitecture: "ResNet-50 + FPN",
    category: "Quality Inspection",
    versions: [
      { version: "v1.0", status: "draft", mAP: 90.7 },
    ],
    activeRun: { id: "run-0043", version: "v1.0", epoch: 3, totalEpochs: 40, loss: 0.3912, accuracy: 0.543 },
    bestMAP: 90.7,
    totalDeployments: 534,
    classes: ["crack", "corrosion", "scratch", "dent", "delamination"],
    lastActivity: "Training run-0043 started",
    lastActivityTime: "1h ago",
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

const statusIcon: Record<string, typeof Rocket> = {
  deployed: Server,
  approved: CheckCircle2,
  evaluated: Eye,
  trained: Activity,
  draft: AlertCircle,
};

export function MyModelsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");

  const categories = [...new Set(modelFamilies.map((m) => m.category))];

  const filtered = modelFamilies.filter((m) => {
    if (search) {
      const q = search.toLowerCase();
      if (!m.name.toLowerCase().includes(q) && !m.baseArchitecture.toLowerCase().includes(q)) return false;
    }
    if (filterCategory !== "all" && m.category !== filterCategory) return false;
    return true;
  });

  const totalModels = modelFamilies.length;
  const totalVersions = modelFamilies.reduce((s, m) => s + m.versions.length, 0);
  const inProduction = modelFamilies.reduce((s, m) => s + m.versions.filter((v) => v.status === "deployed").length, 0);
  const activeTraining = modelFamilies.filter((m) => m.activeRun !== null).length;

  return (
    <div>
      <PageHeader
        title="My Models"
        description="Your active model projects and their lifecycle status"
        icon={<Layers size={22} className="text-accent" />}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" leftIcon={<Brain size={14} />} onClick={() => navigate("/training/base-models")}>
              Browse Base Models
            </Button>
            <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => navigate("/training/models/new")}>
              Create New Model
            </Button>
          </div>
        }
      />

      <InfoCard variant="onboarding" title="Model-Centric Workspace" compact className="mb-6">
        Each card below represents a <strong>model project</strong> — all versions, training runs, evaluation results, and deployments for a single model in one place. Click any model to see its full lifecycle.
      </InfoCard>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard label="Model Projects" value={totalModels} icon={Layers} />
        <MetricCard label="Total Versions" value={totalVersions} icon={Brain} />
        <MetricCard label="In Production" value={inProduction} icon={Server} iconColor="var(--color-success)" />
        <MetricCard label="Training Now" value={activeTraining} icon={Activity} iconColor="var(--color-info)" />
      </div>

      <div className="mb-4 flex items-center gap-3">
        <Input
          placeholder="Search models..."
          inputSize="sm"
          leftIcon={<Search size={14} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />
        <Select
          value={filterCategory}
          onChange={setFilterCategory}
          options={[
            { value: "all", label: "All Categories" },
            ...categories.map((c) => ({ value: c, label: c })),
          ]}
          className="w-52"
        />
        <span className="ml-auto text-xs text-text-muted">{filtered.length} model{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      <div className="space-y-4">
        {filtered.map((model) => {
          const deployedVersions = model.versions.filter((v) => v.status === "deployed");

          return (
            <Card
              key={model.id}
              variant="elevated"
              className="cursor-pointer transition-all hover:ring-1 hover:ring-accent/40"
              onClick={() => navigate(`/training/models/${model.id}`)}
            >
              <CardBody className="p-5">
                <div className="flex items-start gap-5">
                  {/* Left: Model identity */}
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <h3 className="text-base font-semibold text-text-primary">{model.name}</h3>
                      {model.activeRun && (
                        <Badge variant="info" size="sm" dot>Training</Badge>
                      )}
                    </div>
                    <p className="mb-3 text-xs text-text-muted">{model.description}</p>

                    {/* Architecture + Category */}
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <Badge variant="default" size="sm">{model.baseArchitecture}</Badge>
                      <Badge variant="default" size="sm">{model.category}</Badge>
                      <span className="text-2xs text-text-disabled">{model.classes.length} classes</span>
                    </div>

                    {/* Version pills */}
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="text-2xs font-medium uppercase text-text-muted">Versions:</span>
                      {model.versions.map((v) => {
                        const Icon = statusIcon[v.status] ?? AlertCircle;
                        return (
                          <div key={v.version} className="flex items-center gap-1">
                            <Icon size={11} className={cn(
                              v.status === "deployed" ? "text-success" :
                              v.status === "approved" ? "text-warning" :
                              v.status === "trained" || v.status === "evaluated" ? "text-info" :
                              "text-text-muted",
                            )} />
                            <Badge variant={statusVariant[v.status]} size="sm">
                              {v.version}
                            </Badge>
                            <span className="font-mono text-2xs text-text-muted">{v.mAP}%</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Active training progress */}
                    {model.activeRun && (
                      <div className="rounded-input border border-info/20 bg-info/5 p-3">
                        <div className="mb-1.5 flex items-center gap-2">
                          <Activity size={13} className="text-info" />
                          <span className="text-xs font-medium text-text-primary">
                            {model.activeRun.id} — Training {model.activeRun.version}
                          </span>
                        </div>
                        <Progress
                          value={model.activeRun.epoch}
                          max={model.activeRun.totalEpochs}
                          size="sm"
                          showValue
                          label={`Epoch ${model.activeRun.epoch}/${model.activeRun.totalEpochs}`}
                        />
                        <div className="mt-1.5 flex gap-4 text-2xs text-text-muted">
                          <span>Loss: <span className={cn("font-mono font-semibold", model.activeRun.loss < 0.05 ? "text-success" : "text-text-primary")}>{model.activeRun.loss.toFixed(4)}</span></span>
                          <span>Acc: <span className="font-mono font-semibold text-text-primary">{(model.activeRun.accuracy * 100).toFixed(1)}%</span></span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right: Key stats + action */}
                  <div className="flex shrink-0 flex-col items-end gap-3">
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div className="rounded-input bg-surface-2 px-4 py-2">
                        <p className="text-2xs text-text-muted">Best mAP</p>
                        <p className={cn(
                          "font-mono text-lg font-bold",
                          model.bestMAP >= 95 ? "text-success" : model.bestMAP >= 90 ? "text-accent" : "text-warning",
                        )}>
                          {model.bestMAP}%
                        </p>
                      </div>
                      <div className="rounded-input bg-surface-2 px-4 py-2">
                        <p className="text-2xs text-text-muted">Deploys</p>
                        <p className="font-mono text-lg font-bold text-text-primary">{model.totalDeployments.toLocaleString()}</p>
                      </div>
                    </div>

                    {deployedVersions.length > 0 && (
                      <div className="flex items-center gap-1.5 text-xs text-success">
                        <Server size={12} />
                        <span>{deployedVersions.map((v) => v.version).join(", ")} in production</span>
                      </div>
                    )}

                    <div className="flex items-center gap-1 text-2xs text-text-disabled">
                      <Clock size={11} />
                      <span>{model.lastActivityTime} — {model.lastActivity}</span>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      rightIcon={<ChevronRight size={13} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/training/models/${model.id}`);
                      }}
                    >
                      View Model
                    </Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
