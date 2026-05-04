import { useState } from "react";
import { cn } from "@/lib/cn";
import { Card, CardHeader, CardTitle, CardBody } from "@vision/ui";
import { Badge } from "@vision/ui";
import { SimpleLineChart } from "@vision/ui";
import { SimpleBarChart } from "@vision/ui";

/* ── Experiment data ── */

interface Experiment {
  id: string;
  name: string;
  color: string;
  selected: boolean;
}

const experiments: Experiment[] = [
  { id: "e1", name: "happy_blackbird_1970", color: "#F7B267", selected: true },
  { id: "e2", name: "dizzy_ocelot_9667", color: "#F7B267", selected: true },
  { id: "e3", name: "spatial_work_4296", color: "#F87171", selected: true },
  { id: "e4", name: "occupational_butter_7080", color: "#C49CFA", selected: false },
  { id: "e5", name: "magnetic_lynx_6843", color: "#6366F1", selected: false },
  { id: "e6", name: "productive_stadium_408", color: "#0D9488", selected: false },
  { id: "e7", name: "architectural_pergola_4445", color: "#2563EB", selected: false },
  { id: "e8", name: "awkward_tuna_6446", color: "#2563EB", selected: false },
];

// Validation loss by step for selected experiments
function genLoss(seed: number, steps: number): { step: number; loss: number }[] {
  let loss = 0.9 + seed * 0.15;
  return Array.from({ length: steps }, (_, i) => {
    const step = (i + 1) * 100;
    const decay = Math.exp(-i * 0.003 * (1 + seed * 0.5));
    const noise = (Math.sin(i * seed * 0.7) * 0.03 + (Math.random() - 0.5) * 0.02);
    loss = 0.35 + (0.65 + seed * 0.1) * decay + noise;
    return { step, loss: parseFloat(Math.max(0.3, loss).toFixed(4)) };
  });
}

// Accuracy per experiment (bar chart)
const accuracyData = experiments.map((e, i) => ({
  name: e.name.split("_").slice(0, 2).join("_"),
  "x:experiment": parseFloat((0.4 + Math.random() * 0.5).toFixed(3)),
  "y:acc(max)": parseFloat((0.3 + Math.random() * 0.6).toFixed(3)),
}));

export function ExperimentTracker() {
  const [exps, setExps] = useState(experiments);

  const toggleExp = (id: string) => {
    setExps((prev) =>
      prev.map((e) => (e.id === id ? { ...e, selected: !e.selected } : e)),
    );
  };

  const selected = exps.filter((e) => e.selected);

  // Combine loss data for selected experiments
  const combinedLoss: Record<string, unknown>[] = [];
  const steps = 16;
  const lossSeries = selected.map((e, i) => ({
    exp: e,
    data: genLoss(i + 1, steps),
  }));

  for (let s = 0; s < steps; s++) {
    const point: Record<string, unknown> = { step: (s + 1) * 100 };
    for (const series of lossSeries) {
      point[series.exp.name] = series.data[s]?.loss ?? null;
    }
    combinedLoss.push(point);
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        {/* Left: Experiment list */}
        <div className="w-64 shrink-0">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Experiments</CardTitle>
            </CardHeader>
            <CardBody className="space-y-0 p-0">
              {/* Tabs */}
              <div className="flex border-b border-border px-3">
                <span className="border-b-2 border-accent px-2 py-2 text-xs font-medium text-accent">
                  All
                </span>
                <span className="px-2 py-2 text-xs text-text-muted">
                  Selected({selected.length})
                </span>
                <span className="px-2 py-2 text-xs text-text-muted">Hidden</span>
              </div>

              {/* Search */}
              <div className="border-b border-border px-3 py-2">
                <input
                  placeholder="Search experiments..."
                  className="w-full rounded-badge bg-surface-2 px-2 py-1.5 text-xs text-text-primary placeholder:text-text-muted outline-none"
                />
              </div>

              {/* List */}
              <div className="max-h-80 overflow-y-auto">
                {exps.map((exp) => (
                  <label
                    key={exp.id}
                    className="flex cursor-pointer items-center gap-2 px-3 py-2 transition-colors hover:bg-surface-2"
                  >
                    <input
                      type="checkbox"
                      checked={exp.selected}
                      onChange={() => toggleExp(exp.id)}
                      className="accent-accent"
                    />
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: exp.color }}
                    />
                    <span className="truncate text-xs text-text-secondary">
                      {exp.name}
                    </span>
                  </label>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Center: Validation Loss chart */}
        <div className="flex-1">
          <Card>
            <CardHeader>
              <CardTitle>Validation Loss by step</CardTitle>
            </CardHeader>
            <CardBody>
              {selected.length > 0 ? (
                <SimpleLineChart
                  data={combinedLoss}
                  xKey="step"
                  lines={selected.map((e) => ({
                    key: e.name,
                    label: e.name.split("_").slice(0, 2).join("_"),
                  }))}
                  height={340}
                />
              ) : (
                <div className="flex h-80 items-center justify-center text-sm text-text-muted">
                  Select experiments to view loss curves
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Right: Accuracy bar chart */}
        <div className="w-72 shrink-0">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Accuracy</CardTitle>
                <p className="text-2xs text-text-muted">x:experiment  y:acc(max)</p>
              </div>
            </CardHeader>
            <CardBody>
              <SimpleBarChart
                data={accuracyData}
                xKey="name"
                bars={[
                  { key: "x:experiment", label: "experiment" },
                  { key: "y:acc(max)", label: "acc(max)" },
                ]}
                height={340}
              />
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
