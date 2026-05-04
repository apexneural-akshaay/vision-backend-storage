import {
  ArrowLeft, Settings, Code2, HelpCircle, Share2, Bell, History, Link as LinkIcon,
  Rocket, Play, ChevronDown, Check,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useState, useRef, useEffect } from "react";

interface Props {
  name: string;
  onNameChange: (v: string) => void;
  onBack: () => void;
  onAutoLayout: () => void;
  onToggleExec: () => void;
  onRun: () => void;
  onSave: () => void;
  onSaveAsAsset?: () => void;
  onOpenRunPanel?: () => void;
  isRunning?: boolean;
  hasSelection?: boolean;
  nodeCount?: number;
  execOpen?: boolean;
  hasUnsavedChanges?: boolean;
  onDiscard?: () => void;
  alertCount?: number;
  builderAssistMode?: "manual" | "quick" | "auto";
  onBuilderAssistChange?: (mode: "manual" | "quick" | "auto") => void;
}

export function EditorToolbar({
  name, onNameChange, onBack, onRun, onSave, onOpenRunPanel,
  isRunning, hasUnsavedChanges = true, onDiscard,
  alertCount = 0, builderAssistMode = "auto", onBuilderAssistChange,
}: Props) {
  const [assistOpen, setAssistOpen] = useState(false);
  const [deployMode, setDeployMode] = useState("Auto");
  const assistRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (assistRef.current && !assistRef.current.contains(e.target as Node)) {
        setAssistOpen(false);
      }
    }
    if (assistOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [assistOpen]);

  return (
    <div className="relative flex h-14 shrink-0 items-center gap-2 bg-surface-0 px-4 border-b border-border">
      {/* Left group: name + icons in a floating card */}
      <div className="flex items-center gap-1.5 rounded-xl border border-border bg-surface-0 px-3 py-2 shadow-sm">
        <button
          onClick={onBack}
          className="flex h-7 w-7 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-2 hover:text-text-primary"
          title="Back"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5">
            <input
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              className="min-w-0 max-w-[200px] rounded bg-transparent px-1 py-0.5 text-sm font-semibold text-text-primary hover:bg-surface-2 focus:bg-surface-2 focus:outline-none focus:ring-2 focus:ring-accent/30"
              placeholder="Untitled Workflow"
            />
            <IconBtn title="Settings"><Settings className="h-3.5 w-3.5" /></IconBtn>
            <IconBtn title="View code"><Code2 className="h-3.5 w-3.5" /></IconBtn>
            <IconBtn title="Help"><HelpCircle className="h-3.5 w-3.5" /></IconBtn>
            <IconBtn title="Share"><Share2 className="h-3.5 w-3.5" /></IconBtn>
          </div>
          <div className="flex items-center gap-1 px-1">
            <span className="rounded bg-accent/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-accent">
              Serverless API
            </span>
            <Check className="h-2.5 w-2.5 text-success" />
          </div>
        </div>
      </div>

      {/* Center spacer */}
      <div className="flex-1" />

      {/* Right group: alerts + history + auto + deploy + run + save + publish */}
      <div className="flex items-center gap-1.5">
        {/* Alert bell with Builder Assist popover */}
        <div className="relative" ref={assistRef}>
          <button
            onClick={() => setAssistOpen((v) => !v)}
            className={cn(
              "relative flex h-9 w-9 items-center justify-center rounded-lg border bg-surface-0 transition-colors",
              alertCount > 0
                ? "border-rose-400/30 bg-rose-50 text-rose-600 hover:bg-rose-100"
                : "border-border text-text-secondary hover:bg-surface-2",
            )}
            title="Builder Assist"
          >
            <Bell className="h-4 w-4" />
            {alertCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                {alertCount}
              </span>
            )}
          </button>

          {assistOpen && (
            <div className="absolute right-0 top-12 z-50 w-[340px] rounded-xl border border-border bg-surface-0 shadow-modal p-4">
              <div className="mb-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Builder Assist</div>
                <p className="mt-1 text-xs text-text-muted">
                  Choose how much help the builder gives while you connect and insert blocks.
                </p>
              </div>
              <div className="space-y-2">
                {(
                  [
                    { key: "manual", label: "Manual", desc: "Manual builder. No suggestions and no automatic field wiring." },
                    { key: "quick", label: "Quick", desc: "Show suggestions, but only apply them when you accept them." },
                    { key: "auto", label: "Auto", desc: "Automatically wire compatible fields when blocks are connected or inserted." },
                  ] as const
                ).map((opt) => {
                  const active = builderAssistMode === opt.key;
                  return (
                    <button
                      key={opt.key}
                      onClick={() => {
                        onBuilderAssistChange?.(opt.key);
                        setAssistOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-start gap-2 rounded-lg border p-3 text-left transition-colors",
                        active
                          ? "border-accent/40 bg-accent/5"
                          : "border-border hover:bg-surface-2",
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className={cn("text-sm font-semibold", active ? "text-accent" : "text-text-primary")}>
                            {opt.label}
                          </span>
                          {active && (
                            <span className="rounded bg-accent-muted px-1.5 py-px text-[9px] font-bold uppercase tracking-wider text-accent">
                              Selected
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-text-muted">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <IconBtn title="History" large><History className="h-4 w-4" /></IconBtn>

        {/* Auto/deployment target dropdown */}
        <button
          className="flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface-0 px-3 text-xs font-semibold text-text-primary transition-colors hover:bg-surface-2"
          onClick={() => {
            const modes = ["Auto", "Dedicated", "On-Prem"];
            const i = modes.indexOf(deployMode);
            setDeployMode(modes[(i + 1) % modes.length]);
          }}
          title="Deployment target"
        >
          <LinkIcon className="h-3.5 w-3.5" />
          {deployMode}
          <ChevronDown className="h-3.5 w-3.5" />
        </button>

        {/* Deploy */}
        <button
          onClick={onSave}
          className="flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface-0 px-3 text-xs font-semibold text-text-primary transition-all hover:border-accent/40 hover:bg-surface-2"
          title="Deploy"
        >
          <Rocket className="h-3.5 w-3.5" />
          Deploy
        </button>

        {/* Run with chevron dropdown */}
        <div className="flex items-center rounded-lg border border-border bg-surface-0 shadow-sm overflow-hidden">
          <button
            onClick={onRun}
            disabled={isRunning}
            className={cn(
              "flex h-9 items-center gap-1.5 px-3 text-xs font-semibold transition-colors",
              isRunning
                ? "cursor-wait bg-accent/10 text-accent"
                : "text-text-primary hover:bg-surface-2",
            )}
            title="Test pipeline"
          >
            {isRunning ? (
              <>
                <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
                Running…
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                Run
              </>
            )}
          </button>
          <button
            onClick={onOpenRunPanel}
            className="flex h-9 w-7 items-center justify-center border-l border-border text-text-muted hover:bg-surface-2 hover:text-text-primary"
            title="Run options"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Save */}
        <button
          onClick={onSave}
          disabled={!hasUnsavedChanges}
          className={cn(
            "flex h-9 items-center rounded-lg border px-4 text-xs font-semibold transition-all",
            hasUnsavedChanges
              ? "border-border bg-surface-0 text-text-primary hover:bg-surface-2"
              : "cursor-not-allowed border-border bg-surface-1 text-text-disabled",
          )}
          title="Save"
        >
          Save
        </button>

        {/* Publish */}
        <button
          onClick={onSave}
          className="flex h-9 items-center rounded-lg bg-accent px-4 text-xs font-semibold text-white shadow-sm transition-all hover:bg-accent-hover hover:shadow-[0_6px_16px_-4px] hover:shadow-accent/60"
          title="Publish"
        >
          Publish
        </button>
      </div>

      {/* Unsaved changes indicator */}
      {hasUnsavedChanges && (
        <div className="absolute -bottom-6 right-4 flex items-center gap-2 text-[11px] text-text-muted">
          <span>Unsaved changes</span>
          <span className="text-text-disabled">·</span>
          <button onClick={onDiscard} className="font-semibold text-text-secondary hover:text-error hover:underline">
            Discard
          </button>
        </div>
      )}
    </div>
  );
}

function IconBtn({
  title, large, children,
}: { title: string; large?: boolean; children: React.ReactNode }) {
  return (
    <button
      title={title}
      className={cn(
        "flex items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-2 hover:text-text-primary",
        large ? "h-9 w-9 border border-border bg-surface-0" : "h-7 w-7",
      )}
    >
      {children}
    </button>
  );
}
