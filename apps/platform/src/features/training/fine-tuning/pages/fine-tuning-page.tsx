import { useState, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  SlidersHorizontal, Check, ChevronRight, Layers, Users, Database,
  Brain, Lock, Unlock, Server, Zap, ChevronDown, Building2,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { InfoCard } from "@vision/ui";
import { PageHeader } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody, CardFooter } from "@vision/ui";
import { Button } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Input } from "@vision/ui";
import { mockModels } from "@/data/mock/models.mock";
import { mockClients } from "@/data/mock/clients.mock";

/* ─────────────────────────────────────────
   Step definitions
───────────────────────────────────────── */
const steps = [
  { key: "source",    label: "Source Model",        icon: Brain },
  { key: "client",    label: "Client Context",       icon: Users },
  { key: "dataset",   label: "Client Dataset",       icon: Database },
  { key: "transfer",  label: "Transfer Learning",    icon: Layers },
  { key: "hyperparams", label: "Hyperparameters",    icon: SlidersHorizontal },
  { key: "resources", label: "Resources",            icon: Server },
  { key: "review",    label: "Review & Launch",      icon: Zap },
];

/* ─────────────────────────────────────────
   Adaptation types
───────────────────────────────────────── */
const adaptationTypes = [
  { value: "uniform",     label: "Uniform / Apparel",     desc: "Client uses branded or non-standard coloured PPE" },
  { value: "equipment",   label: "Equipment Variants",    desc: "Client uses specific machinery or tool types" },
  { value: "environment", label: "Environment Adapt",     desc: "Unique lighting, angles, or site backgrounds" },
  { value: "logo",        label: "Brand / Logo ID",       desc: "Verify branded safety gear (hard hat logos, vests)" },
  { value: "classes",     label: "New Classes",           desc: "Add detection classes absent from the base model" },
];

/* ─────────────────────────────────────────
   Transfer learning modes
───────────────────────────────────────── */
const transferModes = [
  {
    value: "head",
    label: "Head Only",
    desc: "Freeze backbone, train only the detection head. Fastest, best when dataset is small (< 1k images).",
    frozenPct: 90,
    epochHint: "10–20 epochs",
  },
  {
    value: "last2",
    label: "Last 2 Layers",
    desc: "Freeze early + middle layers, fine-tune last feature layers and head. Balanced.",
    frozenPct: 70,
    epochHint: "20–40 epochs",
  },
  {
    value: "full",
    label: "Full Fine-Tune",
    desc: "All layers trainable with low LR. Best accuracy, requires larger dataset (> 5k images).",
    frozenPct: 0,
    epochHint: "40–80 epochs",
  },
];

/* ─────────────────────────────────────────
   Per-client mock datasets
───────────────────────────────────────── */
const clientDatasets: Record<string, Array<{
  id: string; name: string; samples: number; classes: string[];
  coverage: string; created: string; annotated: number;
}>> = {
  "client-1": [
    { id: "ds-c1-v1.2", name: "ArmorBuild PPE Dataset v1.2", samples: 2840, classes: ["Blue Hard Hat + Logo", "ArmorBuild Vest", "No Helmet", "No Vest"], coverage: "Mumbai – Plant A, Plant B", created: "2026-04-01", annotated: 97 },
    { id: "ds-c1-v1.0", name: "ArmorBuild PPE Dataset v1.0", samples: 1620, classes: ["Blue Hard Hat + Logo", "ArmorBuild Vest"], coverage: "Mumbai – Plant A", created: "2026-02-10", annotated: 95 },
  ],
  "client-2": [
    { id: "ds-c2-v2.0", name: "SteelForge Uniform Dataset v2.0", samples: 3120, classes: ["Red Hard Hat", "SteelForge Jacket", "No Helmet", "Yellow Vest"], coverage: "Delhi – Factory 1, Factory 2", created: "2026-03-28", annotated: 98 },
  ],
  "client-3": [
    { id: "ds-c3-v1.5", name: "PetroShield PPE Dataset v1.5", samples: 1980, classes: ["White Hard Hat", "PetroShield Coverall", "No Helmet", "No Coverall"], coverage: "Pune – Refinery Block A", created: "2026-03-15", annotated: 94 },
  ],
  "client-4": [
    { id: "ds-c4-v1.0", name: "ConstruMax PPE Dataset v1.0", samples: 1240, classes: ["Orange Hard Hat", "Hi-Vis Vest + Logo", "No Helmet"], coverage: "Bangalore – Site North", created: "2026-02-20", annotated: 92 },
  ],
};
const generalDatasets = [
  { id: "ds-general-v5", name: "PPE General v5.0 (Multi-Site)", samples: 24850, classes: ["Hardhat", "No Hardhat", "Vest", "No Vest", "Person", "Gloves"], coverage: "Multi-site (20 clients)", created: "2026-04-03", annotated: 99 },
  { id: "ds-general-v4.2", name: "PPE General v4.2", samples: 22100, classes: ["Hardhat", "No Hardhat", "Vest", "No Vest", "Person"], coverage: "Multi-site (16 clients)", created: "2026-03-28", annotated: 98 },
];

/* ─────────────────────────────────────────
   GPU options
───────────────────────────────────────── */
const gpuOptions = [
  { value: "t4",     label: "NVIDIA T4 (16 GB)",     cost: 0.35 },
  { value: "a10g",   label: "NVIDIA A10G (24 GB)",    cost: 1.00 },
  { value: "a100",   label: "NVIDIA A100 (40 GB)",    cost: 3.00 },
  { value: "a100-80", label: "NVIDIA A100 (80 GB)",   cost: 5.00 },
];

function estimateCost(epochs: number, gpu: string, mode: string): string {
  const base = gpuOptions.find((g) => g.value === gpu)?.cost ?? 3;
  const modeMultiplier = mode === "head" ? 0.4 : mode === "last2" ? 0.6 : 1.0;
  const hours = (epochs / 20) * modeMultiplier * 1.5;
  const low = (base * hours * 0.8).toFixed(2);
  const high = (base * hours * 1.2).toFixed(2);
  return `$${low} – $${high}`;
}

/* ─────────────────────────────────────────
   Layer Freeze Visualization
───────────────────────────────────────── */
function LayerFreezeViz({ frozenPct }: { frozenPct: number }) {
  const layers = [
    { label: "Conv Stem", depth: 5 },
    { label: "C2f Block 1", depth: 15 },
    { label: "C2f Block 2", depth: 30 },
    { label: "C2f Block 3", depth: 50 },
    { label: "SPPF", depth: 65 },
    { label: "Neck FPN", depth: 80 },
    { label: "Detect Head", depth: 100 },
  ];

  return (
    <div className="space-y-1.5">
      {layers.map((layer) => {
        const isFrozen = layer.depth <= frozenPct;
        return (
          <div key={layer.label} className="flex items-center gap-3">
            <div className="w-24 shrink-0 text-right text-2xs text-text-muted">{layer.label}</div>
            <div className={cn(
              "flex h-7 flex-1 items-center justify-center rounded-md border text-2xs font-semibold transition-colors",
              isFrozen
                ? "border-border bg-surface-2 text-text-muted"
                : "border-accent/30 bg-accent-muted/50 text-accent",
            )}>
              {isFrozen ? <><Lock size={10} className="mr-1" /> Frozen</> : <><Unlock size={10} className="mr-1" /> Trainable</>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────────────────────────────────
   Main Page
───────────────────────────────────────── */
export function FineTuningPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const modelId = searchParams.get("model");
  const sourceModel = modelId ? mockModels.find((m) => m.id === modelId) ?? null : null;

  const [activeStep, setActiveStep] = useState(0);
  const [config, setConfig] = useState({
    // Step 1
    sourceModelId: sourceModel?.id ?? "",
    // Step 2
    clientId: "",
    adaptationType: "uniform",
    adaptationNotes: "",
    // Step 3
    datasetId: "",
    // Step 4
    transferMode: "last2" as "head" | "last2" | "full",
    // Step 5
    lr: "0.0001",
    epochs: "30",
    batchSize: "16",
    optimizer: "adamw",
    scheduler: "cosine",
    weightDecay: "0.0001",
    mixedPrecision: true,
    // Step 6
    gpu: "a100",
  });

  const set = <K extends keyof typeof config>(k: K, v: (typeof config)[K]) =>
    setConfig((c) => ({ ...c, [k]: v }));

  const selectedClient = useMemo(() => mockClients.find((c) => c.id === config.clientId), [config.clientId]);
  const selectedSource = useMemo(() => mockModels.find((m) => m.id === config.sourceModelId), [config.sourceModelId]);
  const availableDatasets = useMemo(() => {
    const client = config.clientId ? (clientDatasets[config.clientId] ?? []) : [];
    return [...client, ...generalDatasets];
  }, [config.clientId]);
  const selectedDataset = useMemo(() => availableDatasets.find((d) => d.id === config.datasetId), [availableDatasets, config.datasetId]);
  const selectedTransfer = useMemo(() => transferModes.find((t) => t.value === config.transferMode), [config.transferMode]);

  const outputModelName = useMemo(() => {
    if (!selectedSource || !selectedClient) return "—";
    const clientShort = selectedClient.name.split(" ")[0];
    return `${selectedSource.name.split(" ")[0]}-${clientShort}-ft-v1.0`;
  }, [selectedSource, selectedClient]);

  const inputCls = "w-full rounded-md border border-border bg-surface-0 px-3 py-2 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

  /* Step panels */
  const panels: React.ReactNode[] = [

    /* ── Step 0: Source Model ── */
    <Card key="source">
      <CardHeader><CardTitle>Select Source Model</CardTitle><span className="text-2xs text-text-muted">Pick the base model to fine-tune from</span></CardHeader>
      <CardBody className="space-y-3">
        {sourceModel && (
          <div className="rounded-lg border border-accent/30 bg-accent-muted/30 px-4 py-3 flex items-center gap-3">
            <Brain size={16} className="text-accent shrink-0" />
            <div>
              <p className="text-xs font-semibold text-text-primary">Launched from Model Zoo: <span className="text-accent">{sourceModel.name}</span></p>
              <p className="text-2xs text-text-muted mt-0.5">{sourceModel.description}</p>
            </div>
            <Button size="sm" variant="ghost" className="ml-auto shrink-0"
              onClick={() => { set("sourceModelId", sourceModel.id); setActiveStep(1); }}>
              Use this model
            </Button>
          </div>
        )}

        <p className="text-xs font-semibold text-text-primary">Available base models</p>
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {mockModels.filter((m) => m.category === "Base Models").map((m) => (
            <div
              key={m.id}
              onClick={() => set("sourceModelId", m.id)}
              className={cn(
                "cursor-pointer rounded-lg border px-4 py-3 transition-all",
                config.sourceModelId === m.id
                  ? "border-accent bg-accent-muted/30"
                  : "border-border hover:border-accent/40 hover:bg-surface-2",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs font-semibold text-text-primary">{m.name}</p>
                    <Badge variant="info" size="sm">{m.backbone}</Badge>
                    <Badge variant="accent" size="sm">{m.taskType}</Badge>
                  </div>
                  <p className="mt-0.5 text-2xs text-text-muted line-clamp-1">{m.description}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-semibold text-success">{m.accuracy}%</p>
                  <p className="text-2xs text-text-muted">{m.size}MB</p>
                </div>
              </div>
              <div className="mt-1.5 flex items-center gap-3 text-2xs text-text-muted">
                <span>{m.classes} classes</span>
                <span className="flex items-center gap-1"><Server size={9} /> {m.deployedCount} deployments</span>
                <span>{m.industries.slice(0, 2).join(", ")}</span>
              </div>
            </div>
          ))}
        </div>
      </CardBody>
      <CardFooter className="justify-end">
        <Button size="sm" rightIcon={<ChevronRight size={14} />}
          disabled={!config.sourceModelId}
          onClick={() => setActiveStep(1)}>Next</Button>
      </CardFooter>
    </Card>,

    /* ── Step 1: Client Context ── */
    <Card key="client">
      <CardHeader>
        <CardTitle>Client Context</CardTitle>
        <span className="text-2xs text-text-muted">Who is this fine-tuned model for, and what needs adapting?</span>
      </CardHeader>
      <CardBody className="space-y-5">
        {/* Client picker */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-text-primary">Client <span className="text-error">*</span></label>
          <div className="relative">
            <Building2 size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <select
              value={config.clientId}
              onChange={(e) => { set("clientId", e.target.value); set("datasetId", ""); }}
              className="w-full rounded-md border border-border bg-surface-0 py-2 pl-8 pr-3 text-xs text-text-primary focus:border-accent focus:outline-none"
            >
              <option value="">— Select a client —</option>
              {mockClients.map((c) => (
                <option key={c.id} value={c.id}>{c.name} · {c.industry}</option>
              ))}
            </select>
          </div>
          {selectedClient && (
            <div className="mt-2 rounded-md border border-border bg-surface-0 px-3 py-2 text-2xs text-text-muted">
              <span className="font-semibold text-text-secondary">{selectedClient.name}</span>
              &nbsp;·&nbsp;{selectedClient.industry}&nbsp;·&nbsp;{selectedClient.subscriptionPlan} plan
              &nbsp;·&nbsp;{selectedClient.branchCount} branches
            </div>
          )}
        </div>

        {/* Adaptation type */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-text-primary">What needs to be adapted? <span className="text-error">*</span></label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {adaptationTypes.map((a) => (
              <div
                key={a.value}
                onClick={() => set("adaptationType", a.value)}
                className={cn(
                  "cursor-pointer rounded-lg border p-3 transition-all",
                  config.adaptationType === a.value
                    ? "border-accent bg-accent-muted/30"
                    : "border-border hover:border-accent/40 hover:bg-surface-2",
                )}
              >
                <div className="flex items-start gap-2">
                  <div className={cn("mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full border-2 transition-colors",
                    config.adaptationType === a.value ? "border-accent bg-accent" : "border-text-muted",
                  )} />
                  <div>
                    <p className="text-xs font-semibold text-text-primary">{a.label}</p>
                    <p className="mt-0.5 text-2xs text-text-muted">{a.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Adaptation notes */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-text-primary">
            Describe the specific adaptation
            <span className="ml-1 text-2xs font-normal text-text-muted">(helps the model understand scope)</span>
          </label>
          <textarea
            value={config.adaptationNotes}
            onChange={(e) => set("adaptationNotes", e.target.value)}
            placeholder={`e.g. "ArmorBuild uses royal blue hard hats with a white 'AB' logo on the front. Workers also wear orange high-vis vests with company branding on the back."`}
            rows={3}
            className={cn(inputCls, "resize-none")}
          />
        </div>
      </CardBody>
      <CardFooter className="justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveStep(0)}>Back</Button>
        <Button size="sm" rightIcon={<ChevronRight size={14} />}
          disabled={!config.clientId}
          onClick={() => setActiveStep(2)}>Next</Button>
      </CardFooter>
    </Card>,

    /* ── Step 2: Client Dataset ── */
    <Card key="dataset">
      <CardHeader>
        <CardTitle>Client Dataset</CardTitle>
        <span className="text-2xs text-text-muted">
          {selectedClient ? `Datasets available for ${selectedClient.name}` : "Select a client first to see scoped datasets"}
        </span>
      </CardHeader>
      <CardBody className="space-y-4">
        {config.clientId && clientDatasets[config.clientId]?.length > 0 && (
          <>
            <p className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
              <Building2 size={12} className="text-accent" /> {selectedClient?.name} — Labeled Datasets
            </p>
            <div className="space-y-2">
              {(clientDatasets[config.clientId] ?? []).map((ds) => (
                <div
                  key={ds.id}
                  onClick={() => set("datasetId", ds.id)}
                  className={cn(
                    "cursor-pointer rounded-lg border p-3 transition-all",
                    config.datasetId === ds.id ? "border-accent bg-accent-muted/30" : "border-border hover:border-accent/40 hover:bg-surface-2",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-text-primary">{ds.name}</p>
                      <p className="mt-0.5 text-2xs text-text-muted">{ds.coverage}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <Badge variant="success" size="sm">{ds.annotated}% annotated</Badge>
                      <p className="mt-1 text-2xs text-text-muted">{ds.samples.toLocaleString()} samples</p>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {ds.classes.map((cls) => (
                      <span key={cls} className="rounded-badge bg-surface-2 px-1.5 py-0.5 text-2xs text-text-muted">{cls}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* General datasets as fallback */}
        <p className="text-xs font-semibold text-text-primary flex items-center gap-1.5 pt-2">
          <Database size={12} className="text-text-muted" /> General Datasets
          <span className="font-normal text-text-muted">(use if no client-specific data available)</span>
        </p>
        <div className="space-y-2">
          {generalDatasets.map((ds) => (
            <div
              key={ds.id}
              onClick={() => set("datasetId", ds.id)}
              className={cn(
                "cursor-pointer rounded-lg border p-3 transition-all",
                config.datasetId === ds.id ? "border-accent bg-accent-muted/30" : "border-border hover:border-accent/40 hover:bg-surface-2",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-text-primary">{ds.name}</p>
                  <p className="mt-0.5 text-2xs text-text-muted">{ds.coverage}</p>
                </div>
                <div className="shrink-0 text-right">
                  <Badge variant="default" size="sm">General</Badge>
                  <p className="mt-1 text-2xs text-text-muted">{ds.samples.toLocaleString()} samples</p>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {ds.classes.map((cls) => (
                  <span key={cls} className="rounded-badge bg-surface-2 px-1.5 py-0.5 text-2xs text-text-muted">{cls}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardBody>
      <CardFooter className="justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveStep(1)}>Back</Button>
        <Button size="sm" rightIcon={<ChevronRight size={14} />}
          disabled={!config.datasetId}
          onClick={() => setActiveStep(3)}>Next</Button>
      </CardFooter>
    </Card>,

    /* ── Step 3: Transfer Learning ── */
    <Card key="transfer">
      <CardHeader>
        <CardTitle>Transfer Learning Configuration</CardTitle>
        <span className="text-2xs text-text-muted">Control which layers get updated during fine-tuning</span>
      </CardHeader>
      <CardBody className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-3">
          {transferModes.map((mode) => (
            <div
              key={mode.value}
              onClick={() => set("transferMode", mode.value as "head" | "last2" | "full")}
              className={cn(
                "cursor-pointer rounded-lg border p-4 transition-all",
                config.transferMode === mode.value
                  ? "border-accent bg-accent-muted/30"
                  : "border-border hover:border-accent/40 hover:bg-surface-2",
              )}
            >
              <div className="flex items-start gap-2">
                <div className={cn("mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full border-2 transition-colors",
                  config.transferMode === mode.value ? "border-accent bg-accent" : "border-text-muted",
                )} />
                <div>
                  <p className="text-xs font-bold text-text-primary">{mode.label}</p>
                  <p className="mt-1 text-2xs text-text-muted">{mode.desc}</p>
                  <p className="mt-1.5 text-2xs font-semibold text-accent">{mode.epochHint}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Layer visualization */}
        <div>
          <p className="mb-3 text-xs font-semibold text-text-primary">Layer Freeze Map — {selectedTransfer?.label}</p>
          <LayerFreezeViz frozenPct={selectedTransfer?.frozenPct ?? 70} />
          <div className="mt-2 flex items-center gap-4 text-2xs text-text-muted">
            <span className="flex items-center gap-1"><Lock size={10} /> Frozen (weights locked)</span>
            <span className="flex items-center gap-1 text-accent"><Unlock size={10} /> Trainable (weights updated)</span>
          </div>
        </div>

        {config.transferMode === "full" && (
          <InfoCard variant="warning" compact title="Full Fine-Tune Warning">
            Full fine-tuning requires at least 3,000+ labeled samples to avoid catastrophic forgetting. With small datasets, use Head Only or Last 2 Layers mode.
          </InfoCard>
        )}

        {config.transferMode === "head" && selectedDataset && selectedDataset.samples < 500 && (
          <InfoCard variant="tip" compact title="Small Dataset">
            Your dataset has only {selectedDataset.samples} samples. Head Only is the right choice — it prevents overfitting by locking most of the network.
          </InfoCard>
        )}
      </CardBody>
      <CardFooter className="justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveStep(2)}>Back</Button>
        <Button size="sm" rightIcon={<ChevronRight size={14} />} onClick={() => setActiveStep(4)}>Next</Button>
      </CardFooter>
    </Card>,

    /* ── Step 4: Hyperparameters ── */
    <Card key="hyperparams">
      <CardHeader>
        <CardTitle>Hyperparameters</CardTitle>
        <span className="text-2xs text-text-muted">Pre-configured for fine-tuning — adjust if needed</span>
      </CardHeader>
      <CardBody>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Learning Rate", key: "lr" as const, hint: "Fine-tuning: 1e-4 to 1e-5 (much lower than training from scratch)" },
            { label: "Epochs", key: "epochs" as const, hint: selectedTransfer?.epochHint ?? "20–40 recommended for fine-tuning" },
            { label: "Batch Size", key: "batchSize" as const, hint: "16 or 32 — larger = more stable gradients" },
            { label: "Optimizer", key: "optimizer" as const, hint: "adamw (recommended for fine-tuning)" },
            { label: "LR Scheduler", key: "scheduler" as const, hint: "cosine / step / none" },
            { label: "Weight Decay", key: "weightDecay" as const, hint: "0.0001 — helps prevent overfitting on small datasets" },
          ].map((param) => (
            <div key={param.key}>
              <label className="mb-1 block text-xs font-medium text-text-secondary">{param.label}</label>
              <Input
                value={config[param.key]}
                onChange={(e) => set(param.key, e.target.value)}
                inputSize="sm"
              />
              <p className="mt-0.5 text-2xs text-text-muted">{param.hint}</p>
            </div>
          ))}
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Mixed Precision</label>
            <button
              onClick={() => set("mixedPrecision", !config.mixedPrecision)}
              className={cn(
                "flex h-8 items-center gap-2 rounded-md border px-3 text-xs font-medium transition-colors",
                config.mixedPrecision ? "border-accent bg-accent-muted text-accent" : "border-border bg-surface-2 text-text-muted",
              )}
            >
              {config.mixedPrecision ? "FP16 Enabled" : "FP32 Only"}
            </button>
            <p className="mt-0.5 text-2xs text-text-muted">FP16 reduces VRAM by ~40%</p>
          </div>
        </div>
      </CardBody>
      <CardFooter className="justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveStep(3)}>Back</Button>
        <Button size="sm" rightIcon={<ChevronRight size={14} />} onClick={() => setActiveStep(5)}>Next</Button>
      </CardFooter>
    </Card>,

    /* ── Step 5: Resources ── */
    <Card key="resources">
      <CardHeader><CardTitle>Compute Resources</CardTitle></CardHeader>
      <CardBody className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {gpuOptions.map((gpu) => (
            <div
              key={gpu.value}
              onClick={() => set("gpu", gpu.value)}
              className={cn(
                "cursor-pointer rounded-lg border p-3 transition-all",
                config.gpu === gpu.value ? "border-accent bg-accent-muted/30" : "border-border hover:border-accent/40 hover:bg-surface-2",
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={cn("h-3 w-3 shrink-0 rounded-full border-2", config.gpu === gpu.value ? "border-accent bg-accent" : "border-text-muted")} />
                  <p className="text-xs font-medium text-text-primary">{gpu.label}</p>
                </div>
                <span className="text-2xs font-semibold text-text-muted">${gpu.cost}/hr</span>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-border bg-surface-0 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Estimated Cost</p>
          <p className="mt-1 text-2xl font-bold text-text-primary">
            {estimateCost(Number(config.epochs), config.gpu, config.transferMode)}
          </p>
          <p className="text-2xs text-text-muted mt-0.5">
            {config.epochs} epochs · {selectedTransfer?.label} mode · {gpuOptions.find((g) => g.value === config.gpu)?.label}
          </p>
        </div>
      </CardBody>
      <CardFooter className="justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveStep(4)}>Back</Button>
        <Button size="sm" rightIcon={<ChevronRight size={14} />} onClick={() => setActiveStep(6)}>Next</Button>
      </CardFooter>
    </Card>,

    /* ── Step 6: Review & Launch ── */
    <Card key="review">
      <CardHeader><CardTitle>Review & Launch</CardTitle></CardHeader>
      <CardBody className="space-y-4">
        {/* Output model banner */}
        <div className="rounded-lg border border-success/30 bg-success/8 px-4 py-3">
          <p className="text-2xs text-text-muted uppercase tracking-wider font-semibold">Output Model</p>
          <p className="mt-1 text-base font-bold text-text-primary font-mono">{outputModelName}</p>
          <p className="text-2xs text-text-muted mt-0.5">
            Will be deployed to {selectedClient?.name ?? "—"}'s edge devices after training completes
          </p>
        </div>

        {/* Config summary */}
        <div className="space-y-2">
          {[
            ["Source Model",      selectedSource?.name ?? "—"],
            ["Client",            selectedClient?.name ?? "—"],
            ["Adaptation",        adaptationTypes.find((a) => a.value === config.adaptationType)?.label ?? "—"],
            ["Dataset",           selectedDataset?.name ?? "—"],
            ["Dataset Samples",   selectedDataset ? selectedDataset.samples.toLocaleString() : "—"],
            ["Transfer Mode",     selectedTransfer?.label ?? "—"],
            ["Learning Rate",     config.lr],
            ["Epochs",            config.epochs],
            ["Batch Size",        config.batchSize],
            ["Optimizer",         config.optimizer],
            ["GPU",               gpuOptions.find((g) => g.value === config.gpu)?.label ?? config.gpu],
            ["Mixed Precision",   config.mixedPrecision ? "FP16" : "FP32"],
            ["Est. Cost",         estimateCost(Number(config.epochs), config.gpu, config.transferMode)],
          ].map(([label, value]) => (
            <div key={label} className="flex items-center justify-between border-b border-border pb-2 last:border-0">
              <span className="text-xs text-text-muted">{label}</span>
              <span className="text-xs font-medium text-text-primary">{value}</span>
            </div>
          ))}
        </div>

        {config.adaptationNotes && (
          <div className="rounded-md border border-border bg-surface-0 px-3 py-2">
            <p className="text-2xs font-semibold text-text-muted">Adaptation Notes</p>
            <p className="mt-0.5 text-xs text-text-secondary">{config.adaptationNotes}</p>
          </div>
        )}
      </CardBody>
      <CardFooter className="justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveStep(5)}>Back</Button>
        <Button leftIcon={<Zap size={14} />} onClick={() => navigate("/training/jobs")}>
          Launch Fine-Tuning Run
        </Button>
      </CardFooter>
    </Card>,
  ];

  return (
    <div>
      <PageHeader
        title="Fine-Tuning Studio"
        description="Adapt a base model for a specific client's environment, uniforms, and equipment"
        icon={<SlidersHorizontal size={22} className="text-stage-retrain" />}
      />

      <InfoCard variant="tip" title="What is fine-tuning?" compact className="mb-6">
        Fine-tuning takes a general base model (e.g. PPE Compliance) and adapts it to a specific client's context — like recognising
        ArmorBuild's blue branded hard hats vs generic yellow ones. It's fast, cost-effective, and preserves the base model's accuracy.
      </InfoCard>

      <div className="flex gap-6">
        {/* LEFT: Step navigator */}
        <div className="w-52 shrink-0">
          <nav className="sticky top-32 space-y-1">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <button
                  key={step.key}
                  onClick={() => setActiveStep(i)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2.5 text-sm transition-colors",
                    activeStep === i
                      ? "bg-accent-muted text-accent font-medium"
                      : i < activeStep
                        ? "text-success"
                        : "text-text-muted hover:text-text-secondary hover:bg-surface-2",
                  )}
                >
                  <span className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-2xs font-bold",
                    activeStep === i ? "bg-accent text-white" : i < activeStep ? "bg-success text-white" : "bg-surface-3 text-text-muted",
                  )}>
                    {i < activeStep ? <Check size={12} /> : <Icon size={12} />}
                  </span>
                  {step.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* CENTER: Config workspace */}
        <div className="flex-1 min-w-0">{panels[activeStep]}</div>

        {/* RIGHT: Sticky summary */}
        <div className="hidden w-60 shrink-0 xl:block">
          <Card className="sticky top-32">
            <CardHeader><CardTitle>Fine-Tune Summary</CardTitle></CardHeader>
            <CardBody className="space-y-2 text-xs">
              {[
                ["Source", selectedSource?.name ?? "—"],
                ["Client", selectedClient?.name ?? "—"],
                ["Adapt", adaptationTypes.find((a) => a.value === config.adaptationType)?.label ?? "—"],
                ["Dataset", selectedDataset?.name.split(" ").slice(0,3).join(" ") ?? "—"],
                ["Mode", selectedTransfer?.label ?? "—"],
                ["LR", config.lr],
                ["Epochs", config.epochs],
                ["GPU", config.gpu.toUpperCase()],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-2">
                  <span className="shrink-0 text-text-muted">{label}</span>
                  <span className="font-medium text-text-primary truncate text-right" title={value}>{value}</span>
                </div>
              ))}
              {selectedClient && selectedSource && (
                <div className="mt-3 rounded-md border border-success/30 bg-success/8 px-2 py-1.5">
                  <p className="text-2xs text-text-muted">Output model</p>
                  <p className="font-mono text-2xs font-semibold text-success mt-0.5 break-all">{outputModelName}</p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
