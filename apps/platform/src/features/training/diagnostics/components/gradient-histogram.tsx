import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { useUIStore } from "@/stores/ui.store";

/* ── Types ── */
export interface HistogramBin {
  min: number;
  max: number;
  count: number;
}

export interface HistogramSnapshot {
  step: number;
  bins: HistogramBin[];
}

export interface LayerHistogramData {
  layerName: string;
  subLayers: {
    name: string; // e.g., "bias_0", "kernel_0"
    tag: string;  // e.g., "train"
    snapshots: HistogramSnapshot[];
  }[];
}

type HistogramMode = "overlay" | "offset";
type TimeAxis = "step" | "relative" | "wall";

/* ── Color helpers ── */
function getHistogramColor(theme: "light" | "dark") {
  return theme === "dark"
    ? { base: "rgb(248, 113, 113)", fill: "rgba(248, 113, 113, 0.6)" }
    : { base: "rgb(234, 88, 12)", fill: "rgba(234, 88, 12, 0.6)" };
}

/* ── Single Histogram Canvas (SVG) ── */
interface MiniHistogramProps {
  snapshots: HistogramSnapshot[];
  mode: HistogramMode;
  width: number;
  height: number;
  theme: "light" | "dark";
}

function MiniHistogram({
  snapshots,
  mode,
  width,
  height,
  theme,
}: MiniHistogramProps) {
  const colors = getHistogramColor(theme);

  // Compute global x-range across all snapshots
  const allBins = snapshots.flatMap((s) => s.bins);
  if (allBins.length === 0) {
    return (
      <svg width={width} height={height}>
        <text
          x={width / 2}
          y={height / 2}
          textAnchor="middle"
          className="fill-text-muted text-xs"
        >
          No data
        </text>
      </svg>
    );
  }

  const xMin = Math.min(...allBins.map((b) => b.min));
  const xMax = Math.max(...allBins.map((b) => b.max));
  const maxCount = Math.max(...allBins.map((b) => b.count));

  const padX = 40;
  const padY = 24;
  const padTop = 12;
  const plotW = width - padX * 2;
  const plotH = height - padY - padTop;

  const xScale = (v: number) =>
    padX + ((v - xMin) / (xMax - xMin || 1)) * plotW;
  const yScale = (v: number, base: number) =>
    base - (v / (maxCount || 1)) * (mode === "offset" ? plotH / (snapshots.length + 1) : plotH);

  // X-axis ticks
  const xTicks = 5;
  const xTickVals = Array.from({ length: xTicks }, (_, i) =>
    xMin + (i / (xTicks - 1)) * (xMax - xMin),
  );

  // Sorted snapshots (oldest first for offset stacking)
  const sorted = [...snapshots].sort((a, b) => a.step - b.step);

  if (mode === "overlay") {
    // All histograms on the same baseline with decreasing opacity
    return (
      <svg width={width} height={height} className="select-none">
        {/* X axis */}
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          className="stroke-border-emphasis"
          strokeWidth={1}
        />
        {xTickVals.map((v, i) => (
          <text
            key={i}
            x={xScale(v)}
            y={height - 6}
            textAnchor="middle"
            className="fill-text-muted"
            fontSize={9}
          >
            {v.toFixed(2)}
          </text>
        ))}

        {sorted.map((snap, si) => {
          const opacity = 0.15 + (si / sorted.length) * 0.75;
          const baseline = height - padY;

          const points = snap.bins.map((bin) => {
            const cx = xScale((bin.min + bin.max) / 2);
            const cy = yScale(bin.count, baseline);
            return `${cx},${cy}`;
          });

          const firstX = xScale((snap.bins[0].min + snap.bins[0].max) / 2);
          const lastX = xScale(
            (snap.bins[snap.bins.length - 1].min +
              snap.bins[snap.bins.length - 1].max) /
              2,
          );

          const pathD = `M${firstX},${baseline} L${points.join(" L")} L${lastX},${baseline} Z`;

          return (
            <path
              key={snap.step}
              d={pathD}
              fill={colors.fill}
              stroke={colors.base}
              strokeWidth={0.5}
              opacity={opacity}
            />
          );
        })}
      </svg>
    );
  }

  // OFFSET mode — ridge-line plot (TensorBoard style)
  const sliceH = plotH / (sorted.length + 0.5);

  return (
    <svg width={width} height={height} className="select-none">
      {/* X axis */}
      <line
        x1={padX}
        y1={height - padY}
        x2={width - padX}
        y2={height - padY}
        className="stroke-border-emphasis"
        strokeWidth={1}
      />
      {xTickVals.map((v, i) => (
        <text
          key={i}
          x={xScale(v)}
          y={height - 6}
          textAnchor="middle"
          className="fill-text-muted"
          fontSize={9}
        >
          {v.toFixed(2)}
        </text>
      ))}

      {/* Step labels on right */}
      {sorted.map((snap, si) => {
        const baseline = height - padY - si * sliceH;
        return (
          <text
            key={snap.step}
            x={width - padX + 4}
            y={baseline}
            className="fill-text-muted"
            fontSize={8}
            dominantBaseline="middle"
          >
            {snap.step}
          </text>
        );
      })}

      {/* Histograms (back to front) */}
      {sorted.map((snap, si) => {
        const baseline = height - padY - si * sliceH;
        const opacity = 0.4 + (si / sorted.length) * 0.55;

        const points = snap.bins.map((bin) => {
          const cx = xScale((bin.min + bin.max) / 2);
          const peakH = (bin.count / (maxCount || 1)) * sliceH * 2.2;
          return `${cx},${baseline - peakH}`;
        });

        const firstX = xScale((snap.bins[0].min + snap.bins[0].max) / 2);
        const lastX = xScale(
          (snap.bins[snap.bins.length - 1].min +
            snap.bins[snap.bins.length - 1].max) /
            2,
        );

        const pathD = `M${firstX},${baseline} L${points.join(" L")} L${lastX},${baseline} Z`;

        return (
          <path
            key={snap.step}
            d={pathD}
            fill={colors.fill}
            stroke={colors.base}
            strokeWidth={0.8}
            opacity={opacity}
          />
        );
      })}
    </svg>
  );
}

/* ── Full Gradient Histogram Panel ── */
export interface GradientHistogramProps {
  layers: LayerHistogramData[];
  className?: string;
}

export function GradientHistogram({
  layers,
  className,
}: GradientHistogramProps) {
  const [mode, setMode] = useState<HistogramMode>("offset");
  const [timeAxis, setTimeAxis] = useState<TimeAxis>("step");
  const theme = useUIStore((s) => s.resolvedTheme);

  return (
    <div className={cn("space-y-6", className)}>
      {/* Controls bar */}
      <div className="flex flex-wrap items-center gap-6">
        {/* Histogram mode */}
        <div className="space-y-1">
          <p className="text-xs font-medium text-text-muted">Histogram mode</p>
          <div className="flex rounded-button border border-border bg-surface-2 p-0.5">
            {(["overlay", "offset"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={cn(
                  "rounded-badge px-3 py-1 text-xs font-medium capitalize transition-colors",
                  mode === m
                    ? "bg-surface-1 text-text-primary shadow-card"
                    : "text-text-muted hover:text-text-secondary",
                )}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Time axis */}
        <div className="space-y-1">
          <p className="text-xs font-medium text-text-muted">Offset time axis</p>
          <div className="flex rounded-button border border-border bg-surface-2 p-0.5">
            {(["step", "relative", "wall"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTimeAxis(t)}
                className={cn(
                  "rounded-badge px-3 py-1 text-xs font-medium uppercase transition-colors",
                  timeAxis === t
                    ? "bg-surface-1 text-text-primary shadow-card"
                    : "text-text-muted hover:text-text-secondary",
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Layer sections */}
      {layers.map((layer) => (
        <LayerSection key={layer.layerName} layer={layer} mode={mode} theme={theme} />
      ))}
    </div>
  );
}

/* ── Layer Section (collapsible) ── */
function LayerSection({
  layer,
  mode,
  theme,
}: {
  layer: LayerHistogramData;
  mode: HistogramMode;
  theme: "light" | "dark";
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="rounded-card border border-border bg-surface-1">
      {/* Layer header */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex w-full cursor-pointer items-center justify-between px-5 py-3 text-left"
      >
        <h3 className="font-mono text-md font-semibold text-text-primary">
          {layer.layerName}
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-muted">
            {layer.subLayers.length}
          </span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            className={cn(
              "text-text-muted transition-transform",
              collapsed && "-rotate-90",
            )}
          >
            <path
              d="M4 6l4 4 4-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </button>

      {/* Sub-layers grid */}
      {!collapsed && (
        <div className="grid grid-cols-1 gap-4 border-t border-border px-5 py-4 md:grid-cols-2">
          {layer.subLayers.map((sub) => (
            <div key={sub.name}>
              <div className="mb-2 flex items-center gap-2">
                <span className="font-mono text-sm text-text-secondary">
                  {layer.layerName}/{sub.name}
                </span>
                <span className="rounded-badge bg-stage-train/15 px-1.5 py-0.5 text-2xs font-semibold text-stage-train">
                  {sub.tag}
                </span>
              </div>
              <div className="rounded-input border border-border bg-surface-0 p-2">
                <MiniHistogram
                  snapshots={sub.snapshots}
                  mode={mode}
                  width={340}
                  height={200}
                  theme={theme}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
