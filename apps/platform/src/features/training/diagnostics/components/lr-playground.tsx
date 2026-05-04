import { useState, useMemo } from "react";
import { Zap, AlertTriangle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody } from "@vision/ui";
import {
  lrPresets,
  generateLossLrCurve,
  type LrPreset,
} from "../data/mock-diagnostics-data";
import { LossLrChart } from "./loss-lr-chart";

export function LrPlayground() {
  const [lrValue, setLrValue] = useState(0.001);
  const [activePreset, setActivePreset] = useState<LrPreset | null>(
    lrPresets.find((p) => p.value === 0.001) ?? null,
  );

  // Log-scale slider: map slider position (0–100) to LR (1e-5 to 1e-1)
  const sliderToLr = (pos: number) => {
    const minLog = -5;
    const maxLog = -1;
    return Math.pow(10, minLog + (pos / 100) * (maxLog - minLog));
  };

  const lrToSlider = (lr: number) => {
    const minLog = -5;
    const maxLog = -1;
    return ((Math.log10(lr) - minLog) / (maxLog - minLog)) * 100;
  };

  const handleSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    const lr = sliderToLr(parseFloat(e.target.value));
    setLrValue(lr);
    // Find closest preset
    const closest = lrPresets.reduce((prev, curr) =>
      Math.abs(Math.log10(curr.value) - Math.log10(lr)) <
      Math.abs(Math.log10(prev.value) - Math.log10(lr))
        ? curr
        : prev,
    );
    setActivePreset(closest);
  };

  const handlePreset = (preset: LrPreset) => {
    setLrValue(preset.value);
    setActivePreset(preset);
  };

  // Generate loss curve for current LR
  const lossData = useMemo(() => generateLossLrCurve(lrValue, 50), [lrValue]);

  const riskIcon = {
    low: <CheckCircle size={14} className="text-success" />,
    medium: <AlertTriangle size={14} className="text-warning" />,
    high: <Zap size={14} className="text-error" />,
  };

  const riskBadge = {
    low: "success" as const,
    medium: "warning" as const,
    high: "error" as const,
  };

  return (
    <div className="space-y-5">
      {/* Slider + value */}
      <Card>
        <CardHeader>
          <CardTitle>Learning Rate Control</CardTitle>
          <span className="font-mono text-lg font-bold text-accent">
            {lrValue.toExponential(2)}
          </span>
        </CardHeader>
        <CardBody>
          {/* Slider */}
          <div className="mb-4">
            <input
              type="range"
              min={0}
              max={100}
              step={0.5}
              value={lrToSlider(lrValue)}
              onChange={handleSlider}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-surface-3 accent-accent"
            />
            <div className="mt-1 flex justify-between text-2xs text-text-muted">
              <span>1e-5</span>
              <span>1e-4</span>
              <span>1e-3</span>
              <span>1e-2</span>
              <span>1e-1</span>
            </div>
          </div>

          {/* Presets */}
          <div className="flex flex-wrap gap-2">
            {lrPresets.map((p) => (
              <button
                key={p.value}
                onClick={() => handlePreset(p)}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-button border px-3 py-1.5 text-xs font-medium transition-all",
                  activePreset?.value === p.value
                    ? "border-accent bg-accent-muted text-accent"
                    : "border-border bg-surface-2 text-text-secondary hover:border-border-emphasis hover:text-text-primary",
                )}
              >
                {riskIcon[p.risk]}
                {p.label}
                <span className="ml-1 font-mono text-text-muted">
                  {p.value.toExponential(0)}
                </span>
              </button>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Effect preview */}
      {activePreset && (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-card border border-border bg-surface-1 p-4">
            <div className="mb-2 flex items-center gap-2">
              <Badge variant={riskBadge[activePreset.risk]} dot size="sm">
                {activePreset.risk} risk
              </Badge>
            </div>
            <p className="text-2xs font-semibold uppercase text-text-muted">
              Behavior
            </p>
            <p className="mt-1 text-sm text-text-primary">{activePreset.behavior}</p>
          </div>
          <div className="rounded-card border border-border bg-surface-1 p-4">
            <p className="text-2xs font-semibold uppercase text-text-muted">
              Gradient Effect
            </p>
            <p className="mt-1 text-sm text-text-primary">
              {activePreset.gradientEffect}
            </p>
          </div>
          <div className="rounded-card border border-border bg-surface-1 p-4">
            <p className="text-2xs font-semibold uppercase text-text-muted">
              Convergence
            </p>
            <p className="mt-1 text-sm text-text-primary">
              {activePreset.convergence}
            </p>
          </div>
        </div>
      )}

      {/* Live loss preview */}
      <Card>
        <CardHeader>
          <CardTitle>Simulated Training (LR = {lrValue.toExponential(2)})</CardTitle>
        </CardHeader>
        <CardBody>
          <LossLrChart data={lossData} height={300} />
        </CardBody>
      </Card>
    </div>
  );
}
