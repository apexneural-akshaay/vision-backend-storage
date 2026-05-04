import { type ReactNode, type HTMLAttributes, type ThHTMLAttributes } from "react";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { cn } from "../cn";

/* ── Table Root ── */
export function Table({
  className,
  ...props
}: HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="overflow-x-auto">
      <table
        className={cn("w-full text-sm text-text-secondary", className)}
        {...props}
      />
    </div>
  );
}

/* ── Table Head ── */
export function TableHead({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={cn("border-b border-border bg-surface-2", className)}
      {...props}
    />
  );
}

/* ── Table Header Cell (sortable) ── */
export interface TableThProps extends ThHTMLAttributes<HTMLTableCellElement> {
  sortable?: boolean;
  sortDir?: "asc" | "desc" | null;
  onSort?: () => void;
}

export function TableTh({
  className,
  sortable,
  sortDir,
  onSort,
  children,
  ...props
}: TableThProps) {
  const SortIcon =
    sortDir === "asc" ? ArrowUp : sortDir === "desc" ? ArrowDown : ArrowUpDown;

  return (
    <th
      className={cn(
        "px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-text-muted",
        sortable && "cursor-pointer select-none hover:text-text-secondary",
        className,
      )}
      onClick={sortable ? onSort : undefined}
      {...props}
    >
      <span className="inline-flex items-center gap-1">
        {children}
        {sortable && <SortIcon size={12} />}
      </span>
    </th>
  );
}

/* ── Table Body ── */
export function TableBody({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn("divide-y divide-border", className)} {...props} />;
}

/* ── Table Row ── */
export function TableRow({
  className,
  ...props
}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn(
        "transition-colors hover:bg-surface-2/50",
        className,
      )}
      {...props}
    />
  );
}

/* ── Table Cell ── */
export function TableCell({
  className,
  ...props
}: HTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={cn("px-4 py-3 text-sm text-text-primary", className)}
      {...props}
    />
  );
}

/* ── Empty Table State ── */
export function TableEmpty({
  colSpan,
  children,
}: {
  colSpan: number;
  children?: ReactNode;
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-12 text-center text-sm text-text-muted">
        {children ?? "No data available"}
      </td>
    </tr>
  );
}
