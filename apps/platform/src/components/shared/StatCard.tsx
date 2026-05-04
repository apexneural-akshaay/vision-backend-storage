import { cn } from "@/lib/cn";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: { value: number; positive: boolean };
  className?: string;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-card border border-border bg-surface-1 p-4 shadow-card",
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-text-muted">{label}</p>
          <p className="mt-1 text-2xl font-bold text-text-primary">{value}</p>
          {trend && (
            <p
              className={cn(
                "mt-1 text-2xs font-medium",
                trend.positive ? "text-success" : "text-error",
              )}
            >
              {trend.positive ? "\u2191" : "\u2193"} {Math.abs(trend.value)}%
            </p>
          )}
        </div>
        {Icon && (
          <div className="flex h-9 w-9 items-center justify-center rounded-button bg-accent-muted">
            <Icon size={18} className="text-accent" />
          </div>
        )}
      </div>
    </div>
  );
}
