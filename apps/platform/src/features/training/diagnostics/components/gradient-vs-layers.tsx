import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { useUIStore } from "@/stores/ui.store";
import type { LayerGradient } from "../data/mock-diagnostics-data";

interface Props {
  data: LayerGradient[];
  height?: number;
}

export function GradientVsLayers({ data, height = 320 }: Props) {
  const theme = useUIStore((s) => s.resolvedTheme);
  const isDark = theme === "dark";

  const barColor = (status: string) => {
    if (status === "exploding") return isDark ? "#F87171" : "#DC2626";
    if (status === "vanishing") return isDark ? "#FBBF24" : "#D97706";
    return isDark ? "#818CF8" : "#6366F1";
  };

  // Use log scale for display since values span many orders of magnitude
  // Add a fill color per entry for the Bar component
  const logData = data.map((d) => ({
    ...d,
    logMag: Math.log10(Math.max(d.magnitude, 1e-8)),
    fill: barColor(d.status),
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={logData} margin={{ top: 8, right: 20, bottom: 4, left: 20 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={isDark ? "#1E293B" : "#E2E8F0"}
        />
        <XAxis
          dataKey="layer"
          tick={{ fontSize: 10, fill: isDark ? "#64748B" : "#94A3B8" }}
          angle={-35}
          textAnchor="end"
          height={60}
        />
        <YAxis
          tick={{ fontSize: 10, fill: isDark ? "#64748B" : "#94A3B8" }}
          label={{
            value: "log\u2081\u2080(gradient)",
            angle: -90,
            position: "insideLeft",
            style: { fontSize: 10, fill: isDark ? "#64748B" : "#94A3B8" },
          }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: isDark ? "#1E293B" : "#FFFFFF",
            border: `1px solid ${isDark ? "#334155" : "#E2E8F0"}`,
            borderRadius: 8,
            fontSize: 12,
            color: isDark ? "#F8FAFC" : "#0F172A",
          }}
          formatter={(_value, _name, props) => {
            const actual = (props?.payload as LayerGradient)?.magnitude ?? 0;
            return [
              actual < 0.001 ? actual.toExponential(2) : actual.toFixed(4),
              "Magnitude",
            ];
          }}
        />
        {/* Thresholds */}
        <ReferenceLine
          y={Math.log10(0.0001)}
          stroke={isDark ? "#FBBF24" : "#D97706"}
          strokeDasharray="4 4"
          label={{
            value: "Vanishing threshold",
            position: "right",
            style: { fontSize: 9, fill: isDark ? "#FBBF24" : "#D97706" },
          }}
        />
        <ReferenceLine
          y={Math.log10(1)}
          stroke={isDark ? "#F87171" : "#DC2626"}
          strokeDasharray="4 4"
          label={{
            value: "Exploding threshold",
            position: "right",
            style: { fontSize: 9, fill: isDark ? "#F87171" : "#DC2626" },
          }}
        />
        <Bar dataKey="logMag" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
