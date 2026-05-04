import {
  Heart,
  Activity,
  TrendingDown,
  Zap,
  Timer,
  CheckCircle,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Progress } from "@vision/ui";

interface HealthFactor {
  label: string;
  score: number; // 0–100
  status: "healthy" | "warning" | "critical";
  detail: string;
  icon: typeof Activity;
}

const factors: HealthFactor[] = [
  {
    label: "Gradient Flow",
    score: 42,
    status: "critical",
    detail: "2 layers with vanishing gradients, 1 layer exploding",
    icon: Activity,
  },
  {
    label: "Loss Behavior",
    score: 78,
    status: "warning",
    detail: "Loss decreasing but with instability spikes after epoch 35",
    icon: TrendingDown,
  },
  {
    label: "Convergence Speed",
    score: 65,
    status: "warning",
    detail: "Converging slower than expected — 2.3x baseline duration",
    icon: Timer,
  },
  {
    label: "Gradient Norms",
    score: 35,
    status: "critical",
    detail: "Max norm 14.87 (output layer) — above safe threshold of 1.0",
    icon: Zap,
  },
];

function computeOverall(factors: HealthFactor[]): {
  score: number;
  status: "healthy" | "warning" | "critical";
  label: string;
} {
  const avg = Math.round(factors.reduce((s, f) => s + f.score, 0) / factors.length);
  if (avg >= 80) return { score: avg, status: "healthy", label: "Healthy" };
  if (avg >= 50) return { score: avg, status: "warning", label: "Warning" };
  return { score: avg, status: "critical", label: "Critical" };
}

const statusColors = {
  healthy: {
    bg: "bg-success-muted",
    border: "border-success-border",
    text: "text-success",
    ring: "ring-success/20",
    icon: CheckCircle,
    glow: "shadow-[0_0_24px_rgba(74,222,128,0.15)]",
  },
  warning: {
    bg: "bg-warning-muted",
    border: "border-warning-border",
    text: "text-warning",
    ring: "ring-warning/20",
    icon: AlertTriangle,
    glow: "shadow-[0_0_24px_rgba(251,191,36,0.15)]",
  },
  critical: {
    bg: "bg-error-muted",
    border: "border-error-border",
    text: "text-error",
    ring: "ring-error/20",
    icon: XCircle,
    glow: "shadow-[0_0_24px_rgba(248,113,113,0.15)]",
  },
};

const barColor = {
  healthy: "var(--success)",
  warning: "var(--warning)",
  critical: "var(--error)",
};

export function TrainingHealthScore() {
  const overall = computeOverall(factors);
  const style = statusColors[overall.status];
  const StatusIcon = style.icon;

  return (
    <div className={cn("rounded-card border p-5", style.border, style.bg, style.glow)}>
      {/* Overall score */}
      <div className="mb-5 flex items-center gap-4">
        <div
          className={cn(
            "flex h-16 w-16 shrink-0 items-center justify-center rounded-full ring-4",
            style.bg,
            style.ring,
          )}
        >
          <span className={cn("text-2xl font-bold", style.text)}>
            {overall.score}
          </span>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <Heart size={16} className={style.text} />
            <h3 className="text-lg font-bold text-text-primary">Training Health</h3>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <StatusIcon size={14} className={style.text} />
            <span className={cn("text-sm font-semibold", style.text)}>
              {overall.label}
            </span>
            <span className="text-xs text-text-muted">
              — {overall.score}/100 composite score
            </span>
          </div>
        </div>
      </div>

      {/* Individual factors */}
      <div className="space-y-3">
        {factors.map((f) => {
          const fStyle = statusColors[f.status];
          const FIcon = f.icon;
          return (
            <div
              key={f.label}
              className="rounded-input border border-border bg-surface-1 p-3"
            >
              <div className="mb-1.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FIcon size={14} className={fStyle.text} />
                  <span className="text-sm font-medium text-text-primary">
                    {f.label}
                  </span>
                </div>
                <span className={cn("text-xs font-bold", fStyle.text)}>
                  {f.score}/100
                </span>
              </div>
              <Progress
                value={f.score}
                size="sm"
                color={barColor[f.status]}
                className="mb-1.5"
              />
              <p className="text-2xs text-text-muted">{f.detail}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
