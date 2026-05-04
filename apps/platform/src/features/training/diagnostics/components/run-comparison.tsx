import { useState, useMemo } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody } from "@vision/ui";
import {
  Table,
  TableHead,
  TableTh,
  TableBody,
  TableRow,
  TableCell,
} from "@vision/ui";
import {
  comparisonRuns,
  generateRunLossCurve,
  type RunConfig,
} from "../data/mock-diagnostics-data";
import { LossLrChart } from "./loss-lr-chart";

export function RunComparison() {
  const [selectedRuns, setSelectedRuns] = useState<string[]>(["run-a", "run-b"]);

  const toggle = (id: string) => {
    setSelectedRuns((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id],
    );
  };

  const selected = comparisonRuns.filter((r) => selectedRuns.includes(r.id));

  // Generate loss curves for selected runs
  const lossCurves = useMemo(
    () =>
      selected.map((run) => ({
        run,
        data: generateRunLossCurve(run),
      })),
    [selected.map((s) => s.id).join(",")],
  );

  return (
    <div className="space-y-5">
      {/* Run selector */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-text-muted">Select runs:</span>
        {comparisonRuns.map((run) => (
          <button
            key={run.id}
            onClick={() => toggle(run.id)}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-button border px-3 py-1.5 text-xs font-medium transition-all",
              selectedRuns.includes(run.id)
                ? "border-accent bg-accent-muted text-accent"
                : "border-border bg-surface-2 text-text-secondary hover:border-border-emphasis",
            )}
          >
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                selectedRuns.includes(run.id) ? "bg-accent" : "bg-text-disabled",
              )}
            />
            {run.name}
            <span className="font-mono text-text-muted">LR={run.lr}</span>
          </button>
        ))}
      </div>

      {/* Comparison table */}
      {selected.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Side-by-Side Comparison</CardTitle>
          </CardHeader>
          <CardBody className="p-0">
            <Table>
              <TableHead>
                <tr>
                  <TableTh>Metric</TableTh>
                  {selected.map((r) => (
                    <TableTh key={r.id}>{r.name}</TableTh>
                  ))}
                </tr>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Learning Rate</TableCell>
                  {selected.map((r) => (
                    <TableCell key={r.id}>
                      <span className="font-mono">{r.lr}</span>
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Optimizer</TableCell>
                  {selected.map((r) => (
                    <TableCell key={r.id}>{r.optimizer}</TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Final Loss</TableCell>
                  {selected.map((r) => (
                    <TableCell key={r.id}>
                      <span
                        className={cn(
                          "font-mono font-semibold",
                          r.finalLoss < 0.5
                            ? "text-success"
                            : r.finalLoss < 2
                              ? "text-warning"
                              : "text-error",
                        )}
                      >
                        {r.finalLoss}
                      </span>
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Accuracy</TableCell>
                  {selected.map((r) => (
                    <TableCell key={r.id}>
                      <span
                        className={cn(
                          "font-mono font-semibold",
                          r.finalAccuracy > 0.9
                            ? "text-success"
                            : r.finalAccuracy > 0.5
                              ? "text-warning"
                              : "text-error",
                        )}
                      >
                        {(r.finalAccuracy * 100).toFixed(1)}%
                      </span>
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Gradient Health</TableCell>
                  {selected.map((r) => (
                    <TableCell key={r.id}>
                      <span className="text-sm text-text-secondary">
                        {r.gradientHealth}
                      </span>
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Convergence</TableCell>
                  {selected.map((r) => (
                    <TableCell key={r.id}>{r.convergenceSpeed}</TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Status</TableCell>
                  {selected.map((r) => (
                    <TableCell key={r.id}>
                      <Badge
                        variant={r.status === "completed" ? "success" : "error"}
                        dot
                        size="sm"
                      >
                        {r.status}
                      </Badge>
                    </TableCell>
                  ))}
                </TableRow>
              </TableBody>
            </Table>
          </CardBody>
        </Card>
      )}

      {/* Loss curves side by side */}
      {lossCurves.length > 0 && (
        <div
          className={cn(
            "grid gap-4",
            lossCurves.length === 1
              ? "grid-cols-1"
              : lossCurves.length === 2
                ? "grid-cols-1 lg:grid-cols-2"
                : "grid-cols-1 lg:grid-cols-2",
          )}
        >
          {lossCurves.map(({ run, data }) => (
            <Card key={run.id}>
              <CardHeader>
                <CardTitle>
                  {run.name}{" "}
                  <span className="font-mono text-sm font-normal text-text-muted">
                    LR={run.lr}
                  </span>
                </CardTitle>
                <Badge
                  variant={run.status === "completed" ? "success" : "error"}
                  size="sm"
                >
                  {run.status}
                </Badge>
              </CardHeader>
              <CardBody>
                <LossLrChart data={data} height={260} />
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
