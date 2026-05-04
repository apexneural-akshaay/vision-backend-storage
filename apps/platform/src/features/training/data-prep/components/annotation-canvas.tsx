import { useState, useRef, useCallback } from "react";
import {
  Square,
  Pencil,
  MousePointer,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Trash2,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Select } from "@vision/ui";

/* ── Types ── */
export interface BoundingBox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  classLabel: string;
  confidence?: number;
  source: "manual" | "ai";
}

export interface AnnotationFrame {
  id: string;
  filename: string;
  width: number;
  height: number;
  boxes: BoundingBox[];
}

type Tool = "select" | "bbox" | "edit";

const classOptions = [
  { value: "hardhat", label: "Hardhat" },
  { value: "no_hardhat", label: "No Hardhat" },
  { value: "vest", label: "Safety Vest" },
  { value: "no_vest", label: "No Vest" },
  { value: "person", label: "Person" },
  { value: "vehicle", label: "Vehicle" },
  { value: "forklift", label: "Forklift" },
  { value: "fire", label: "Fire" },
  { value: "smoke", label: "Smoke" },
  { value: "crack", label: "Crack" },
];

const classColors: Record<string, string> = {
  hardhat: "#4ADE80",
  no_hardhat: "#F87171",
  vest: "#60A5FA",
  no_vest: "#FBBF24",
  person: "#818CF8",
  vehicle: "#5EEAD4",
  forklift: "#F9A8D4",
  fire: "#F87171",
  smoke: "#94A3B8",
  crack: "#FCD34D",
};

interface Props {
  frame: AnnotationFrame;
  currentIndex: number;
  totalFrames: number;
  onPrev: () => void;
  onNext: () => void;
  onBoxesChange: (boxes: BoundingBox[]) => void;
}

export function AnnotationCanvas({
  frame,
  currentIndex,
  totalFrames,
  onPrev,
  onNext,
  onBoxesChange,
}: Props) {
  const [activeTool, setActiveTool] = useState<Tool>("select");
  const [selectedBox, setSelectedBox] = useState<string | null>(null);
  const [activeClass, setActiveClass] = useState("hardhat");
  const [showLabels, setShowLabels] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null);
  const [drawEnd, setDrawEnd] = useState<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const getRelativePos = useCallback(
    (e: React.MouseEvent) => {
      if (!canvasRef.current) return { x: 0, y: 0 };
      const rect = canvasRef.current.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * frame.width,
        y: ((e.clientY - rect.top) / rect.height) * frame.height,
      };
    },
    [frame.width, frame.height],
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    if (activeTool !== "bbox") return;
    const pos = getRelativePos(e);
    setIsDrawing(true);
    setDrawStart(pos);
    setDrawEnd(pos);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing || activeTool !== "bbox") return;
    setDrawEnd(getRelativePos(e));
  };

  const handleMouseUp = () => {
    if (!isDrawing || !drawStart || !drawEnd) return;
    setIsDrawing(false);

    const x = Math.min(drawStart.x, drawEnd.x);
    const y = Math.min(drawStart.y, drawEnd.y);
    const w = Math.abs(drawEnd.x - drawStart.x);
    const h = Math.abs(drawEnd.y - drawStart.y);

    if (w > 5 && h > 5) {
      const newBox: BoundingBox = {
        id: `box-${Date.now()}`,
        x,
        y,
        w,
        h,
        classLabel: activeClass,
        source: "manual",
      };
      onBoxesChange([...frame.boxes, newBox]);
    }
    setDrawStart(null);
    setDrawEnd(null);
  };

  const deleteBox = (id: string) => {
    onBoxesChange(frame.boxes.filter((b) => b.id !== id));
    if (selectedBox === id) setSelectedBox(null);
  };

  const deleteSelected = () => {
    if (selectedBox) deleteBox(selectedBox);
  };

  return (
    <div className="flex gap-4">
      {/* Toolbar */}
      <div className="flex w-10 shrink-0 flex-col items-center gap-1 rounded-card border border-border bg-surface-1 py-2">
        {[
          { tool: "select" as Tool, icon: MousePointer, label: "Select" },
          { tool: "bbox" as Tool, icon: Square, label: "Bbox" },
          { tool: "edit" as Tool, icon: Pencil, label: "Edit" },
        ].map((t) => (
          <button
            key={t.tool}
            onClick={() => setActiveTool(t.tool)}
            title={t.label}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-button transition-colors",
              activeTool === t.tool
                ? "bg-accent-muted text-accent"
                : "text-text-muted hover:bg-surface-2 hover:text-text-primary",
            )}
          >
            <t.icon size={16} />
          </button>
        ))}
        <div className="my-1 h-px w-6 bg-border" />
        <button
          onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
          title="Zoom In"
          className="flex h-8 w-8 items-center justify-center rounded-button text-text-muted hover:bg-surface-2 hover:text-text-primary"
        >
          <ZoomIn size={16} />
        </button>
        <button
          onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
          title="Zoom Out"
          className="flex h-8 w-8 items-center justify-center rounded-button text-text-muted hover:bg-surface-2 hover:text-text-primary"
        >
          <ZoomOut size={16} />
        </button>
        <button
          onClick={() => setZoom(1)}
          title="Reset Zoom"
          className="flex h-8 w-8 items-center justify-center rounded-button text-text-muted hover:bg-surface-2 hover:text-text-primary"
        >
          <RotateCcw size={16} />
        </button>
        <div className="my-1 h-px w-6 bg-border" />
        <button
          onClick={() => setShowLabels(!showLabels)}
          title="Toggle Labels"
          className="flex h-8 w-8 items-center justify-center rounded-button text-text-muted hover:bg-surface-2 hover:text-text-primary"
        >
          {showLabels ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
        <button
          onClick={deleteSelected}
          title="Delete Selected"
          className="flex h-8 w-8 items-center justify-center rounded-button text-text-muted hover:bg-surface-2 hover:text-error"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* Canvas */}
      <div className="flex-1">
        {/* Top bar: class selector + frame nav */}
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Select
              value={activeClass}
              onChange={setActiveClass}
              options={classOptions}
              className="w-44"
            />
            <span className="text-xs text-text-muted">
              {frame.boxes.length} annotations
            </span>
            <span className="text-xs text-text-muted">
              Zoom: {(zoom * 100).toFixed(0)}%
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onPrev} disabled={currentIndex === 0}>
              <ChevronLeft size={14} />
            </Button>
            <span className="text-xs text-text-secondary">
              {currentIndex + 1} / {totalFrames}
            </span>
            <Button variant="ghost" size="sm" onClick={onNext} disabled={currentIndex === totalFrames - 1}>
              <ChevronRight size={14} />
            </Button>
            <span className="ml-2 font-mono text-xs text-text-muted">{frame.filename}</span>
          </div>
        </div>

        {/* Canvas area */}
        <div
          ref={canvasRef}
          className={cn(
            "relative overflow-hidden rounded-card border border-border bg-black",
            activeTool === "bbox" && "cursor-crosshair",
          )}
          style={{
            aspectRatio: `${frame.width}/${frame.height}`,
            maxHeight: 520,
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
        >
          {/* Placeholder image */}
          <div className="absolute inset-0 flex items-center justify-center bg-surface-0/80">
            <span className="text-sm text-text-disabled">Frame: {frame.filename}</span>
          </div>

          {/* Existing boxes */}
          {frame.boxes.map((box) => {
            const color = classColors[box.classLabel] ?? "#818CF8";
            const isSelected = selectedBox === box.id;
            return (
              <div
                key={box.id}
                onClick={(e) => {
                  e.stopPropagation();
                  if (activeTool === "select") setSelectedBox(box.id);
                }}
                className={cn(
                  "absolute border-2 transition-shadow",
                  isSelected && "ring-2 ring-white/50",
                )}
                style={{
                  left: `${(box.x / frame.width) * 100}%`,
                  top: `${(box.y / frame.height) * 100}%`,
                  width: `${(box.w / frame.width) * 100}%`,
                  height: `${(box.h / frame.height) * 100}%`,
                  borderColor: color,
                  backgroundColor: `${color}15`,
                  transform: `scale(${zoom})`,
                  transformOrigin: "top left",
                }}
              >
                {showLabels && (
                  <span
                    className="absolute -top-5 left-0 whitespace-nowrap rounded-badge px-1.5 py-0.5 text-2xs font-semibold text-white"
                    style={{ backgroundColor: color }}
                  >
                    {box.classLabel}
                    {box.confidence != null && (
                      <span className="ml-1 opacity-75">
                        {(box.confidence * 100).toFixed(0)}%
                      </span>
                    )}
                    {box.source === "ai" && (
                      <span className="ml-1 opacity-75">AI</span>
                    )}
                  </span>
                )}
              </div>
            );
          })}

          {/* Drawing preview */}
          {isDrawing && drawStart && drawEnd && (
            <div
              className="absolute border-2 border-dashed"
              style={{
                left: `${(Math.min(drawStart.x, drawEnd.x) / frame.width) * 100}%`,
                top: `${(Math.min(drawStart.y, drawEnd.y) / frame.height) * 100}%`,
                width: `${(Math.abs(drawEnd.x - drawStart.x) / frame.width) * 100}%`,
                height: `${(Math.abs(drawEnd.y - drawStart.y) / frame.height) * 100}%`,
                borderColor: classColors[activeClass] ?? "#818CF8",
                backgroundColor: `${classColors[activeClass] ?? "#818CF8"}20`,
              }}
            />
          )}
        </div>
      </div>

      {/* Right panel: box list */}
      <div className="w-56 shrink-0">
        <div className="rounded-card border border-border bg-surface-1">
          <div className="border-b border-border px-3 py-2.5">
            <h4 className="text-xs font-semibold uppercase text-text-muted">
              Annotations ({frame.boxes.length})
            </h4>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {frame.boxes.length === 0 && (
              <p className="px-3 py-4 text-xs text-text-disabled">
                No annotations. Select bbox tool and draw.
              </p>
            )}
            {frame.boxes.map((box) => (
              <div
                key={box.id}
                onClick={() => setSelectedBox(box.id)}
                className={cn(
                  "flex cursor-pointer items-center justify-between border-b border-border px-3 py-2 transition-colors last:border-0",
                  selectedBox === box.id ? "bg-accent-muted" : "hover:bg-surface-2",
                )}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: classColors[box.classLabel] }}
                  />
                  <span className="text-xs font-medium text-text-primary">
                    {box.classLabel}
                  </span>
                  <Badge
                    variant={box.source === "ai" ? "accent" : "default"}
                    size="sm"
                  >
                    {box.source}
                  </Badge>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteBox(box.id);
                  }}
                  className="text-text-disabled hover:text-error"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
