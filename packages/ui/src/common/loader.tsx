import { Loader2 } from "lucide-react";
import { cn } from "../cn";

export interface LoaderProps {
  label?: string;
  size?: number;
  className?: string;
}

export function Loader({ label = "Loading...", size = 20, className }: LoaderProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2 py-12", className)}>
      <Loader2 size={size} className="animate-spin text-accent" />
      <span className="text-sm text-text-muted">{label}</span>
    </div>
  );
}
