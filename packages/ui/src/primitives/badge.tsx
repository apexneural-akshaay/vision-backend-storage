import { type HTMLAttributes } from "react";
import { cn } from "../cn";

const variants = {
  default: "bg-surface-3 text-text-secondary",
  accent: "bg-accent-muted text-accent",
  success: "bg-success-muted text-success",
  warning: "bg-warning-muted text-warning",
  error: "bg-error-muted text-error",
  info: "bg-info-muted text-info",
  // Stage variants
  dataset: "stage-bg-dataset",
  train: "stage-bg-train",
  inference: "stage-bg-inference",
  "output-review": "stage-bg-output-review",
  retrain: "stage-bg-retrain",
  evaluation: "stage-bg-evaluation",
  promotion: "stage-bg-promotion",
} as const;

const sizes = {
  sm: "px-1.5 py-0.5 text-2xs",
  md: "px-2 py-0.5 text-xs",
  lg: "px-2.5 py-1 text-xs",
} as const;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  dot?: boolean;
}

export function Badge({
  className,
  variant = "default",
  size = "md",
  dot = false,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-badge font-medium",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {dot && (
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
      )}
      {children}
    </span>
  );
}
