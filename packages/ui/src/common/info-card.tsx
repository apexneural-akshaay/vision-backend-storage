import { type ReactNode } from "react";
import {
  Info,
  AlertTriangle,
  Lightbulb,
  Rocket,
  TrendingUp,
  ShieldCheck,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../cn";

type InfoCardVariant = "info" | "tip" | "warning" | "success" | "insight" | "onboarding";

const variantConfig: Record<
  InfoCardVariant,
  { icon: LucideIcon; bg: string; border: string; iconColor: string; titleColor: string }
> = {
  info: {
    icon: Info,
    bg: "bg-info-muted",
    border: "border-info-border",
    iconColor: "text-info",
    titleColor: "text-info",
  },
  tip: {
    icon: Lightbulb,
    bg: "bg-accent-muted",
    border: "border-accent",
    iconColor: "text-accent",
    titleColor: "text-accent",
  },
  warning: {
    icon: AlertTriangle,
    bg: "bg-warning-muted",
    border: "border-warning-border",
    iconColor: "text-warning",
    titleColor: "text-warning",
  },
  success: {
    icon: ShieldCheck,
    bg: "bg-success-muted",
    border: "border-success-border",
    iconColor: "text-success",
    titleColor: "text-success",
  },
  insight: {
    icon: TrendingUp,
    bg: "bg-surface-2",
    border: "border-border",
    iconColor: "text-accent",
    titleColor: "text-text-primary",
  },
  onboarding: {
    icon: Rocket,
    bg: "bg-accent-muted",
    border: "border-accent",
    iconColor: "text-accent",
    titleColor: "text-accent",
  },
};

export interface InfoCardProps {
  variant?: InfoCardVariant;
  title: string;
  children: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  action?: ReactNode;
  className?: string;
  compact?: boolean;
}

export function InfoCard({
  variant = "info",
  title,
  children,
  dismissible = false,
  onDismiss,
  action,
  className,
  compact = false,
}: InfoCardProps) {
  const config = variantConfig[variant];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "rounded-card border",
        config.bg,
        config.border,
        compact ? "px-4 py-2.5" : "px-5 py-3.5",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <Icon
          size={compact ? 14 : 16}
          className={cn("mt-0.5 shrink-0", config.iconColor)}
        />
        <div className="min-w-0 flex-1">
          <p className={cn("font-semibold", config.titleColor, compact ? "text-xs" : "text-sm")}>
            {title}
          </p>
          <div className={cn("mt-0.5 text-text-secondary", compact ? "text-2xs" : "text-xs")}>
            {children}
          </div>
          {action && <div className="mt-2">{action}</div>}
        </div>
        {dismissible && (
          <button
            onClick={onDismiss}
            className="shrink-0 text-text-muted hover:text-text-primary"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
