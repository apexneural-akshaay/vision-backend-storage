import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../cn";

export interface MetricCardProps {
  label: string;
  value: string | number;
  change?: number; // percentage change
  icon?: LucideIcon;
  iconColor?: string;
  className?: string;
}

export function MetricCard({
  label,
  value,
  change,
  icon: Icon,
  iconColor,
  className,
}: MetricCardProps) {
  const trend =
    change === undefined ? null : change > 0 ? "up" : change < 0 ? "down" : "flat";
  const TrendIcon =
    trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;

  return (
    <div
      className={cn(
        "flex items-start justify-between rounded-card border border-border bg-surface-1 p-4",
        className,
      )}
    >
      <div className="space-y-1">
        <p className="text-xs font-medium text-text-muted">{label}</p>
        <p className="text-2xl font-bold text-text-primary">{value}</p>
        {change !== undefined && (
          <div
            className={cn(
              "inline-flex items-center gap-1 text-xs font-medium",
              trend === "up" && "text-success",
              trend === "down" && "text-error",
              trend === "flat" && "text-text-muted",
            )}
          >
            <TrendIcon size={12} />
            <span>{Math.abs(change).toFixed(1)}%</span>
          </div>
        )}
      </div>
      {Icon && (
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-button bg-surface-2"
          style={iconColor ? { color: iconColor } : undefined}
        >
          <Icon size={18} className={iconColor ? undefined : "text-text-muted"} />
        </div>
      )}
    </div>
  );
}
