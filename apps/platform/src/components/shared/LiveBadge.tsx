import { cn } from "@/lib/cn";

export function LiveBadge({ className }: { className?: string }) {
  return (
    <div className={cn("inline-flex items-center gap-1.5 rounded-full bg-success/15 px-2 py-0.5", className)}>
      <span className="h-2 w-2 animate-pulse rounded-full bg-success" />
      <span className="text-[10px] font-bold text-success tracking-wide">LIVE</span>
    </div>
  );
}
