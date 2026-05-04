import { useRef, useEffect } from "react";
import { cn } from "../cn";

export interface LogLine {
  timestamp: string;
  level: "info" | "warn" | "error" | "debug";
  message: string;
}

export interface LogViewerProps {
  lines: LogLine[];
  maxHeight?: string;
  autoScroll?: boolean;
  className?: string;
}

const levelColors = {
  info: "text-info",
  warn: "text-warning",
  error: "text-error",
  debug: "text-text-muted",
} as const;

const levelLabels = {
  info: "INF",
  warn: "WRN",
  error: "ERR",
  debug: "DBG",
} as const;

export function LogViewer({
  lines,
  maxHeight = "400px",
  autoScroll = true,
  className,
}: LogViewerProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [lines.length, autoScroll]);

  return (
    <div
      className={cn(
        "overflow-auto rounded-card border border-border bg-surface-0 p-3 font-mono text-xs leading-relaxed",
        className,
      )}
      style={{ maxHeight }}
    >
      {lines.length === 0 && (
        <p className="text-text-disabled">No log entries</p>
      )}
      {lines.map((line, i) => (
        <div key={i} className="flex gap-3 py-0.5 hover:bg-surface-2/40">
          <span className="shrink-0 text-text-disabled">{line.timestamp}</span>
          <span className={cn("shrink-0 font-semibold", levelColors[line.level])}>
            {levelLabels[line.level]}
          </span>
          <span className="text-text-secondary">{line.message}</span>
        </div>
      ))}
      <div ref={endRef} />
    </div>
  );
}
