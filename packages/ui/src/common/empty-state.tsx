import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import { cn } from "../cn";
import type { ReactNode } from "react";

export interface EmptyStateProps {
  icon?: LucideIcon;
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title = "No data",
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-16", className)}>
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-card bg-surface-2">
        <Icon size={24} className="text-text-muted" />
      </div>
      <h3 className="text-md font-medium text-text-primary">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-center text-sm text-text-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
