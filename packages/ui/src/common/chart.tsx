import { useMemo, useSyncExternalStore } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

/* ── Theme-aware chart colors ── */

const CHART_COLORS_LIGHT = [
  "#6366F1", "#0D9488", "#7C3AED", "#D97706", "#DB2777",
  "#2563EB", "#16A34A", "#DC2626", "#0891B2", "#9333EA",
];

const CHART_COLORS_DARK = [
  "#A5B4FC", "#5EEAD4", "#C4B5FD", "#FCD34D", "#F9A8D4",
  "#93C5FD", "#86EFAC", "#FCA5A5", "#67E8F9", "#D8B4FE",
];

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getResolvedTheme(): "light" | "dark" {
  if (typeof document === "undefined") return "dark";
  // Check for common dark-mode class conventions on <html>
  const html = document.documentElement;
  if (html.classList.contains("dark")) return "dark";
  if (html.classList.contains("light")) return "light";
  if (html.getAttribute("data-theme") === "dark") return "dark";
  if (html.getAttribute("data-theme") === "light") return "light";
  return getSystemTheme();
}

function subscribeTheme(callback: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", callback);

  // Also observe class changes on <html> for programmatic theme toggling
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-theme"],
  });

  return () => {
    mq.removeEventListener("change", callback);
    observer.disconnect();
  };
}

/**
 * Returns the current set of chart colors based on the resolved theme.
 * Reacts to both system preference changes and class-based theme toggles.
 */
export function useChartColors() {
  const theme = useSyncExternalStore(subscribeTheme, getResolvedTheme, () => "dark" as const);
  return theme === "dark" ? CHART_COLORS_DARK : CHART_COLORS_LIGHT;
}

/* ── Internals ── */

const gridStyle = {
  light: { stroke: "#E2E8F0", strokeDasharray: "3 3" },
  dark: { stroke: "#1E293B", strokeDasharray: "3 3" },
};

const axisStyle = {
  light: { fontSize: 11, fill: "#94A3B8" },
  dark: { fontSize: 11, fill: "#64748B" },
};

function useTheme() {
  return useSyncExternalStore(subscribeTheme, getResolvedTheme, () => "dark" as const);
}

interface ChartShellProps {
  height?: number;
  children: React.ReactNode;
}

function ChartShell({ height = 300, children }: ChartShellProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      {children as React.ReactElement}
    </ResponsiveContainer>
  );
}

/* ── Line Chart ── */
export interface SimpleLineChartProps {
  data: Record<string, unknown>[];
  xKey: string;
  lines: { key: string; label?: string }[];
  height?: number;
}

export function SimpleLineChart({
  data,
  xKey,
  lines,
  height,
}: SimpleLineChartProps) {
  const colors = useChartColors();
  const theme = useTheme();

  return (
    <ChartShell height={height}>
      <LineChart data={data}>
        <CartesianGrid {...gridStyle[theme]} />
        <XAxis dataKey={xKey} tick={axisStyle[theme]} />
        <YAxis tick={axisStyle[theme]} />
        <Tooltip
          contentStyle={{
            backgroundColor: theme === "dark" ? "#1E293B" : "#FFFFFF",
            border: `1px solid ${theme === "dark" ? "#334155" : "#E2E8F0"}`,
            borderRadius: 8,
            fontSize: 12,
            color: theme === "dark" ? "#F8FAFC" : "#0F172A",
          }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        {lines.map((l, i) => (
          <Line
            key={l.key}
            type="monotone"
            dataKey={l.key}
            name={l.label ?? l.key}
            stroke={colors[i % colors.length]}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        ))}
      </LineChart>
    </ChartShell>
  );
}

/* ── Area Chart ── */
export interface SimpleAreaChartProps {
  data: Record<string, unknown>[];
  xKey: string;
  areas: { key: string; label?: string }[];
  height?: number;
  stacked?: boolean;
}

export function SimpleAreaChart({
  data,
  xKey,
  areas,
  height,
  stacked,
}: SimpleAreaChartProps) {
  const colors = useChartColors();
  const theme = useTheme();

  return (
    <ChartShell height={height}>
      <AreaChart data={data}>
        <CartesianGrid {...gridStyle[theme]} />
        <XAxis dataKey={xKey} tick={axisStyle[theme]} />
        <YAxis tick={axisStyle[theme]} />
        <Tooltip
          contentStyle={{
            backgroundColor: theme === "dark" ? "#1E293B" : "#FFFFFF",
            border: `1px solid ${theme === "dark" ? "#334155" : "#E2E8F0"}`,
            borderRadius: 8,
            fontSize: 12,
            color: theme === "dark" ? "#F8FAFC" : "#0F172A",
          }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        {areas.map((a, i) => (
          <Area
            key={a.key}
            type="monotone"
            dataKey={a.key}
            name={a.label ?? a.key}
            stroke={colors[i % colors.length]}
            fill={colors[i % colors.length]}
            fillOpacity={0.15}
            strokeWidth={2}
            stackId={stacked ? "stack" : undefined}
          />
        ))}
      </AreaChart>
    </ChartShell>
  );
}

/* ── Bar Chart ── */
export interface SimpleBarChartProps {
  data: Record<string, unknown>[];
  xKey: string;
  bars: { key: string; label?: string }[];
  height?: number;
  stacked?: boolean;
}

export function SimpleBarChart({
  data,
  xKey,
  bars,
  height,
  stacked,
}: SimpleBarChartProps) {
  const colors = useChartColors();
  const theme = useTheme();

  return (
    <ChartShell height={height}>
      <BarChart data={data}>
        <CartesianGrid {...gridStyle[theme]} />
        <XAxis dataKey={xKey} tick={axisStyle[theme]} />
        <YAxis tick={axisStyle[theme]} />
        <Tooltip
          contentStyle={{
            backgroundColor: theme === "dark" ? "#1E293B" : "#FFFFFF",
            border: `1px solid ${theme === "dark" ? "#334155" : "#E2E8F0"}`,
            borderRadius: 8,
            fontSize: 12,
            color: theme === "dark" ? "#F8FAFC" : "#0F172A",
          }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        {bars.map((b, i) => (
          <Bar
            key={b.key}
            dataKey={b.key}
            name={b.label ?? b.key}
            fill={colors[i % colors.length]}
            radius={[4, 4, 0, 0]}
            stackId={stacked ? "stack" : undefined}
          />
        ))}
      </BarChart>
    </ChartShell>
  );
}
