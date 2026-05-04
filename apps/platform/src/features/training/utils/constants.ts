import type { LoopStage, ProjectStatus } from "@/features/training/types/common";

/* ── Stage configuration ── */

export interface StageConfig {
  key: LoopStage;
  label: string;
  route: string;
  color: string;
  lightHex: string;
  darkHex: string;
  icon: string;
}

export const STAGE_CONFIG: Record<LoopStage, StageConfig> = {
  dataset: {
    key: "dataset",
    label: "Dataset",
    route: "dataset",
    color: "var(--stage-dataset)",
    lightHex: "#6366F1",
    darkHex: "#A5B4FC",
    icon: "database",
  },
  train: {
    key: "train",
    label: "Train",
    route: "train",
    color: "var(--stage-train)",
    lightHex: "#0D9488",
    darkHex: "#5EEAD4",
    icon: "brain",
  },
  inference: {
    key: "inference",
    label: "Inference",
    route: "inference",
    color: "var(--stage-inference)",
    lightHex: "#7C3AED",
    darkHex: "#C4B5FD",
    icon: "play",
  },
  "output-review": {
    key: "output-review",
    label: "Output Review",
    route: "review",
    color: "var(--stage-output-review)",
    lightHex: "#D97706",
    darkHex: "#FCD34D",
    icon: "eye",
  },
  retrain: {
    key: "retrain",
    label: "Retrain",
    route: "retrain",
    color: "var(--stage-retrain)",
    lightHex: "#2563EB",
    darkHex: "#93C5FD",
    icon: "refresh-cw",
  },
  evaluation: {
    key: "evaluation",
    label: "Evaluation",
    route: "evaluation",
    color: "var(--stage-evaluation)",
    lightHex: "#DB2777",
    darkHex: "#F9A8D4",
    icon: "bar-chart-3",
  },
  promotion: {
    key: "promotion",
    label: "Promotion",
    route: "promotion",
    color: "var(--stage-promotion)",
    lightHex: "#16A34A",
    darkHex: "#86EFAC",
    icon: "rocket",
  },
};

export const STAGE_ORDER: LoopStage[] = [
  "dataset",
  "train",
  "inference",
  "output-review",
  "retrain",
  "evaluation",
  "promotion",
];

/* ── Status configuration ── */

export interface StatusConfig {
  label: string;
  color: string;
  bgClass: string;
}

export const STATUS_CONFIG: Record<ProjectStatus, StatusConfig> = {
  healthy: {
    label: "Healthy",
    color: "var(--success)",
    bgClass: "bg-success-muted text-success",
  },
  "needs-review": {
    label: "Needs Review",
    color: "var(--warning)",
    bgClass: "bg-warning-muted text-warning",
  },
  blocked: {
    label: "Blocked",
    color: "var(--error)",
    bgClass: "bg-error-muted text-error",
  },
};

/* ── Chart palette (light / dark) ── */

export const CHART_COLORS_LIGHT = [
  "#6366F1", "#0D9488", "#7C3AED", "#D97706", "#DB2777",
  "#2563EB", "#16A34A", "#DC2626", "#0891B2", "#9333EA",
];

export const CHART_COLORS_DARK = [
  "#A5B4FC", "#5EEAD4", "#C4B5FD", "#FCD34D", "#F9A8D4",
  "#93C5FD", "#86EFAC", "#FCA5A5", "#67E8F9", "#D8B4FE",
];
