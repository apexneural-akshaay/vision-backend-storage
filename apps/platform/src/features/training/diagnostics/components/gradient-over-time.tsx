import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { useUIStore } from "@/stores/ui.store";
import type { EpochGradient } from "../data/mock-diagnostics-data";

interface Props {
  data: EpochGradient[];
  height?: number;
}

export function GradientOverTime({ data, height = 320 }: Props) {
  const theme = useUIStore((s) => s.resolvedTheme);
  const isDark = theme === "dark";

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 20, bottom: 4, left: 20 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={isDark ? "#1E293B" : "#E2E8F0"}
        />
        <XAxis
          dataKey="epoch"
          tick={{ fontSize: 10, fill: isDark ? "#64748B" : "#94A3B8" }}
          label={{
            value: "Epoch",
            position: "insideBottom",
            offset: -2,
            style: { fontSize: 10, fill: isDark ? "#64748B" : "#94A3B8" },
          }}
        />
        <YAxis
          tick={{ fontSize: 10, fill: isDark ? "#64748B" : "#94A3B8" }}
          label={{
            value: "Gradient Norm",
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
          formatter={(v) => [Number(v).toFixed(5), ""]}
        />

        {/* Danger zone */}
        <ReferenceLine
          y={0.05}
          stroke={isDark ? "#F87171" : "#DC2626"}
          strokeDasharray="4 4"
          label={{
            value: "Instability threshold",
            position: "right",
            style: { fontSize: 9, fill: isDark ? "#F87171" : "#DC2626" },
          }}
        />

        <Area
          type="monotone"
          dataKey="gradNorm"
          stroke={isDark ? "#F87171" : "#DC2626"}
          fill={isDark ? "rgba(248,113,113,0.15)" : "rgba(220,38,38,0.1)"}
          strokeWidth={1.5}
          name="Gradient Norm"
          dot={false}
        />
        <Area
          type="monotone"
          dataKey="avgGradNorm"
          stroke={isDark ? "#818CF8" : "#6366F1"}
          fill={isDark ? "rgba(129,140,248,0.1)" : "rgba(99,102,241,0.08)"}
          strokeWidth={2}
          strokeDasharray="6 3"
          name="Moving Avg"
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
