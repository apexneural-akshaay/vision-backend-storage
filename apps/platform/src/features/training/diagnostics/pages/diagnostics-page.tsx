import {
  Stethoscope,
  AlertTriangle,
  TrendingDown,
  Zap,
  Activity,
  SlidersHorizontal,
  GitCompareArrows,
  BarChart3,
  Heart,
  Wand2,
} from "lucide-react";
import { InfoCard } from "@vision/ui";
import { PageHeader } from "@vision/ui";
import { MetricCard } from "@vision/ui";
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
import { Progress } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody } from "@vision/ui";
import { GradientHistogram } from "../components/gradient-histogram";
import { GradientVsLayers } from "../components/gradient-vs-layers";
import { GradientOverTime } from "../components/gradient-over-time";
import { LrPlayground } from "../components/lr-playground";
import { RunComparison } from "../components/run-comparison";
import { TrainingHealthScore } from "../components/training-health-score";
import { AutoFixPanel } from "../components/auto-fix-panel";
import {
  layerGradients,
  epochGradients,
  histogramLayers,
  anomalies,
} from "../data/mock-diagnostics-data";

const severityBadge = {
  critical: "error" as const,
  warning: "warning" as const,
  info: "info" as const,
};

export function DiagnosticsPage() {
  const criticalCount = anomalies.filter((a) => a.severity === "critical").length;
  const warningCount = anomalies.filter((a) => a.severity === "warning").length;
  const healthyLayers = layerGradients.filter((g) => g.status === "normal").length;

  return (
    <div>
      <PageHeader
        title="Diagnostics"
        description="Gradient analysis, anomaly detection, learning rate tuning, and run comparison"
        icon={<Stethoscope size={22} className="text-accent" />}
      />

      {/* ── Summary metrics ── */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard
          label="Healthy Layers"
          value={`${healthyLayers}/${layerGradients.length}`}
          icon={Activity}
          iconColor="var(--success)"
        />
        <MetricCard
          label="Critical Issues"
          value={criticalCount}
          icon={Zap}
          iconColor="var(--error)"
        />
        <MetricCard
          label="Warnings"
          value={warningCount}
          icon={AlertTriangle}
          iconColor="var(--warning)"
        />
        <MetricCard
          label="Avg Gradient Norm"
          value={(
            layerGradients.reduce((s, g) => s + g.magnitude, 0) /
            layerGradients.length
          ).toFixed(4)}
          icon={TrendingDown}
        />
      </div>

      <InfoCard variant="warning" title="Training Health Alert" compact className="mb-4">
        2 critical gradient issues detected: exploding gradient in output layer (norm: 14.87) and vanishing gradients in conv2d_3/4. Use the <strong>Auto Fix</strong> tab for recommended fixes.
      </InfoCard>

      {/* ── Main Tabs ── */}
      <Tabs
        items={[
          /* ─── 1. Gradient Behavior ─── */
          {
            label: "Gradient Behavior",
            icon: <BarChart3 size={14} />,
            content: (
              <div className="space-y-6">
                {/* A. Gradient Magnitude vs Layers */}
                <Card>
                  <CardHeader>
                    <CardTitle>Gradient Magnitude vs Layers</CardTitle>
                    <div className="flex items-center gap-3 text-xs text-text-muted">
                      <span className="flex items-center gap-1">
                        <span className="inline-block h-2 w-2 rounded-full bg-warning" />
                        Near zero = vanishing
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="inline-block h-2 w-2 rounded-full bg-error" />
                        Spikes = exploding
                      </span>
                    </div>
                  </CardHeader>
                  <CardBody>
                    <GradientVsLayers data={layerGradients} />
                  </CardBody>
                </Card>

                {/* B. Gradient Over Time */}
                <Card>
                  <CardHeader>
                    <CardTitle>Gradient Norm Over Epochs</CardTitle>
                    <div className="flex items-center gap-3 text-xs text-text-muted">
                      <span className="flex items-center gap-1">
                        <span className="inline-block h-2 w-2 rounded-full bg-text-muted" />
                        Flat near zero = vanishing
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="inline-block h-2 w-2 rounded-full bg-error" />
                        Unstable spikes = exploding
                      </span>
                    </div>
                  </CardHeader>
                  <CardBody>
                    <GradientOverTime data={epochGradients} />
                  </CardBody>
                </Card>
              </div>
            ),
          },

          /* ─── 2. Histograms (TensorBoard-style) ─── */
          {
            label: "Histograms",
            icon: <Stethoscope size={14} />,
            content: <GradientHistogram layers={histogramLayers} />,
          },

          /* ─── 3. LR Playground ─── */
          {
            label: "LR Playground",
            icon: <SlidersHorizontal size={14} />,
            content: <LrPlayground />,
          },

          /* ─── 4. Compare Runs ─── */
          {
            label: "Compare Runs",
            icon: <GitCompareArrows size={14} />,
            content: <RunComparison />,
          },

          /* ─── 5. Gradient Norms Table ─── */
          {
            label: "Gradient Norms",
            icon: <Activity size={14} />,
            content: (
              <Card>
                <CardHeader>
                  <CardTitle>Layer-wise Gradient Norms</CardTitle>
                </CardHeader>
                <CardBody className="p-0">
                  <Table>
                    <TableHead>
                      <tr>
                        <TableTh>Layer</TableTh>
                        <TableTh>Gradient Magnitude</TableTh>
                        <TableTh>Status</TableTh>
                        <TableTh>Saturation</TableTh>
                      </tr>
                    </TableHead>
                    <TableBody>
                      {layerGradients.map((row) => (
                        <TableRow key={row.layer}>
                          <TableCell>
                            <span className="font-mono text-xs">{row.layer}</span>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-xs">
                              {row.magnitude < 0.001
                                ? row.magnitude.toExponential(2)
                                : row.magnitude.toFixed(4)}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                row.status === "normal"
                                  ? "success"
                                  : row.status === "vanishing"
                                    ? "warning"
                                    : "error"
                              }
                              size="sm"
                              dot
                            >
                              {row.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Progress
                                value={row.saturation}
                                size="sm"
                                color={
                                  row.saturation > 80
                                    ? "var(--error)"
                                    : row.saturation > 50
                                      ? "var(--warning)"
                                      : undefined
                                }
                                className="w-24"
                              />
                              <span className="font-mono text-2xs text-text-muted">
                                {row.saturation}%
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardBody>
              </Card>
            ),
          },

          /* ─── 6. Anomalies ─── */
          {
            label: "Anomalies",
            icon: <AlertTriangle size={14} />,
            content: (
              <div className="space-y-4">
                {anomalies.map((a, i) => (
                  <Card key={i}>
                    <CardBody>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Badge variant={severityBadge[a.severity]} dot>
                            {a.severity}
                          </Badge>
                          <span className="text-md font-semibold text-text-primary">
                            {a.type}
                          </span>
                          <span className="font-mono text-xs text-text-muted">
                            {a.layer}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                          <div className="rounded-input bg-surface-2 p-3">
                            <p className="text-2xs font-semibold uppercase text-text-muted">
                              Cause
                            </p>
                            <p className="mt-1 text-sm text-text-secondary">
                              {a.cause}
                            </p>
                          </div>
                          <div className="rounded-input bg-surface-2 p-3">
                            <p className="text-2xs font-semibold uppercase text-text-muted">
                              Impact
                            </p>
                            <p className="mt-1 text-sm text-text-secondary">
                              {a.impact}
                            </p>
                          </div>
                          <div className="rounded-input bg-success-muted p-3">
                            <p className="text-2xs font-semibold uppercase text-success">
                              Suggested Fix
                            </p>
                            <p className="mt-1 text-sm text-text-primary">
                              {a.fix}
                            </p>
                          </div>
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                ))}
              </div>
            ),
          },

          /* ─── 7. Training Health Score ─── */
          {
            label: "Health Score",
            icon: <Heart size={14} />,
            content: (
              <div className="grid gap-6 lg:grid-cols-2">
                <TrainingHealthScore />
                <AutoFixPanel />
              </div>
            ),
          },

          /* ─── 8. Auto Fix (standalone) ─── */
          {
            label: "Auto Fix",
            icon: <Wand2 size={14} />,
            content: <AutoFixPanel />,
          },
        ]}
      />
    </div>
  );
}
