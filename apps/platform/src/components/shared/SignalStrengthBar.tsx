import { cn } from "@/lib/cn";

export function SignalStrengthBar({ strength, className }: { strength: number; className?: string }) {
  const bars = 5;
  const activeBars = Math.ceil((strength / 100) * bars);
  const color = strength > 60 ? "bg-success" : strength > 30 ? "bg-warning" : "bg-error";

  return (
    <div className={cn("flex items-end gap-0.5", className)}>
      {Array.from({ length: bars }, (_, i) => (
        <div
          key={i}
          className={cn("w-1 rounded-sm transition-colors", i < activeBars ? color : "bg-surface-4")}
          style={{ height: `${6 + i * 3}px` }}
        />
      ))}
      <span className={cn("ml-1.5 text-2xs font-medium tabular-nums", strength > 60 ? "text-success" : strength > 30 ? "text-warning" : "text-error")}>
        {strength}%
      </span>
    </div>
  );
}
