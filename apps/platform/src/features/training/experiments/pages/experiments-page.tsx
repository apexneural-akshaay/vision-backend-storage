import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FlaskConical,
  Search,
  Plus,
  CheckCircle,
  XCircle,
  Play,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { InfoCard } from "@vision/ui";
import { PageHeader } from "@vision/ui";
import { MetricCard } from "@vision/ui";
import { SimpleLineChart, SimpleBarChart } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Button } from "@vision/ui";
import { Input } from "@vision/ui";
import { Select } from "@vision/ui";
import {
  Table,
  TableHead,
  TableTh,
  TableBody,
  TableRow,
  TableCell,
} from "@vision/ui";

interface Experiment {
  id: string;
  name: string;
  baseModel: string;
  modelHubId: string;
  dataset: string;
  lr: number;
  bestLoss: number;
  bestAccuracy: number;
  status: "running" | "completed" | "failed";
  createdAt: string;
  duration: string;
  selected: boolean;
}

const experiments: Experiment[] = [
  { id: "exp-001", name: "happy_blackbird_1970", baseModel: "YOLOv8-Small", modelHubId: "ppe-detection", dataset: "ppe-v6.2", lr: 0.001, bestLoss: 0.0423, bestAccuracy: 0.938, status: "running", createdAt: "Apr 3, 11:02", duration: "2h 14m", selected: true },
  { id: "exp-002", name: "dizzy_ocelot_9667", baseModel: "YOLOv8-Small", modelHubId: "ppe-detection", dataset: "ppe-v6.1", lr: 0.0005, bestLoss: 0.0312, bestAccuracy: 0.942, status: "completed", createdAt: "Apr 2, 14:20", duration: "4h 12m", selected: true },
  { id: "exp-003", name: "spatial_work_4296", baseModel: "YOLOv8-Small", modelHubId: "ppe-detection", dataset: "ppe-v6.2", lr: 0.005, bestLoss: 0.2145, bestAccuracy: 0.672, status: "failed", createdAt: "Apr 2, 09:15", duration: "1h 05m", selected: true },
  { id: "exp-004", name: "occupational_butter_7080", baseModel: "EfficientDet-D2", modelHubId: "fire-smoke", dataset: "fire-v4.1", lr: 0.001, bestLoss: 0.0456, bestAccuracy: 0.921, status: "completed", createdAt: "Apr 1, 22:00", duration: "2h 47m", selected: false },
  { id: "exp-005", name: "magnetic_lynx_6843", baseModel: "ResNet-50", modelHubId: "defect-surface", dataset: "defect-v2.0", lr: 0.001, bestLoss: 0.0523, bestAccuracy: 0.907, status: "completed", createdAt: "Apr 1, 15:30", duration: "3h 31m", selected: false },
  { id: "exp-006", name: "productive_stadium_408", baseModel: "YOLOv8-Small", modelHubId: "ppe-detection", dataset: "ppe-v5.9", lr: 0.001, bestLoss: 0.0398, bestAccuracy: 0.929, status: "completed", createdAt: "Mar 31, 08:00", duration: "4h 08m", selected: false },
  { id: "exp-007", name: "architectural_pergola_4445", baseModel: "SSD-MobileNet", modelHubId: "vehicle-counting", dataset: "vehicle-v2.1", lr: 0.001, bestLoss: 0.0287, bestAccuracy: 0.951, status: "completed", createdAt: "Mar 30, 10:45", duration: "3h 55m", selected: false },
  { id: "exp-008", name: "awkward_tuna_6446", baseModel: "EfficientDet-D2", modelHubId: "fire-smoke", dataset: "fire-v3.7", lr: 0.01, bestLoss: 0.1832, bestAccuracy: 0.714, status: "failed", createdAt: "Mar 29, 16:20", duration: "0h 52m", selected: false },
];

const statusBadge: Record<string, "success" | "error" | "info"> = { completed: "success", failed: "error", running: "info" };

function genLoss(seed: number): Record<string, unknown>[] {
  let loss = 0.9 + seed * 0.15;
  return Array.from({ length: 16 }, (_, i) => {
    const decay = Math.exp(-i * 0.003 * (1 + seed * 0.5));
    const noise = Math.sin(i * seed * 0.7) * 0.03 + (Math.random() - 0.5) * 0.02;
    loss = 0.35 + (0.65 + seed * 0.1) * decay + noise;
    return { step: (i + 1) * 100, loss: parseFloat(Math.max(0.3, loss).toFixed(4)) };
  });
}

export function ExperimentsPage() {
  const navigate = useNavigate();
  const [exps, setExps] = useState(experiments);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const toggleSelect = (id: string) => {
    setExps((prev) => prev.map((e) => (e.id === id ? { ...e, selected: !e.selected } : e)));
  };

  const filtered = useMemo(() => {
    return exps.filter((e) => {
      if (search && !e.name.includes(search) && !e.baseModel.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterStatus !== "all" && e.status !== filterStatus) return false;
      return true;
    });
  }, [exps, search, filterStatus]);

  const selected = exps.filter((e) => e.selected);
  const completedCount = exps.filter((e) => e.status === "completed").length;
  const runningCount = exps.filter((e) => e.status === "running").length;
  const failedCount = exps.filter((e) => e.status === "failed").length;

  const combinedLoss = useMemo(() => {
    if (selected.length === 0) return [];
    const series = selected.map((e, i) => ({ exp: e, data: genLoss(i + 1) }));
    return Array.from({ length: 16 }, (_, s) => {
      const point: Record<string, unknown> = { step: (s + 1) * 100 };
      for (const sr of series) point[sr.exp.name.split("_").slice(0, 2).join("_")] = (sr.data[s] as { loss: number }).loss;
      return point;
    });
  }, [selected.map((s) => s.id).join(",")]);

  const accuracyData = exps.filter((e) => e.status !== "failed").map((e) => ({
    name: e.name.split("_").slice(0, 2).join("_"),
    accuracy: e.bestAccuracy,
  }));

  return (
    <div>
      <PageHeader
        title="Experiments"
        description="Track, compare, and analyze training experiments"
        icon={<FlaskConical size={22} className="text-accent" />}
        actions={<Button size="sm" leftIcon={<Plus size={14} />}>New Experiment</Button>}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard label="Total Experiments" value={exps.length} icon={FlaskConical} />
        <MetricCard label="Running" value={runningCount} icon={Play} iconColor="var(--info)" />
        <MetricCard label="Completed" value={completedCount} icon={CheckCircle} iconColor="var(--success)" />
        <MetricCard label="Failed" value={failedCount} icon={XCircle} iconColor="var(--error)" />
      </div>

      <InfoCard variant="tip" title="Experiment Comparison" compact className="mb-4">
        Select experiments with checkboxes below to overlay their loss curves. The best performer is <strong>dizzy_ocelot_9667</strong> with 94.2% accuracy and 0.0312 loss.
      </InfoCard>

      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Validation Loss Comparison</CardTitle>
            <span className="text-xs text-text-muted">{selected.length} selected</span>
          </CardHeader>
          <CardBody>
            {selected.length > 0 ? (
              <SimpleLineChart data={combinedLoss} xKey="step" lines={selected.map((e) => ({ key: e.name.split("_").slice(0, 2).join("_") }))} height={300} />
            ) : (
              <div className="flex h-72 items-center justify-center text-sm text-text-muted">Select experiments below to compare</div>
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader><CardTitle>Best Accuracy</CardTitle></CardHeader>
          <CardBody>
            <SimpleBarChart data={accuracyData} xKey="name" bars={[{ key: "accuracy", label: "Accuracy" }]} height={300} />
          </CardBody>
        </Card>
      </div>

      <div className="mb-3 flex items-center gap-3">
        <Input placeholder="Search experiments..." inputSize="sm" leftIcon={<Search size={14} />} value={search} onChange={(e) => setSearch(e.target.value)} className="w-56" />
        <Select value={filterStatus} onChange={setFilterStatus} options={[{ value: "all", label: "All Status" }, { value: "running", label: "Running" }, { value: "completed", label: "Completed" }, { value: "failed", label: "Failed" }]} className="w-40" />
        <span className="ml-auto text-xs text-text-muted">{filtered.length} experiments</span>
      </div>

      <div className="rounded-card border border-border bg-surface-1">
        <Table>
          <TableHead>
            <tr>
              <TableTh className="w-8"></TableTh>
              <TableTh>Experiment</TableTh>
              <TableTh>Base Model</TableTh>
              <TableTh>Dataset</TableTh>
              <TableTh>LR</TableTh>
              <TableTh>Best Loss</TableTh>
              <TableTh>Best Acc</TableTh>
              <TableTh>Status</TableTh>
              <TableTh>Duration</TableTh>
              <TableTh>Created</TableTh>
            </tr>
          </TableHead>
          <TableBody>
            {filtered.map((exp) => (
              <TableRow key={exp.id}>
                <TableCell><input type="checkbox" checked={exp.selected} onChange={() => toggleSelect(exp.id)} className="accent-accent" /></TableCell>
                <TableCell><span className="text-sm font-medium">{exp.name}</span></TableCell>
                <TableCell><button className="cursor-pointer text-xs text-text-muted transition-colors hover:text-accent" onClick={() => navigate(`/training/models/${exp.modelHubId}`)}>{exp.baseModel}</button></TableCell>
                <TableCell className="text-xs text-text-muted">{exp.dataset}</TableCell>
                <TableCell className="font-mono text-xs">{exp.lr}</TableCell>
                <TableCell className={cn("font-mono text-xs font-semibold", exp.bestLoss < 0.05 ? "text-success" : "text-text-primary")}>{exp.bestLoss.toFixed(4)}</TableCell>
                <TableCell className={cn("font-mono text-xs font-semibold", exp.bestAccuracy > 0.9 ? "text-success" : "text-text-primary")}>{(exp.bestAccuracy * 100).toFixed(1)}%</TableCell>
                <TableCell><Badge variant={statusBadge[exp.status]} size="sm" dot>{exp.status}</Badge></TableCell>
                <TableCell className="text-xs text-text-muted">{exp.duration}</TableCell>
                <TableCell className="text-xs text-text-muted">{exp.createdAt}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
