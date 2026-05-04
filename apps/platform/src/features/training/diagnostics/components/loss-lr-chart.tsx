import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { useUIStore } from "@/stores/ui.store";
import type { LossLrPoint } from "../data/mock-diagnostics-data";

interface Props {
  data: LossLrPoint[];
  height?: number;
  title?: string;
}

export function LossLrChart({ data, height = 340, title }: Props) {
  const theme = useUIStore((s) => s.resolvedTheme);
  const isDark = theme === "dark";

  return (
    <div>
      {title && (
        <p className="mb-2 text-sm font-medium text-text-secondary">{title}</p>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={data} margin={{ top: 8, right: 60, bottom: 4, left: 20 }}>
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
            yAxisId="loss"
            tick={{ fontSize: 10, fill: isDark ? "#64748B" : "#94A3B8" }}
            label={{
              value: "Loss",
              angle: -90,
              position: "insideLeft",
              style: { fontSize: 10, fill: isDark ? "#64748B" : "#94A3B8" },
            }}
          />
          <YAxis
            yAxisId="lr"
            orientation="right"
            tick={{ fontSize: 10, fill: isDark ? "#64748B" : "#94A3B8" }}
            label={{
              value: "Learning Rate",
              angle: 90,
              position: "insideRight",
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
          />
          <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />

          {/* LR as area */}
          <Area
            yAxisId="lr"
            type="monotone"
            dataKey="lr"
            name="Learning Rate"
            fill={isDark ? "rgba(129,140,248,0.08)" : "rgba(99,102,241,0.06)"}
            stroke={isDark ? "#818CF8" : "#6366F1"}
            strokeWidth={1}
            strokeDasharray="4 3"
            dot={false}
          />

          {/* Train loss */}
          <Line
            yAxisId="loss"
            type="monotone"
            dataKey="loss"
            name="Train Loss"
            stroke={isDark ? "#F87171" : "#DC2626"}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 3 }}
          />

          {/* Val loss */}
          <Line
            yAxisId="loss"
            type="monotone"
            dataKey="valLoss"
            name="Val Loss"
            stroke={isDark ? "#FBBF24" : "#D97706"}
            strokeWidth={2}
            strokeDasharray="5 3"
            dot={false}
            activeDot={{ r: 3 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
