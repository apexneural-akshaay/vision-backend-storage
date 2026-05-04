import { cn } from "../cn";

const colors = {
  healthy: "bg-success",
  "needs-review": "bg-warning",
  blocked: "bg-error",
  running: "bg-info animate-pulse-subtle",
  idle: "bg-text-disabled",
} as const;

export interface StatusDotProps {
  status: keyof typeof colors;
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}

const sizes = {
  sm: "h-1.5 w-1.5",
  md: "h-2 w-2",
  lg: "h-2.5 w-2.5",
} as const;

export function StatusDot({
  status,
  size = "md",
  label,
  className,
}: StatusDotProps) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className={cn("shrink-0 rounded-full", colors[status], sizes[size])} />
      {label && <span className="text-sm text-text-secondary">{label}</span>}
    </span>
  );
}
