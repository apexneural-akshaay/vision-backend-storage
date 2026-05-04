import { cn } from "../cn";

export type LoopStage =
  | "dataset"
  | "train"
  | "inference"
  | "output-review"
  | "retrain"
  | "evaluation"
  | "promotion";

const stageLabels: Record<LoopStage, string> = {
  dataset: "Dataset",
  train: "Train",
  inference: "Inference",
  "output-review": "Review",
  retrain: "Retrain",
  evaluation: "Evaluate",
  promotion: "Promote",
};

const stageBgClass: Record<LoopStage, string> = {
  dataset: "stage-bg-dataset",
  train: "stage-bg-train",
  inference: "stage-bg-inference",
  "output-review": "stage-bg-output-review",
  retrain: "stage-bg-retrain",
  evaluation: "stage-bg-evaluation",
  promotion: "stage-bg-promotion",
};

export interface StageIndicatorProps {
  stage: LoopStage;
  className?: string;
}

export function StageIndicator({ stage, className }: StageIndicatorProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-badge px-2 py-0.5 text-xs font-medium",
        stageBgClass[stage],
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {stageLabels[stage]}
    </span>
  );
}
