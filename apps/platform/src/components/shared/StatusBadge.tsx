import { cn } from "@/lib/cn";

const variants: Record<string, string> = {
  healthy: "bg-success-muted text-success",
  online: "bg-success-muted text-success",
  active: "bg-success-muted text-success",
  live: "bg-success-muted text-success",
  degraded: "bg-warning-muted text-warning",
  offline: "bg-error-muted text-error",
  error: "bg-error-muted text-error",
  failed: "bg-error-muted text-error",
  running: "bg-info-muted text-info",
  queued: "bg-surface-3 text-text-secondary",
  draft: "bg-surface-3 text-text-secondary",
  paused: "bg-warning-muted text-warning",
  completed: "bg-success-muted text-success",
  cancelled: "bg-surface-3 text-text-muted",
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variant =
    variants[status.toLowerCase()] || "bg-surface-3 text-text-secondary";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-badge px-2 py-0.5 text-xs font-medium capitalize",
        variant,
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
