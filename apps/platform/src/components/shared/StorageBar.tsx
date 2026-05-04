import { cn } from "@/lib/cn";
import { HardDrive } from "lucide-react";

interface StorageBarProps {
  used: number;
  total: number;
  health?: "healthy" | "warning" | "failed";
  label?: string;
  className?: string;
}

export function StorageBar({ used, total, health = "healthy", label, className }: StorageBarProps) {
  const pct = total > 0 ? (used / total) * 100 : 0;
  const barColor = pct > 90 ? "bg-error" : pct > 75 ? "bg-warning" : "bg-success";
  const freeGB = total - used;

  return (
    <div className={cn("space-y-1", className)}>
      {label && <span className="text-2xs text-text-muted">{label}</span>}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 rounded-full bg-surface-3 overflow-hidden">
          <div className={cn("h-full rounded-full transition-all", barColor)} style={{ width: `${pct}%` }} />
        </div>
        <span className="text-2xs text-text-muted tabular-nums shrink-0">{Math.round(pct)}%</span>
      </div>
      <div className="flex items-center justify-between text-2xs text-text-muted">
        <span>{used} / {total} GB</span>
        <div className="flex items-center gap-1">
          {health !== "healthy" && (
            <span className={cn("rounded-badge px-1.5 py-0.5 text-[9px] font-medium", health === "warning" ? "bg-warning-muted text-warning" : "bg-error-muted text-error")}>
              {health === "warning" ? "HDD Warning" : "HDD Failed"}
            </span>
          )}
          <span>{freeGB} GB free</span>
        </div>
      </div>
    </div>
  );
}
