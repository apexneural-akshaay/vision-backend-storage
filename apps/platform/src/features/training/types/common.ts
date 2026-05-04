/* ── Loop Stages ── */

export const LOOP_STAGES = [
  "dataset",
  "train",
  "inference",
  "output-review",
  "retrain",
  "evaluation",
  "promotion",
] as const;

export type LoopStage = (typeof LOOP_STAGES)[number];

/* ── Status ── */

export type ProjectStatus = "healthy" | "needs-review" | "blocked";

export type RunStatus =
  | "queued"
  | "running"
  | "completed"
  | "failed"
  | "paused"
  | "cancelled";

/* ── Project ── */

export interface Project {
  id: string;
  name: string;
  deployment: string;
  modelCategory: string;
  currentStage: LoopStage;
  status: ProjectStatus;
  lastActivity: string; // ISO timestamp
  description?: string;
}

/* ── Dataset ── */

export interface DatasetVersion {
  id: string;
  version: string;
  parentVersion?: string;
  createdAt: string;
  totalSamples: number;
  classDistribution: Record<string, number>;
  sourceBreakdown: Record<string, number>;
}

/* ── Training Run ── */

export interface TrainingRun {
  id: string;
  projectId: string;
  datasetVersionId: string;
  status: RunStatus;
  config: Record<string, unknown>;
  metrics: {
    epoch: number;
    totalEpochs: number;
    loss: number;
    accuracy: number;
    learningRate: number;
  };
  startedAt: string;
  completedAt?: string;
}

/* ── Model Version ── */

export interface ModelVersion {
  id: string;
  projectId: string;
  version: string;
  trainingRunId: string;
  datasetVersionId: string;
  metrics: Record<string, number>;
  promotedAt?: string;
  promotedBy?: string;
  status: "draft" | "staging" | "production" | "archived";
}

/* ── Audit Entry ── */

export interface AuditEntry {
  id: string;
  projectId: string;
  action: string;
  user: string;
  timestamp: string;
  details: Record<string, unknown>;
}
