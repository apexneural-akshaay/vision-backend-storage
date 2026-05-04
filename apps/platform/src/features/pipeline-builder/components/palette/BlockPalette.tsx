import { ChevronRight, ChevronLeft, Search, X, Star, Plus, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import type { AnyAsset } from "../../types/asset.types";
import type { BlockBadge, BlockCategory, BlockDef } from "../../types/block.types";
import {
  MAIN_CATEGORIES, ALL_CATEGORIES, CATEGORY_LABEL, CATEGORY_DESCRIPTION,
} from "../../types/block.types";
import { BLOCK_CATALOG, ALL_PRIMITIVES } from "../../data/block-catalog";
import { CATEGORY_ICON, catStyle } from "../../data/cat-styles";
import { useAssetsStore } from "../../stores/assets.store";

interface Props {
  open: boolean;
  onToggle: () => void;
  onAddBlock: (type: string) => void;
  onAddAsset: (asset: AnyAsset) => void;
}

type Tab = "all" | "custom";

export function BlockPalette({ open, onToggle, onAddBlock, onAddAsset }: Props) {
  // ─────── ALL hooks at the top (Rules of Hooks) ───────
  const [filter, setFilter] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const [selectedCategory, setSelectedCategory] = useState<BlockCategory | null>(null);
  const [showAll, setShowAll] = useState(false);

  // Select stable references, then derive filtered lists with useMemo to avoid infinite re-render loops
  const allModels = useAssetsStore((s) => s.models);
  const allTasks = useAssetsStore((s) => s.tasks);
  const userModels = useMemo(() => allModels.filter((m) => !m.isBuiltIn), [allModels]);
  const userTasks = useMemo(() => allTasks.filter((t) => !t.isBuiltIn), [allTasks]);
  const userAssets: AnyAsset[] = useMemo(() => [...userModels, ...userTasks], [userModels, userTasks]);

  const flatResults = useMemo(() => {
    if (!filter) return null;
    const q = filter.toLowerCase();
    const blocks = ALL_PRIMITIVES.filter(
      (b) => b.label.toLowerCase().includes(q) || b.description.toLowerCase().includes(q),
    );
    const assets = userAssets.filter(
      (a) => a.name.toLowerCase().includes(q) || (a.description ?? "").toLowerCase().includes(q),
    );
    return { blocks, assets };
  }, [filter, userAssets]);

  const visibleCategories = showAll ? ALL_CATEGORIES : MAIN_CATEGORIES;
  const showingCustom = tab === "custom";

  // ─────────── Collapsed state: just the + button and the NEW sparkles button ───────────
  if (!open) {
    return (
      <aside className="flex w-14 shrink-0 flex-col items-center gap-3 border-r border-border bg-surface-0 py-4">
        <button
          onClick={onToggle}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white shadow-md transition-all hover:scale-110 hover:bg-accent-hover hover:shadow-[0_8px_20px_-4px] hover:shadow-accent/50"
          title="Add block"
        >
          <Plus className="h-5 w-5" />
        </button>
        <button
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface-0 text-text-muted transition-all hover:border-accent hover:text-accent"
          title="AI suggestions"
        >
          <Sparkles className="h-4 w-4" />
          <span className="absolute -bottom-4 text-[8px] font-bold uppercase tracking-wider text-text-muted">NEW</span>
        </button>
      </aside>
    );
  }

  return (
    <aside className="relative z-10 flex w-[360px] shrink-0 flex-col border-r border-border bg-surface-0">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-border">
        <h2 className="text-base font-semibold text-text-primary">
          {selectedCategory ? (
            <div className="flex items-center gap-2">
              {(() => {
                const Icon = CATEGORY_ICON[selectedCategory];
                const style = catStyle(selectedCategory);
                return (
                  <span className="flex h-6 w-6 items-center justify-center rounded" style={{ background: style.iconBg, color: style.iconColor }}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                );
              })()}
              {CATEGORY_LABEL[selectedCategory]}
            </div>
          ) : (
            "Workflow Blocks"
          )}
        </h2>
        <button onClick={onToggle} className="rounded-md p-1 text-text-muted hover:bg-surface-2 hover:text-text-primary" title="Close">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Search + tabs */}
      <div className="shrink-0 border-b border-border px-4 py-3 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search workflow blocks"
            className="w-full rounded-md border border-border bg-surface-0 pl-9 pr-8 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
          {filter && (
            <button onClick={() => setFilter("")} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-text-muted hover:bg-surface-2">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div className="flex gap-1 rounded-md bg-surface-2 p-0.5">
          <TabButton active={tab === "all"} onClick={() => setTab("all")}>All</TabButton>
          <TabButton active={tab === "custom"} onClick={() => setTab("custom")}>Custom</TabButton>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {/* Search mode: flat list */}
        {filter && flatResults && (
          <SearchResults
            blocks={showingCustom ? [] : flatResults.blocks}
            assets={flatResults.assets}
            onAddBlock={onAddBlock}
            onAddAsset={onAddAsset}
          />
        )}

        {/* No selection + no filter: category cards */}
        {!filter && !selectedCategory && (
          <div className="p-3 space-y-2">
            {showingCustom ? (
              <AssetsPanel assets={userAssets} onAddAsset={onAddAsset} />
            ) : (
              <>
                {visibleCategories.map((cat) => (
                  <CategoryCard
                    key={cat}
                    category={cat}
                    onClick={() => setSelectedCategory(cat)}
                  />
                ))}
              </>
            )}
          </div>
        )}

        {/* Category selected: block list */}
        {!filter && selectedCategory && (
          <div className="px-3 py-3">
            <button
              onClick={() => setSelectedCategory(null)}
              className="mb-3 flex items-center gap-1 text-xs font-medium text-text-secondary hover:text-text-primary"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Back
            </button>

            <div className="space-y-1.5">
              {/* For Model category, append user-created models inline */}
              {selectedCategory === "Model" && userModels.map((m) => (
                <AssetRow key={m.id} asset={m} onClick={() => onAddAsset(m)} />
              ))}
              {BLOCK_CATALOG[selectedCategory].map((b) => (
                <BlockRow key={b.type} block={b as BlockDef} onClick={() => onAddBlock(b.type)} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      {!filter && !selectedCategory && !showingCustom && (
        <div className="shrink-0 border-t border-border px-4 py-3">
          <button
            onClick={() => setShowAll((v) => !v)}
            className="w-full rounded-md border border-border bg-surface-0 px-3 py-2 text-center text-xs font-semibold text-text-primary transition-all hover:border-accent hover:bg-surface-2"
          >
            {showAll ? "Hide Advanced" : "View All Blocks"}
          </button>
        </div>
      )}
    </aside>
  );
}

// ───────────────── Sub-components ─────────────────

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex-1 rounded px-3 py-1 text-xs font-semibold transition-all",
        active
          ? "bg-surface-0 text-text-primary shadow-sm"
          : "text-text-muted hover:text-text-secondary",
      )}
    >
      {children}
    </button>
  );
}

function CategoryCard({ category, onClick }: { category: BlockCategory; onClick: () => void }) {
  const Icon = CATEGORY_ICON[category];
  const style = catStyle(category);
  const count = BLOCK_CATALOG[category].length;

  return (
    <button
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-xl border border-border bg-surface-0 p-3 text-left transition-all hover:border-accent/50 hover:shadow-card"
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
        style={{ background: style.iconBg, color: style.iconColor }}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-sm font-semibold text-text-primary">{CATEGORY_LABEL[category]}</h3>
          <span className="rounded-full bg-surface-2 px-1.5 py-px text-[10px] font-semibold text-text-muted">
            {count}
          </span>
        </div>
        <p className="truncate text-[11px] text-text-muted">{CATEGORY_DESCRIPTION[category]}</p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

function BlockRow({ block, onClick }: { block: BlockDef; onClick: () => void }) {
  const style = catStyle(block.category);
  const Icon = block.icon;
  return (
    <button
      onClick={onClick}
      className="group flex w-full items-start gap-3 rounded-lg p-2.5 text-left transition-colors hover:bg-surface-2"
    >
      <span
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
        style={{ background: style.iconBg, color: style.iconColor }}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-semibold text-text-primary">{block.label}</span>
          {block.badges?.map((badge) => <Badge key={badge} kind={badge} />)}
        </div>
        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-text-muted">{block.description}</p>
      </div>
    </button>
  );
}

function AssetRow({ asset, onClick }: { asset: AnyAsset; onClick: () => void }) {
  const style = catStyle(asset.kind === "model" ? "Model" : "Advanced");
  return (
    <button
      onClick={onClick}
      className="group flex w-full items-start gap-3 rounded-lg border border-accent/20 bg-accent/5 p-2.5 text-left transition-colors hover:bg-accent/10"
    >
      <span
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-base"
        style={{ background: style.iconBg, color: style.iconColor }}
      >
        {asset.icon ?? "●"}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-semibold text-text-primary">{asset.name}</span>
          <span className="rounded-sm bg-accent-muted px-1 py-px text-[9px] font-semibold uppercase tracking-wide text-accent">
            custom
          </span>
        </div>
        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-text-muted">{asset.description}</p>
      </div>
    </button>
  );
}

function Badge({ kind }: { kind: BlockBadge }) {
  const config = BADGE_CONFIG[kind];
  return (
    <span
      className="inline-flex items-center gap-0.5 rounded px-1.5 py-px text-[10px] font-semibold"
      style={{ background: config.bg, color: config.color }}
    >
      {config.icon}
      {config.label}
    </span>
  );
}

const BADGE_CONFIG: Record<BlockBadge, { label: string; bg: string; color: string; icon?: React.ReactNode }> = {
  popular: { label: "Popular", bg: "rgba(241, 245, 249, 1)", color: "#334155", icon: <Star className="h-2.5 w-2.5" fill="currentColor" /> },
  "needs-gpu": { label: "Needs GPU", bg: "rgba(241, 245, 249, 1)", color: "#334155" },
  "in-development": { label: "In-Development", bg: "rgba(254, 243, 199, 1)", color: "#92400e" },
  new: { label: "New", bg: "rgba(220, 252, 231, 1)", color: "#166534" },
};

function SearchResults({
  blocks, assets, onAddBlock, onAddAsset,
}: {
  blocks: BlockDef[];
  assets: AnyAsset[];
  onAddBlock: (type: string) => void;
  onAddAsset: (asset: AnyAsset) => void;
}) {
  if (blocks.length === 0 && assets.length === 0) {
    return <div className="px-6 py-12 text-center text-sm text-text-muted">No blocks match your search.</div>;
  }
  return (
    <div className="space-y-1 p-3">
      {assets.length > 0 && (
        <>
          <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">Custom</div>
          {assets.map((a) => <AssetRow key={a.id} asset={a} onClick={() => onAddAsset(a)} />)}
          <div className="my-2 h-px bg-border" />
        </>
      )}
      {blocks.length > 0 && (
        <>
          <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">Built-in</div>
          {blocks.map((b) => <BlockRow key={b.type} block={b} onClick={() => onAddBlock(b.type)} />)}
        </>
      )}
    </div>
  );
}

function AssetsPanel({ assets, onAddAsset }: { assets: AnyAsset[]; onAddAsset: (a: AnyAsset) => void }) {
  if (assets.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-surface-1 px-6 py-12 text-center">
        <div className="mb-2 text-sm font-semibold text-text-primary">No custom blocks yet</div>
        <p className="text-[11px] text-text-muted">Save a selection as a Model or Task to reuse it here.</p>
      </div>
    );
  }
  return (
    <div className="space-y-1.5">
      {assets.map((a) => <AssetRow key={a.id} asset={a} onClick={() => onAddAsset(a)} />)}
    </div>
  );
}
