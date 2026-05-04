import { cn } from "@/lib/cn";
import { useMonitoringStore } from "@/stores/monitoring.store";

export function WSStatusDot() {
  const wsStatus = useMonitoringStore((s) => s.wsStatus);

  return (
    <div className="relative group">
      <span className={cn(
        "block h-2.5 w-2.5 rounded-full transition-colors",
        wsStatus === "connected" ? "bg-success animate-pulse" :
        wsStatus === "reconnecting" ? "bg-warning animate-pulse" : "bg-error",
      )} />
      {/* Tooltip */}
      <div className="absolute left-1/2 top-full mt-2 -translate-x-1/2 hidden group-hover:block whitespace-nowrap rounded-md bg-surface-3 px-2.5 py-1.5 text-2xs text-text-primary shadow-dropdown z-50">
        {wsStatus === "connected" ? "Live — connected" : wsStatus === "reconnecting" ? "Reconnecting..." : "Disconnected"}
      </div>
    </div>
  );
}
