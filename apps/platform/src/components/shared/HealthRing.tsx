import { cn } from "@/lib/cn";

interface HealthRingProps {
  value: number;
  label: string;
  size?: number;
  className?: string;
}

export function HealthRing({
  value,
  label,
  size = 72,
  className,
}: HealthRingProps) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  const color =
    value < 60 ? "text-success" : value < 80 ? "text-warning" : "text-error";

  return (
    <div className={cn("flex flex-col items-center gap-1.5", className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="absolute inset-0 -rotate-90"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--surface-3)"
            strokeWidth={4}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            className={color}
            stroke="currentColor"
            strokeWidth={4}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn("text-sm font-bold", color)}>{value}%</span>
        </div>
      </div>
      <span className="text-2xs font-medium text-text-muted">{label}</span>
    </div>
  );
}
