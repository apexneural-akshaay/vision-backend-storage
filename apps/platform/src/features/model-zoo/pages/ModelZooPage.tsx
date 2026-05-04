import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronRight,
  ChevronDown,
  LayoutGrid,
  List,
  Rocket,
  Wrench,
  Brain,
  ArrowUpDown,
  Check,
  Server,
  Layers,
  ShoppingBag,
  GraduationCap,
  HeartPulse,
  UtensilsCrossed,
  Factory,
  Landmark,
  Car,
  HardHat,
  Building2,
  FlaskConical,
  Sparkles,
  Upload,
  FileUp,
  X,
  CheckCircle2,
} from "lucide-react";
import {
  Button,
  Card,
  Badge,
  Table,
  TableHead,
  TableTh,
  TableBody,
  TableRow,
  TableCell,
} from "@vision/ui";
import { SearchBar } from "@/components/shared/SearchBar";
import { cn } from "@/lib/cn";
import { mockModels, categoryOrder, domainSubcategoryOrder, type ZooModel } from "@/data/mock/models.mock";

/* ────────────────────────────────────────────
   Icons & colors for the 3 main categories
   ──────────────────────────────────────────── */
const mainCategoryMeta: Record<string, { icon: typeof Brain; color: string }> = {
  "Base Models": { icon: Layers, color: "bg-blue-500/15 text-blue-400" },
  "Domain Specific": { icon: Building2, color: "bg-violet-500/15 text-violet-400" },
  "Esoteric Models": { icon: Sparkles, color: "bg-fuchsia-500/15 text-fuchsia-400" },
};

/* Icons for industry groups under Domain Specific */
const industryIcons: Record<string, typeof Brain> = {
  Retail: ShoppingBag,
  Education: GraduationCap,
  Healthcare: HeartPulse,
  Hospitality: UtensilsCrossed,
  Manufacturing: Factory,
  Banking: Landmark,
  Transportation: Car,
  Construction: HardHat,
  "Smart Cities": Building2,
};

const industryColors: Record<string, string> = {
  Retail: "bg-pink-500/15 text-pink-400",
  Education: "bg-blue-500/15 text-blue-400",
  Healthcare: "bg-emerald-500/15 text-emerald-400",
  Hospitality: "bg-amber-500/15 text-amber-400",
  Manufacturing: "bg-orange-500/15 text-orange-400",
  Banking: "bg-violet-500/15 text-violet-400",
  Transportation: "bg-sky-500/15 text-sky-400",
  Construction: "bg-yellow-500/15 text-yellow-400",
  "Smart Cities": "bg-teal-500/15 text-teal-400",
};

/* ────────────────────────────────────────────
   Tree structures
   ──────────────────────────────────────────── */

interface SubLeaf {
  label: string;
  key: string;
  count: number;
}

interface IndustryNode {
  industry: string;
  key: string;
  count: number;
  subs: SubLeaf[];
}

interface MainCatNode {
  label: string;
  key: string;
  count: number;
  // For Base Models & Esoteric — flat subcategories
  flatSubs?: SubLeaf[];
  // For Domain Specific — industry > sub hierarchy
  industries?: IndustryNode[];
}

function buildTree(models: ZooModel[]): MainCatNode[] {
  const catCounts: Record<string, number> = {};
  // Base Models & Esoteric: category -> subcategory -> count
  const flatSubMap: Record<string, Record<string, number>> = {};
  // Domain Specific: industry -> sub (after >) -> count
  const domainMap: Record<string, Record<string, number>> = {};

  for (const m of models) {
    catCounts[m.category] = (catCounts[m.category] ?? 0) + 1;

    if (m.category === "Domain Specific") {
      // subcategory format: "Retail > Malls"
      const parts = m.subcategory.split(" > ");
      const industry = parts[0];
      const sub = parts[1] ?? parts[0];
      if (!domainMap[industry]) domainMap[industry] = {};
      domainMap[industry][sub] = (domainMap[industry][sub] ?? 0) + 1;
    } else {
      if (!flatSubMap[m.category]) flatSubMap[m.category] = {};
      flatSubMap[m.category][m.subcategory] = (flatSubMap[m.category][m.subcategory] ?? 0) + 1;
    }
  }

  return categoryOrder
    .filter((cat) => catCounts[cat])
    .map((cat) => {
      if (cat === "Domain Specific") {
        const industries: IndustryNode[] = domainSubcategoryOrder
          .filter((ind) => domainMap[ind])
          .map((ind) => ({
            industry: ind,
            key: `Domain Specific::${ind}`,
            count: Object.values(domainMap[ind]).reduce((a, b) => a + b, 0),
            subs: Object.entries(domainMap[ind])
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([sub, count]) => ({
                label: sub,
                key: `Domain Specific::${ind} > ${sub}`,
                count,
              })),
          }));

        return { label: cat, key: cat, count: catCounts[cat], industries };
      }

      const subs = flatSubMap[cat] ?? {};
      return {
        label: cat,
        key: cat,
        count: catCounts[cat],
        flatSubs: Object.entries(subs)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([sub, count]) => ({
            label: sub,
            key: `${cat}::${sub}`,
            count,
          })),
      };
    });
}

/* ────────────────────────────────────────────
   Sort options
   ──────────────────────────────────────────── */
type SortKey = "accuracy" | "latency" | "size" | "newest";
const sortOptions: { label: string; value: SortKey }[] = [
  { label: "Accuracy", value: "accuracy" },
  { label: "Latency", value: "latency" },
  { label: "Size", value: "size" },
  { label: "Newest", value: "newest" },
];

function sortModels(models: ZooModel[], key: SortKey): ZooModel[] {
  const copy = [...models];
  switch (key) {
    case "accuracy": return copy.sort((a, b) => b.accuracy - a.accuracy);
    case "latency": return copy.sort((a, b) => a.latency - b.latency);
    case "size": return copy.sort((a, b) => a.size - b.size);
    case "newest": return copy.reverse();
    default: return copy;
  }
}

/* ────────────────────────────────────────────
   Filter logic
   ──────────────────────────────────────────── */
function filterByKey(models: ZooModel[], key: string): ZooModel[] {
  // "Base Models" or "Domain Specific" or "Esoteric Models"
  if (!key.includes("::")) {
    return models.filter((m) => m.category === key);
  }

  const [, rest] = key.split("::");

  // "Domain Specific::Retail" — industry level
  if (!rest.includes(" > ")) {
    // Could be a flat subcategory for Base/Esoteric OR an industry for Domain
    // Check if it's an industry match
    const matchIndustry = models.filter(
      (m) => m.category === "Domain Specific" && m.subcategory.startsWith(rest + " > "),
    );
    if (matchIndustry.length > 0) return matchIndustry;

    // Otherwise it's a flat subcategory (Base Models::Safety, etc.)
    return models.filter((m) => m.subcategory === rest);
  }

  // "Domain Specific::Retail > Malls" — leaf level
  return models.filter((m) => m.subcategory === rest);
}

/* ────────────────────────────────────────────
   Category Tree (full-length sidebar)
   ──────────────────────────────────────────── */
function CategoryTree({
  tree,
  selected,
  onSelect,
}: {
  tree: MainCatNode[];
  selected: string | null;
  onSelect: (key: string | null) => void;
}) {
  const [expandedMain, setExpandedMain] = useState<Set<string>>(new Set(["Domain Specific"]));
  const [expandedIndustry, setExpandedIndustry] = useState<Set<string>>(new Set());

  const toggleMain = (key: string) => {
    setExpandedMain((prev) => { const n = new Set(prev); n.has(key) ? n.delete(key) : n.add(key); return n; });
  };
  const toggleIndustry = (key: string) => {
    setExpandedIndustry((prev) => { const n = new Set(prev); n.has(key) ? n.delete(key) : n.add(key); return n; });
  };

  return (
    <div className="space-y-0.5">
      {/* All Models */}
      <button
        onClick={() => onSelect(null)}
        className={cn(
          "flex w-full items-center justify-between rounded-button px-4 py-2.5 text-left text-sm font-semibold transition-colors",
          selected === null
            ? "bg-accent-muted text-accent"
            : "text-text-secondary hover:bg-surface-2 hover:text-text-primary",
        )}
      >
        <span className="flex items-center gap-2.5">
          <Brain size={16} />
          All Models
        </span>
        <span className="rounded-full bg-surface-3 px-2 py-0.5 text-2xs font-medium tabular-nums">
          {mockModels.length}
        </span>
      </button>

      {/* Main categories */}
      {tree.map((node) => {
        const isExpanded = expandedMain.has(node.key);
        const isSelected = selected === node.key;
        const meta = mainCategoryMeta[node.key] ?? { icon: Brain, color: "bg-accent-muted text-accent" };
        const Icon = meta.icon;

        return (
          <div key={node.key}>
            {/* Main category header */}
            <button
              onClick={() => { toggleMain(node.key); onSelect(node.key); }}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-button px-4 py-2.5 text-left text-sm font-medium transition-colors",
                isSelected ? "bg-accent-muted text-accent" : "text-text-secondary hover:bg-surface-2 hover:text-text-primary",
              )}
            >
              <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-md", meta.color)}>
                <Icon size={14} />
              </div>
              <span className="flex-1 truncate">{node.label}</span>
              <span className="rounded-full bg-surface-3 px-2 py-0.5 text-2xs font-medium tabular-nums mr-1">
                {node.count}
              </span>
              {isExpanded ? <ChevronDown size={14} className="shrink-0 text-text-muted" /> : <ChevronRight size={14} className="shrink-0 text-text-muted" />}
            </button>

            {/* Expanded content */}
            {isExpanded && (
              <div className="ml-5 mt-0.5 space-y-0.5 border-l border-border pl-3">

                {/* Base Models & Esoteric: flat subcategories */}
                {node.flatSubs?.map((sub) => (
                  <button
                    key={sub.key}
                    onClick={() => onSelect(sub.key)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-button px-3 py-1.5 text-left text-xs transition-colors",
                      selected === sub.key ? "bg-accent-muted text-accent font-semibold" : "text-text-muted hover:bg-surface-2 hover:text-text-secondary",
                    )}
                  >
                    <span>{sub.label}</span>
                    <span className="tabular-nums opacity-70">{sub.count}</span>
                  </button>
                ))}

                {/* Domain Specific: industry groups */}
                {node.industries?.map((ind) => {
                  const indExpanded = expandedIndustry.has(ind.key);
                  const indSelected = selected === ind.key;
                  const IndIcon = industryIcons[ind.industry] ?? Building2;
                  const indColor = industryColors[ind.industry] ?? "bg-surface-3 text-text-muted";

                  return (
                    <div key={ind.key}>
                      <button
                        onClick={() => { toggleIndustry(ind.key); onSelect(ind.key); }}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-button px-3 py-2 text-left text-xs font-medium transition-colors",
                          indSelected ? "bg-accent-muted text-accent" : "text-text-secondary hover:bg-surface-2 hover:text-text-primary",
                        )}
                      >
                        <div className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded", indColor)}>
                          <IndIcon size={11} />
                        </div>
                        <span className="flex-1 truncate">{ind.industry}</span>
                        <span className="text-2xs tabular-nums opacity-60 mr-1">{ind.count}</span>
                        {indExpanded ? <ChevronDown size={12} className="shrink-0 text-text-muted" /> : <ChevronRight size={12} className="shrink-0 text-text-muted" />}
                      </button>

                      {indExpanded && ind.subs.length > 0 && (
                        <div className="ml-4 mt-0.5 space-y-0.5 border-l border-border pl-2.5">
                          {ind.subs.map((sub) => (
                            <button
                              key={sub.key}
                              onClick={() => onSelect(sub.key)}
                              className={cn(
                                "flex w-full items-center justify-between rounded-button px-2.5 py-1 text-left text-2xs transition-colors",
                                selected === sub.key ? "bg-accent-muted text-accent font-semibold" : "text-text-muted hover:bg-surface-2 hover:text-text-secondary",
                              )}
                            >
                              <span>{sub.label}</span>
                              <span className="tabular-nums opacity-60">{sub.count}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ────────────────────────────────────────────
   Upload Model Modal
   ──────────────────────────────────────────── */
const BACKBONE_OPTIONS = ["YOLOv8n", "YOLOv8s", "YOLOv8m", "YOLOv8l", "YOLOv8x", "RT-DETR", "EfficientDet", "ResNet-50", "MobileNetV3", "Custom"];
const TASK_OPTIONS = ["Detection", "Classification", "Segmentation", "Pose Estimation", "Anomaly Detection", "Detection+OCR", "Regression"];
const INDUSTRY_OPTIONS = ["Retail", "Manufacturing", "Construction", "Healthcare", "Education", "Hospitality", "Banking", "Transportation", "Smart Cities", "Security", "Industrial", "Oil & Gas", "Mining"];

interface UploadForm {
  name: string;
  description: string;
  file: File | null;
  category: string;
  subcategory: string;
  taskType: string;
  backbone: string;
  classes: string;
  accuracy: string;
  latency: string;
  industries: string[];
}

function UploadModelModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState<UploadForm>({
    name: "", description: "", file: null, category: "Base Models",
    subcategory: "", taskType: "Detection", backbone: "YOLOv8n",
    classes: "", accuracy: "", latency: "", industries: [],
  });
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof UploadForm, string>>>({});

  const setField = <K extends keyof UploadForm>(key: K, value: UploadForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const toggleIndustry = (ind: string) =>
    setForm((f) => ({
      ...f,
      industries: f.industries.includes(ind)
        ? f.industries.filter((i) => i !== ind)
        : [...f.industries, ind],
    }));

  const handleSubmit = () => {
    const errs: Partial<Record<keyof UploadForm, string>> = {};
    if (!form.name.trim()) errs.name = "Required";
    if (!form.description.trim()) errs.description = "Required";
    if (!form.file) errs.file = "Model file required";
    if (!form.subcategory.trim()) errs.subcategory = "Required";
    if (!form.classes || isNaN(Number(form.classes))) errs.classes = "Enter a number";
    if (form.industries.length === 0) errs.industries = "Select at least one";
    setErrors(errs);
    if (Object.keys(errs).length === 0) setSuccess(true);
  };

  const inputCls = "w-full rounded-input border border-border bg-surface-0 px-3 py-2 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";
  const selectCls = "w-full rounded-input border border-border bg-surface-0 px-3 py-2 text-xs text-text-primary focus:border-accent focus:outline-none";

  if (success) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
        <div className="w-full max-w-sm rounded-2xl bg-surface-1 p-8 text-center shadow-xl">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/15">
            <CheckCircle2 size={32} className="text-success" />
          </div>
          <h3 className="text-base font-bold text-text-primary">Model Uploaded</h3>
          <p className="mt-1.5 text-sm text-text-muted">
            <span className="font-medium text-text-primary">{form.name}</span> has been submitted for review and will appear in the Model Zoo after validation.
          </p>
          <div className="mt-4 space-y-1.5 rounded-lg border border-border bg-surface-0 px-4 py-3 text-xs">
            <div className="flex justify-between"><span className="text-text-muted">File</span><span className="font-medium text-text-primary">{form.file?.name}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Size</span><span className="font-medium text-text-primary">{form.file ? (form.file.size / (1024 * 1024)).toFixed(2) + " MB" : "—"}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Backbone</span><span className="font-medium text-text-primary">{form.backbone}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Category</span><span className="font-medium text-text-primary">{form.category}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Status</span><span className="font-medium text-warning">Pending Review</span></div>
          </div>
          <Button className="mt-5 w-full" onClick={onClose}>Done</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl bg-surface-1 shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-muted"><FileUp size={16} className="text-accent" /></div>
            <div>
              <h2 className="text-sm font-bold text-text-primary">Upload Model</h2>
              <p className="text-2xs text-text-muted">Add a locally trained model to the Zoo</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-text-muted hover:bg-surface-2 hover:text-text-primary"><X size={16} /></button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {/* Model File drop zone */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-primary">Model File <span className="text-error">*</span></label>
            <label className={cn("flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 transition-colors", form.file ? "border-accent/50 bg-accent-muted/30" : "border-border hover:border-accent/40 hover:bg-surface-2")}>
              <input type="file" accept=".pt,.onnx,.pth,.bin,.tflite,.pb" className="sr-only"
                onChange={(e) => setForm((f) => ({ ...f, file: e.target.files?.[0] ?? null }))} />
              {form.file ? (
                <>
                  <CheckCircle2 size={22} className="mb-1.5 text-success" />
                  <p className="text-xs font-medium text-text-primary">{form.file.name}</p>
                  <p className="text-2xs text-text-muted">{(form.file.size / (1024 * 1024)).toFixed(2)} MB &middot; Click to change</p>
                </>
              ) : (
                <>
                  <Upload size={22} className="mb-1.5 text-text-muted" />
                  <p className="text-xs font-medium text-text-primary">Click to browse or drag & drop</p>
                  <p className="text-2xs text-text-muted mt-0.5">.pt &nbsp;.onnx &nbsp;.pth &nbsp;.bin &nbsp;.tflite &nbsp;.pb</p>
                </>
              )}
            </label>
            {errors.file && <p className="mt-1 text-2xs text-error">{errors.file}</p>}
          </div>

          {/* Name */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-primary">Model Name <span className="text-error">*</span></label>
            <input type="text" value={form.name} onChange={(e) => setField("name", e.target.value)}
              placeholder="e.g. PPE Hard Hat Detector v2" className={inputCls} />
            {errors.name && <p className="mt-1 text-2xs text-error">{errors.name}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-primary">Description <span className="text-error">*</span></label>
            <textarea value={form.description} onChange={(e) => setField("description", e.target.value)}
              placeholder="What does this model detect? What environments is it trained for?"
              rows={3} className={cn(inputCls, "resize-none")} />
            {errors.description && <p className="mt-1 text-2xs text-error">{errors.description}</p>}
          </div>

          {/* Category + Subcategory */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-text-primary">Category <span className="text-error">*</span></label>
              <select value={form.category} onChange={(e) => setField("category", e.target.value)} className={selectCls}>
                {categoryOrder.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-text-primary">Subcategory <span className="text-error">*</span></label>
              <input type="text" value={form.subcategory} onChange={(e) => setField("subcategory", e.target.value)}
                placeholder="e.g. Safety, Retail > Malls" className={inputCls} />
              {errors.subcategory && <p className="mt-1 text-2xs text-error">{errors.subcategory}</p>}
            </div>
          </div>

          {/* Task Type + Backbone */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-text-primary">Task Type <span className="text-error">*</span></label>
              <select value={form.taskType} onChange={(e) => setField("taskType", e.target.value)} className={selectCls}>
                {TASK_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-text-primary">Backbone Architecture <span className="text-error">*</span></label>
              <select value={form.backbone} onChange={(e) => setField("backbone", e.target.value)} className={selectCls}>
                {BACKBONE_OPTIONS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>

          {/* Classes + Accuracy + Latency */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-text-primary"># Classes <span className="text-error">*</span></label>
              <input type="number" min={1} value={form.classes} onChange={(e) => setField("classes", e.target.value)}
                placeholder="e.g. 5" className={inputCls} />
              {errors.classes && <p className="mt-1 text-2xs text-error">{errors.classes}</p>}
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-text-primary">Accuracy %<span className="text-text-muted font-normal"> (opt)</span></label>
              <input type="number" min={0} max={100} step={0.1} value={form.accuracy}
                onChange={(e) => setField("accuracy", e.target.value)} placeholder="e.g. 94.2" className={inputCls} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-text-primary">Latency ms<span className="text-text-muted font-normal"> (opt)</span></label>
              <input type="number" min={0} value={form.latency}
                onChange={(e) => setField("latency", e.target.value)} placeholder="e.g. 14" className={inputCls} />
            </div>
          </div>

          {/* Industries */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-primary">Target Industries <span className="text-error">*</span></label>
            <div className="flex flex-wrap gap-1.5">
              {INDUSTRY_OPTIONS.map((ind) => {
                const active = form.industries.includes(ind);
                return (
                  <button key={ind} type="button" onClick={() => toggleIndustry(ind)}
                    className={cn("rounded-badge px-2.5 py-1 text-2xs font-medium transition-colors",
                      active ? "bg-accent text-white" : "bg-surface-2 text-text-muted hover:bg-surface-3 hover:text-text-secondary"
                    )}>
                    {ind}
                  </button>
                );
              })}
            </div>
            {errors.industries && <p className="mt-1 text-2xs text-error">{errors.industries}</p>}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-border px-6 py-4">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button leftIcon={<Upload size={14} />} onClick={handleSubmit}>Upload Model</Button>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   Model Card
   ──────────────────────────────────────────── */
function ModelCard({ model, isSelected, onToggleSelect }: { model: ZooModel; isSelected: boolean; onToggleSelect: (id: string) => void }) {
  const navigate = useNavigate();
  return (
    <Card variant="elevated" className="relative flex flex-col justify-between transition-all duration-150 hover:shadow-card-hover">
      <button
        onClick={() => onToggleSelect(model.id)}
        className={cn(
          "absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded border transition-colors",
          isSelected ? "border-accent bg-accent text-white" : "border-border bg-surface-0 hover:border-accent/50",
        )}
      >
        {isSelected && <Check size={12} />}
      </button>

      <div className="px-5 pb-2 pt-5">
        <div className="pr-6">
          <h3 className="text-sm font-semibold text-text-primary leading-tight">{model.name}</h3>
        </div>
        <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
          <Badge variant="accent" size="sm">
            {model.subcategory.includes(" > ") ? model.subcategory.split(" > ").pop() : model.subcategory}
          </Badge>
          <Badge size="sm">{model.taskType}</Badge>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-text-muted line-clamp-2">{model.description}</p>

        <div className="mt-3 grid grid-cols-4 gap-2 rounded-card bg-surface-2/60 px-3 py-2.5">
          <div className="text-center">
            <p className="text-2xs text-text-muted">Accuracy</p>
            <p className="text-xs font-semibold text-text-primary tabular-nums">{model.accuracy}%</p>
          </div>
          <div className="text-center">
            <p className="text-2xs text-text-muted">Latency</p>
            <p className="text-xs font-semibold text-text-primary tabular-nums">{model.latency}ms</p>
          </div>
          <div className="text-center">
            <p className="text-2xs text-text-muted">Size</p>
            <p className="text-xs font-semibold text-text-primary tabular-nums">{model.size}MB</p>
          </div>
          <div className="text-center">
            <p className="text-2xs text-text-muted">Classes</p>
            <p className="text-xs font-semibold text-text-primary tabular-nums">{model.classes}</p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1">
          {model.industries.map((ind) => (
            <span key={ind} className="rounded-badge bg-surface-3 px-1.5 py-0.5 text-2xs text-text-muted">{ind}</span>
          ))}
        </div>

        <div className="mt-2.5 flex items-center justify-between">
          <Badge variant="info" size="sm">{model.backbone}</Badge>
          <span className="flex items-center gap-1 text-2xs text-text-muted">
            <Server size={10} /> Deployed to {model.deployedCount} devices
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-border px-5 py-3">
        <Button size="sm" leftIcon={<Rocket size={12} />} className="flex-1">Deploy</Button>
        <Button size="sm" variant="ghost" leftIcon={<Wrench size={12} />} className="flex-1" onClick={() => navigate(`/training/fine-tuning?model=${model.id}`)}>Fine-tune</Button>
      </div>
    </Card>
  );
}

/* ────────────────────────────────────────────
   Main Page
   ──────────────────────────────────────────── */
export default function ModelZooPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("accuracy");
  const [view, setView] = useState<"grid" | "table">("grid");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showUpload, setShowUpload] = useState(false);

  const tree = useMemo(() => buildTree(mockModels), []);

  const filtered = useMemo(() => {
    let result = mockModels;

    if (selectedCategory) {
      result = filterByKey(result, selectedCategory);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q) ||
          m.backbone.toLowerCase().includes(q) ||
          m.subcategory.toLowerCase().includes(q) ||
          m.industries.some((i) => i.toLowerCase().includes(q)),
      );
    }

    return sortModels(result, sortKey);
  }, [selectedCategory, search, sortKey]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };
  const clearSelection = () => setSelectedIds(new Set());

  const activeCategoryLabel = useMemo(() => {
    if (!selectedCategory) return "All Models";
    if (!selectedCategory.includes("::")) return selectedCategory;
    const rest = selectedCategory.split("::")[1];
    if (rest.includes(" > ")) return rest.split(" > ").pop()!;
    return rest;
  }, [selectedCategory]);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-border bg-surface-1 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-card bg-accent-muted">
            <Brain size={20} className="text-accent" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-text-primary">Model Zoo</h1>
            <p className="text-xs text-text-muted">Browse, compare, and deploy pre-trained vision models</p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="hidden w-[280px] shrink-0 overflow-y-auto border-r border-border bg-surface-1 p-3 lg:block">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-text-muted">Categories</p>
          <CategoryTree tree={tree} selected={selectedCategory} onSelect={setSelectedCategory} />
        </aside>

        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-surface-0">
          {/* Toolbar */}
          <div className="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b border-border bg-surface-0/95 px-6 py-3 backdrop-blur-sm">
            <span className="text-xs text-text-secondary font-medium">{activeCategoryLabel}</span>
            <div className="h-4 w-px bg-border" />

            <SearchBar value={search} onChange={setSearch} placeholder="Search models..." className="w-64" />

            <div className="flex items-center gap-1.5">
              <ArrowUpDown size={13} className="text-text-muted" />
              <select
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value as SortKey)}
                className="rounded-input border border-border bg-surface-1 px-2 py-1.5 text-xs text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <Button size="sm" leftIcon={<FileUp size={13} />} variant="ghost" className="ml-auto" onClick={() => setShowUpload(true)}>Upload Model</Button>

            <div className="flex items-center gap-0.5 rounded-button border border-border bg-surface-1 p-0.5">
              <button onClick={() => setView("grid")} className={cn("flex h-7 w-7 items-center justify-center rounded-button transition-colors", view === "grid" ? "bg-accent text-white" : "text-text-muted hover:text-text-primary")}>
                <LayoutGrid size={14} />
              </button>
              <button onClick={() => setView("table")} className={cn("flex h-7 w-7 items-center justify-center rounded-button transition-colors", view === "table" ? "bg-accent text-white" : "text-text-muted hover:text-text-primary")}>
                <List size={14} />
              </button>
            </div>

            <span className="text-xs text-text-muted">{filtered.length} model{filtered.length !== 1 ? "s" : ""}</span>
          </div>

          <div className="p-6">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Brain size={40} className="mb-3 text-text-muted/40" />
                <p className="text-sm font-medium text-text-muted">No models found</p>
                <p className="mt-1 text-xs text-text-muted/70">Try adjusting your search or category filter</p>
              </div>
            ) : view === "grid" ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filtered.map((m) => (
                  <ModelCard key={m.id} model={m} isSelected={selectedIds.has(m.id)} onToggleSelect={toggleSelect} />
                ))}
              </div>
            ) : (
              <Card variant="elevated">
                <Table>
                  <TableHead>
                    <tr>
                      <TableTh className="w-8"><span className="sr-only">Select</span></TableTh>
                      <TableTh>Name</TableTh>
                      <TableTh>Category</TableTh>
                      <TableTh>Subcategory</TableTh>
                      <TableTh sortable sortDir={sortKey === "accuracy" ? "desc" : null} onSort={() => setSortKey("accuracy")}>Accuracy</TableTh>
                      <TableTh sortable sortDir={sortKey === "latency" ? "asc" : null} onSort={() => setSortKey("latency")}>Latency</TableTh>
                      <TableTh sortable sortDir={sortKey === "size" ? "asc" : null} onSort={() => setSortKey("size")}>Size</TableTh>
                      <TableTh>Backbone</TableTh>
                      <TableTh>Deployed</TableTh>
                      <TableTh>Actions</TableTh>
                    </tr>
                  </TableHead>
                  <TableBody>
                    {filtered.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell>
                          <button onClick={() => toggleSelect(m.id)} className={cn("flex h-4 w-4 items-center justify-center rounded border transition-colors", selectedIds.has(m.id) ? "border-accent bg-accent text-white" : "border-border hover:border-accent/50")}>
                            {selectedIds.has(m.id) && <Check size={10} />}
                          </button>
                        </TableCell>
                        <TableCell><span className="font-semibold">{m.name}</span></TableCell>
                        <TableCell><Badge variant="accent" size="sm">{m.category.split(" ")[0]}</Badge></TableCell>
                        <TableCell><span className="text-xs text-text-secondary">{m.subcategory.includes(" > ") ? m.subcategory.split(" > ").pop() : m.subcategory}</span></TableCell>
                        <TableCell><span className="tabular-nums">{m.accuracy}%</span></TableCell>
                        <TableCell><span className="tabular-nums">{m.latency}ms</span></TableCell>
                        <TableCell><span className="tabular-nums">{m.size}MB</span></TableCell>
                        <TableCell><Badge variant="info" size="sm">{m.backbone}</Badge></TableCell>
                        <TableCell><span className="flex items-center gap-1 text-xs text-text-muted"><Server size={10} />{m.deployedCount}</span></TableCell>
                        <TableCell><Button size="sm" leftIcon={<Rocket size={12} />}>Deploy</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}
          </div>
        </main>
      </div>

      {selectedIds.size > 0 && (
        <div className="sticky bottom-0 z-20 flex items-center justify-between border-t border-border bg-surface-2 px-6 py-3 shadow-lg">
          <div className="flex items-center gap-3">
            <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-accent px-2 text-xs font-bold text-white tabular-nums">{selectedIds.size}</span>
            <span className="text-sm font-medium text-text-primary">model{selectedIds.size !== 1 ? "s" : ""} selected</span>
            <button onClick={clearSelection} className="text-xs text-text-muted underline underline-offset-2 hover:text-text-secondary">Clear</button>
          </div>
          <Button leftIcon={<Rocket size={14} />} onClick={() => navigate(`/model-zoo/deploy?models=${Array.from(selectedIds).join(",")}`)}>Deploy Selected</Button>
        </div>
      )}

      {showUpload && <UploadModelModal onClose={() => setShowUpload(false)} />}
    </div>
  );
}
