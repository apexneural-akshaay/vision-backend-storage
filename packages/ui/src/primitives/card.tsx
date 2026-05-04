import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../cn";

/* ── Card Root ── */
export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "interactive";
  stageAccent?: string; // CSS color for top border
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "default", stageAccent, style, ...props }, ref) => {
    return (
      <div
        ref={ref}
        style={{
          ...(stageAccent ? { borderTopColor: stageAccent } : {}),
          ...style,
        }}
        className={cn(
          "rounded-card border bg-surface-1 transition-shadow duration-150",
          stageAccent ? "border-t-2" : "border-border",
          variant === "elevated" && "shadow-card",
          variant === "interactive" &&
            "cursor-pointer shadow-card hover:shadow-card-hover",
          !stageAccent && "border-border",
          className,
        )}
        {...props}
      />
    );
  },
);
Card.displayName = "Card";

/* ── Card.Header ── */
export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex items-center justify-between border-b border-border px-5 py-3.5", className)}
      {...props}
    />
  );
}

/* ── Card.Title ── */
export function CardTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-md font-semibold text-text-primary", className)}
      {...props}
    />
  );
}

/* ── Card.Body ── */
export function CardBody({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-5 py-4", className)} {...props} />;
}

/* ── Card.Footer ── */
export function CardFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex items-center border-t border-border px-5 py-3", className)}
      {...props}
    />
  );
}
