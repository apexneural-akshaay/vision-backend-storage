import { Undo, Redo, Network, Minus, Plus, Lock, Maximize2, Map } from "lucide-react";

interface Props {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onAutoLayout?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
}

/** Roboflow-style horizontal control bar, pinned bottom-center. */
export function CanvasControls({ zoom, onZoomIn, onZoomOut, onZoomReset, onAutoLayout, onUndo, onRedo }: Props) {
  return (
    <div className="pointer-events-auto absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-0.5 rounded-xl border border-border bg-surface-0/95 px-1.5 py-1.5 shadow-md backdrop-blur">
      <IconBtn onClick={onUndo ?? (() => {})} title="Undo"><Undo className="h-3.5 w-3.5" /></IconBtn>
      <IconBtn onClick={onRedo ?? (() => {})} title="Redo"><Redo className="h-3.5 w-3.5" /></IconBtn>
      <Divider />
      <IconBtn onClick={onAutoLayout ?? (() => {})} title="Auto layout"><Network className="h-3.5 w-3.5" /></IconBtn>
      <Divider />
      <IconBtn onClick={onZoomOut} title="Zoom out"><Minus className="h-3.5 w-3.5" /></IconBtn>
      <button
        onClick={onZoomReset}
        className="rounded-md px-1.5 py-1.5 text-[10px] font-mono font-semibold text-text-secondary transition-colors hover:bg-surface-2"
        title="Reset zoom"
      >
        {Math.round(zoom * 100)}%
      </button>
      <IconBtn onClick={onZoomIn} title="Zoom in"><Plus className="h-3.5 w-3.5" /></IconBtn>
      <Divider />
      <IconBtn onClick={() => {}} title="Lock canvas"><Lock className="h-3.5 w-3.5" /></IconBtn>
      <IconBtn onClick={onZoomReset} title="Fit view"><Maximize2 className="h-3.5 w-3.5" /></IconBtn>
      <IconBtn onClick={() => {}} title="Minimap"><Map className="h-3.5 w-3.5" /></IconBtn>
    </div>
  );
}

function Divider() {
  return <span className="mx-0.5 h-4 w-px bg-border" />;
}

function IconBtn({ onClick, title, children }: { onClick: () => void; title: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="flex h-7 w-7 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface-2 hover:text-text-primary"
    >
      {children}
    </button>
  );
}
