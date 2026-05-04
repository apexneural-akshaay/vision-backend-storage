import {
  LayoutDashboard,
  Brain,
  Box,
  Activity,
  XCircle,
  Trophy,
  Cpu,
  SlidersHorizontal,
  Upload,
  Plus,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/cn";
import { InfoCard } from "@vision/ui";
import { PageHeader } from "@vision/ui";
import { MetricCard } from "@vision/ui";
import { SimpleLineChart } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Button } from "@vision/ui";
import { Progress } from "@vision/ui";

const activeJobs = [
  { id: "run-0041", model: "YOLOv8-PPE-v3", modelHubId: "ppe-detection", epoch: 34, total: 80, loss: 0.0423, gpu: "A100 #2" },
  { id: "run-0042", model: "EfficientDet-Fire-v2", modelHubId: "fire-smoke", epoch: 12, total: 50, loss: 0.1187, gpu: "A100 #1" },
  { id: "run-0043", model: "ResNet50-Defect-v1", modelHubId: "defect-surface", epoch: 3, total: 40, loss: 0.3912, gpu: "A100 #3" },
];

const recentModels = [
  { name: "YOLOv8-PPE-v2.4", base: "YOLOv8-Small", modelHubId: "ppe-detection", mAP: 93.8, status: "production" as const, date: "Apr 1" },
  { name: "EfficientDet-Fire-v1.1", base: "EfficientDet-D2", modelHubId: "fire-smoke", mAP: 92.1, status: "staging" as const, date: "Apr 2" },
  { name: "SSD-Vehicle-v3.0", base: "SSD-MobileNet", modelHubId: "vehicle-counting", mAP: 95.1, status: "production" as const, date: "Mar 28" },
  { name: "ResNet50-Defect-v1.0", base: "ResNet-50", modelHubId: "defect-surface", mAP: 90.7, status: "draft" as const, date: "Mar 30" },
];

const trendData = Array.from({ length: 20 }, (_, i) => ({
  epoch: `${(i + 1) * 4}`,
  accuracy: parseFloat((0.72 + 0.013 * i - 0.0002 * i * i + Math.random() * 0.008).toFixed(3)),
  loss: parseFloat((0.45 - 0.018 * i + 0.0003 * i * i + Math.random() * 0.01).toFixed(3)),
}));

const alerts = [
  { type: "warning" as const, message: "Dataset ppe-v6.2 has 3.2x class imbalance", time: "2h ago" },
  { type: "error" as const, message: "Training run run-0038 failed — OOM on GPU #4", time: "5h ago" },
  { type: "warning" as const, message: "Model v1.0-defect evaluation below 90% threshold", time: "8h ago" },
  { type: "info" as const, message: "Model PPE-v2.4 promoted to production by Sarah Chen", time: "1d ago" },
];

const alertBadge = { error: "error" as const, warning: "warning" as const, info: "info" as const };

const statusVariant: Record<string, "success" | "warning" | "accent" | "default"> = {
  production: "success",
  staging: "warning",
  draft: "accent",
};

export function DashboardPage() {
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="AI Infrastructure Control Tower"
        icon={<LayoutDashboard size={22} className="text-accent" />}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" leftIcon={<Upload size={14} />} onClick={() => navigate("/training/datasets")}>
              Upload Dataset
            </Button>
            <Button variant="secondary" size="sm" leftIcon={<Plus size={14} />} onClick={() => navigate("/training/models/new")}>
              Create New Model
            </Button>
            <Button size="sm" leftIcon={<SlidersHorizontal size={14} />} onClick={() => navigate("/training/designer")}>
              Model Designer
            </Button>
          </div>
        }
      />

      <InfoCard variant="insight" title="System Intelligence" compact className="mb-6">
        Your best model this week is <strong>SSD-Vehicle-v3.0</strong> at 95.1% mAP. 3 training jobs are active with 87% GPU utilization. 2 models are ready for promotion review.
      </InfoCard>

      {/* Your Model Journey */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Your Model Journey</CardTitle>
          <Button variant="ghost" size="sm" rightIcon={<ArrowRight size={13} />} onClick={() => navigate("/training/models")}>All Models</Button>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { name: "PPE Detection", id: "ppe-detection", stage: "Training", stageColor: "bg-info", mAP: "91.2%", action: "Monitor Run", actionPath: "/training/jobs" },
              { name: "Fire & Smoke", id: "fire-smoke", stage: "Evaluate", stageColor: "bg-warning", mAP: "78.4%", action: "Evaluate Now", actionPath: "/training/evaluation?model=fire-smoke" },
              { name: "Vehicle Count", id: "vehicle-counting", stage: "Deployed", stageColor: "bg-success", mAP: "95.1%", action: "View Deploys", actionPath: "/training/deployments" },
              { name: "Surface Defect", id: "defect-surface", stage: "Training", stageColor: "bg-info", mAP: "54.3%", action: "Monitor Run", actionPath: "/training/jobs" },
            ].map((m) => (
              <div
                key={m.id}
                className="cursor-pointer rounded-xl border border-border bg-surface-0 p-3 transition-all hover:border-accent/40 hover:shadow-sm"
                onClick={() => navigate(`/training/models/${m.id}`)}
              >
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-semibold text-text-primary">{m.name}</p>
                  <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-bold text-white", m.stageColor)}>{m.stage}</span>
                </div>
                <p className="mb-2 font-mono text-lg font-bold text-text-primary">{m.mAP}</p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={(e) => { e.stopPropagation(); navigate(m.actionPath); }}
                >
                  {m.action} &rarr;
                </Button>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <MetricCard label="Base Models" value={12} icon={Brain} />
        <MetricCard label="Fine-Tuned Models" value={24} change={8.3} icon={Box} />
        <MetricCard label="Running Jobs" value={3} icon={Activity} iconColor="var(--info)" />
        <MetricCard label="Failed (7d)" value={2} change={-50} icon={XCircle} iconColor="var(--error)" />
        <MetricCard label="Best mAP" value="95.1%" icon={Trophy} iconColor="var(--success)" />
        <MetricCard label="GPU Utilization" value="87%" change={3.1} icon={Cpu} iconColor="var(--warning)" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Activity size={16} className="text-info" />
              <CardTitle>Active Training Jobs</CardTitle>
              <Badge variant="info" size="sm">{activeJobs.length} running</Badge>
            </div>
            <Button variant="ghost" size="sm" rightIcon={<ArrowRight size={13} />} onClick={() => navigate("/training/jobs")}>View All</Button>
          </CardHeader>
          <CardBody className="space-y-3">
            {activeJobs.map((job) => (
              <div key={job.id} className="flex items-center gap-4 rounded-input border border-border bg-surface-0 p-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-text-muted">{job.id}</span>
                    <button className="cursor-pointer text-sm font-semibold text-text-primary underline decoration-transparent transition-colors hover:text-accent hover:decoration-accent" onClick={() => navigate(`/training/models/${job.modelHubId}`)}>{job.model}</button>
                    <span className="text-2xs text-text-disabled">{job.gpu}</span>
                  </div>
                  <div className="mt-1.5"><Progress value={job.epoch} max={job.total} size="sm" showValue /></div>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xs text-text-muted">Loss</p>
                  <p className={cn("font-mono text-sm font-bold", job.loss < 0.05 ? "text-success" : "text-text-primary")}>{job.loss.toFixed(4)}</p>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-warning" />
              <CardTitle>Alerts</CardTitle>
            </div>
          </CardHeader>
          <CardBody className="space-y-2">
            {alerts.map((alert, i) => (
              <div key={i} className="flex items-start gap-2 rounded-input bg-surface-0 p-2.5">
                <Badge variant={alertBadge[alert.type]} size="sm" dot className="mt-0.5 shrink-0">{alert.type}</Badge>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-text-secondary">{alert.message}</p>
                  <p className="mt-0.5 text-2xs text-text-muted">{alert.time}</p>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-accent" />
              <CardTitle>Training Trends (Recent Runs)</CardTitle>
            </div>
          </CardHeader>
          <CardBody>
            <SimpleLineChart data={trendData} xKey="epoch" lines={[{ key: "accuracy", label: "Accuracy" }, { key: "loss", label: "Loss" }]} height={280} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Box size={16} className="text-text-muted" />
              <CardTitle>Recent Models</CardTitle>
            </div>
            <Button variant="ghost" size="sm" rightIcon={<ArrowRight size={13} />} onClick={() => navigate("/training/models")}>My Models</Button>
          </CardHeader>
          <CardBody className="space-y-2">
            {recentModels.map((model) => (
              <div key={model.name} className="flex cursor-pointer items-center justify-between rounded-input bg-surface-0 p-2.5 transition-colors hover:bg-surface-2" onClick={() => navigate(`/training/models/${model.modelHubId}`)}>
                <div>
                  <p className="text-xs font-semibold text-text-primary">{model.name}</p>
                  <p className="text-2xs text-text-muted">from {model.base} · {model.date}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-success">{model.mAP}%</span>
                  <Badge variant={statusVariant[model.status]} size="sm">{model.status}</Badge>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
