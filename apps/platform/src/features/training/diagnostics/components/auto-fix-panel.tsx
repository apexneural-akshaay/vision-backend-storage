import { useState } from "react";
import {
  Wand2,
  Check,
  ChevronRight,
  SlidersHorizontal,
  RefreshCw,
  Layers,
  Gauge,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody, CardFooter } from "@vision/ui";

interface FixSuggestion {
  id: string;
  title: string;
  category: "learning-rate" | "optimizer" | "normalization" | "batch-size" | "architecture";
  impact: "high" | "medium" | "low";
  description: string;
  currentValue: string;
  suggestedValue: string;
  reason: string;
  icon: typeof SlidersHorizontal;
}

const suggestions: FixSuggestion[] = [
  {
    id: "fix-1",
    title: "Reduce Learning Rate",
    category: "learning-rate",
    impact: "high",
    description: "Learning rate is causing gradient explosion in output layer",
    currentValue: "0.005",
    suggestedValue: "0.0005",
    reason: "Output layer gradient norm is 14.87 (threshold: 1.0). Reducing LR by 10x will stabilize gradient flow.",
    icon: SlidersHorizontal,
  },
  {
    id: "fix-2",
    title: "Add Gradient Clipping",
    category: "optimizer",
    impact: "high",
    description: "Clip gradient norms to prevent exploding gradients",
    currentValue: "None",
    suggestedValue: "max_norm=1.0",
    reason: "Gradient clipping will cap the norm at 1.0, preventing the output layer from destabilizing the entire network.",
    icon: Gauge,
  },
  {
    id: "fix-3",
    title: "Add Batch Normalization",
    category: "normalization",
    impact: "medium",
    description: "Insert BatchNorm layers between conv2d_3 and conv2d_4",
    currentValue: "No normalization",
    suggestedValue: "BatchNorm2d after conv2d_3, conv2d_4",
    reason: "Gradient vanishing in layers 3-4 suggests activation distributions are shifting. BatchNorm will stabilize internal representations.",
    icon: Layers,
  },
  {
    id: "fix-4",
    title: "Increase Batch Size",
    category: "batch-size",
    impact: "medium",
    description: "Current batch size may be too small for stable gradient estimates",
    currentValue: "16",
    suggestedValue: "32",
    reason: "Larger batch provides smoother gradient estimates, reducing noise that amplifies into instability at deeper layers.",
    icon: RefreshCw,
  },
  {
    id: "fix-5",
    title: "Switch to AdamW Optimizer",
    category: "optimizer",
    impact: "low",
    description: "AdamW provides better weight decay handling than Adam",
    currentValue: "Adam",
    suggestedValue: "AdamW (weight_decay=0.01)",
    reason: "Decoupled weight decay regularization helps prevent overfitting and stabilizes training in later epochs.",
    icon: Sparkles,
  },
];

const impactColors = {
  high: "error" as const,
  medium: "warning" as const,
  low: "info" as const,
};

const categoryLabels: Record<string, string> = {
  "learning-rate": "Learning Rate",
  optimizer: "Optimizer",
  normalization: "Normalization",
  "batch-size": "Batch Size",
  architecture: "Architecture",
};

export function AutoFixPanel() {
  const [applied, setApplied] = useState<Set<string>>(new Set());
  const [applyingAll, setApplyingAll] = useState(false);

  const handleApply = (id: string) => {
    setApplied((prev) => new Set([...prev, id]));
  };

  const handleApplyAll = () => {
    setApplyingAll(true);
    // Simulate sequential application
    const ids = suggestions.filter((s) => !applied.has(s.id)).map((s) => s.id);
    ids.forEach((id, i) => {
      setTimeout(() => {
        setApplied((prev) => new Set([...prev, id]));
        if (i === ids.length - 1) setApplyingAll(false);
      }, (i + 1) * 400);
    });
  };

  const allApplied = suggestions.every((s) => applied.has(s.id));
  const appliedCount = applied.size;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Wand2 size={18} className="text-accent" />
          <CardTitle>Auto Fix Training</CardTitle>
          <Badge variant="accent" size="sm">PRO</Badge>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-muted">
            {appliedCount}/{suggestions.length} applied
          </span>
          <Button
            size="sm"
            leftIcon={<Wand2 size={14} />}
            onClick={handleApplyAll}
            isLoading={applyingAll}
            disabled={allApplied}
          >
            {allApplied ? "All Applied" : "Apply All Fixes"}
          </Button>
        </div>
      </CardHeader>

      <CardBody className="space-y-3">
        <p className="text-sm text-text-muted">
          Based on current diagnostics, the system recommends the following fixes
          to resolve training issues. Review each suggestion before applying.
        </p>

        {suggestions.map((fix) => {
          const isApplied = applied.has(fix.id);
          const FIcon = fix.icon;

          return (
            <div
              key={fix.id}
              className={cn(
                "rounded-card border p-4 transition-all duration-200",
                isApplied
                  ? "border-success-border bg-success-muted"
                  : "border-border bg-surface-0",
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <FIcon
                      size={16}
                      className={isApplied ? "text-success" : "text-accent"}
                    />
                    <span className="text-sm font-semibold text-text-primary">
                      {fix.title}
                    </span>
                    <Badge variant={impactColors[fix.impact]} size="sm">
                      {fix.impact} impact
                    </Badge>
                    <Badge variant="default" size="sm">
                      {categoryLabels[fix.category]}
                    </Badge>
                    {isApplied && (
                      <Badge variant="success" size="sm" dot>
                        Applied
                      </Badge>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-text-secondary">
                    {fix.description}
                  </p>

                  {/* Before → After */}
                  <div className="mt-2 flex items-center gap-3 text-xs">
                    <div className="rounded-badge bg-surface-2 px-2 py-1">
                      <span className="text-text-muted">Current: </span>
                      <span className="font-mono font-medium text-error line-through">
                        {fix.currentValue}
                      </span>
                    </div>
                    <ChevronRight size={12} className="text-text-disabled" />
                    <div className="rounded-badge bg-surface-2 px-2 py-1">
                      <span className="text-text-muted">Suggested: </span>
                      <span className="font-mono font-medium text-success">
                        {fix.suggestedValue}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2 text-2xs text-text-muted">{fix.reason}</p>
                </div>

                {/* Apply button */}
                <Button
                  variant={isApplied ? "success" : "secondary"}
                  size="sm"
                  leftIcon={
                    isApplied ? <Check size={14} /> : <Wand2 size={14} />
                  }
                  disabled={isApplied}
                  onClick={() => handleApply(fix.id)}
                  className="shrink-0"
                >
                  {isApplied ? "Applied" : "Apply"}
                </Button>
              </div>
            </div>
          );
        })}
      </CardBody>

      {allApplied && (
        <CardFooter>
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2">
              <Check size={16} className="text-success" />
              <span className="text-sm font-medium text-success">
                All fixes applied — restart training to take effect
              </span>
            </div>
            <Button size="sm" leftIcon={<RefreshCw size={14} />}>
              Restart Training
            </Button>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
